"""Публичная лента свежих кастингов для сайта (лендинга).

Только чтение. Отдаём структурированные поля, которые уже извлечены из
объявлений: роль, направление, город, ставку, требования, дату и ссылку на
исходный пост. Сырой текст поста и описания ролей НЕ отдаём — в них бывают
телефоны и контакты организаторов. Берём только посты из публичных каналов
(есть username), чтобы ссылка на оригинал открывалась у любого посетителя.

Без авторизации, поэтому ответ кешируется в памяти процесса.
"""
from __future__ import annotations

import time
from datetime import datetime, timedelta, timezone
from typing import Any, Iterable, Optional

from fastapi import APIRouter, Query
from loguru import logger

from api.reference_data import all_refs

router = APIRouter()

CATEGORIES = ("creative", "event", "general", "admin")
PER_CATEGORY = 6
FRESH_FOR = timedelta(days=3)
MIN_CONFIDENCE = 0.5
CACHE_TTL_SECONDS = 120

_cache: dict[str, tuple[float, dict[str, Any]]] = {}


def _labels(codes: Iterable[str], ref: list[dict]) -> list[str]:
    by_code = {it["code"]: it["label"] for it in ref}
    return [by_code[c] for c in codes if c in by_code]


def _age(lo: Optional[int], hi: Optional[int], lang: str) -> Optional[str]:
    if lo is not None and hi is not None:
        return f"{lo}" if lo == hi else f"{lo}–{hi}"
    if lo is not None:
        return f"от {lo}" if lang == "ru" else f"{lo}+"
    if hi is not None:
        return f"до {hi}" if lang == "ru" else f"up to {hi}"
    return None


def _height(lo: Optional[int], hi: Optional[int], lang: str) -> Optional[str]:
    cm = "см" if lang == "ru" else "cm"
    if lo and hi:
        return f"{lo} {cm}" if lo == hi else f"{lo}–{hi} {cm}"
    if lo:
        return f"от {lo} {cm}" if lang == "ru" else f"{lo}+ {cm}"
    if hi:
        return f"до {hi} {cm}" if lang == "ru" else f"up to {hi} {cm}"
    return None


def build_item(msg: Any, vacancies: list[Any], lang: str = "ru") -> Optional[dict[str, Any]]:
    """Карточка ленты из Message + его Vacancy. None — если показать нечего.

    Принимает любые объекты с нужными атрибутами (ORM-строки или заглушки
    в тестах), чтобы логику можно было проверить без базы.
    """
    if not getattr(msg, "tg_chat_username", None):
        return None
    vacs = sorted(vacancies, key=lambda v: v.idx)
    first = vacs[0] if vacs else None
    refs = all_refs("en" if lang == "en" else "ru")

    category = (first.category if first and first.category else None) or msg.category
    if category not in CATEGORIES:
        return None

    title = None
    if first is not None:
        title = (first.role_label or "").strip() or None
        if not title and first.role_types:
            names = _labels(first.role_types[:1], refs["role_types"])
            title = names[0] if names else None
    if not title:
        return None
    if len(title) > 90:
        title = title[:89].rstrip() + "…"

    rates = [v.rate for v in vacs if v.rate]
    rate = max(rates) if rates else (msg.rate or None)

    if category == "creative":
        tags = _labels(msg.project_types or [], refs["project_types"])
    else:
        codes: list[str] = []
        for v in vacs:
            for c in v.work_types or []:
                if c not in codes:
                    codes.append(c)
        tags = _labels(codes, refs.get(f"work_types_{category}", []))

    gender = first.gender if first else None
    gender_label = None
    if gender in ("male", "female"):
        gender_label = _labels([gender], refs["genders"])[0]

    dates = [v.shooting_date.strip() for v in vacs if v.shooting_date and v.shooting_date.strip()]
    received: datetime = msg.received_at
    if received.tzinfo is None:
        received = received.replace(tzinfo=timezone.utc)

    return {
        "id": msg.id,
        "category": category,
        "title": title,
        "roles": len(vacs),
        "city": msg.city,
        "rate": rate,
        "gender": gender_label,
        "age": _age(first.age_min, first.age_max, lang) if first else None,
        "height": _height(first.height_min, first.height_max, lang) if first else None,
        "date": dates[0][:48] if dates else None,
        "tags": tags[:3],
        "published_at": received.isoformat(),
        "url": f"https://t.me/{msg.tg_chat_username}/{msg.tg_message_id}",
    }


async def _load(lang: str) -> dict[str, Any]:
    # Импорт здесь: модуль с чистой логикой (build_item) не тянет за собой БД.
    from sqlalchemy import select
    from sqlalchemy.orm import selectinload

    from db.models import Message
    from db.session import AsyncSessionLocal

    since = datetime.now(timezone.utc) - FRESH_FOR
    items: dict[str, list[dict[str, Any]]] = {c: [] for c in CATEGORIES}
    async with AsyncSessionLocal() as session:
        for category in CATEGORIES:
            rows = (
                await session.execute(
                    select(Message)
                    .options(selectinload(Message.vacancies))
                    .where(
                        Message.is_casting.is_(True),
                        Message.canonical_message_id.is_(None),
                        Message.tg_chat_username.is_not(None),
                        Message.confidence >= MIN_CONFIDENCE,
                        Message.category == category,
                        Message.received_at >= since,
                    )
                    .order_by(Message.received_at.desc())
                    .limit(PER_CATEGORY * 3)
                )
            ).scalars().all()
            for m in rows:
                it = build_item(m, list(m.vacancies), lang)
                if it and it["category"] == category:
                    items[category].append(it)
                if len(items[category]) >= PER_CATEGORY:
                    break
    flat = sorted(
        (it for lst in items.values() for it in lst),
        key=lambda it: it["published_at"],
        reverse=True,
    )
    return {"items": flat, "generated_at": datetime.now(timezone.utc).isoformat()}


@router.get("/api/public/castings")
async def public_castings(lang: str = Query("ru", pattern="^(ru|en)$")) -> dict[str, Any]:
    """Свежие объявления из публичных каналов: до 6 на каждое направление."""
    now = time.monotonic()
    hit = _cache.get(lang)
    if hit and now - hit[0] < CACHE_TTL_SECONDS:
        return hit[1]
    try:
        data = await _load(lang)
    except Exception as e:  # noqa: BLE001 — лендинг не должен падать из-за ленты
        logger.warning("public castings feed failed: {}", e)
        if hit:
            return hit[1]
        return {"items": [], "generated_at": None}
    _cache[lang] = (now, data)
    return data
