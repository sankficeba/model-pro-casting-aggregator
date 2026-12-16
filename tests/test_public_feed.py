"""Публичная лента для сайта: только структурированные поля, только публичные каналы."""
from __future__ import annotations

from datetime import datetime, timezone
from types import SimpleNamespace

from api.public_feed import build_item


def _msg(**kw):
    base = dict(
        id=1, tg_chat_username="castings_ch", tg_message_id=42, category="creative",
        city="Москва", rate=None, project_types=["advertising"],
        received_at=datetime(2026, 12, 15, 10, 0, tzinfo=timezone.utc),
        text="Звоните +7 999 000-00-00",
    )
    base.update(kw)
    return SimpleNamespace(**base)


def _vac(**kw):
    base = dict(
        idx=0, category=None, role_label="Девушка в рекламу кофе", role_types=["main"],
        gender="female", age_min=20, age_max=28, rate=15000, height_min=165, height_max=175,
        shooting_date="20 декабря", work_types=[], description="Контакт: @organizer",
    )
    base.update(kw)
    return SimpleNamespace(**base)


def test_builds_card_from_structured_fields():
    it = build_item(_msg(), [_vac()])
    assert it["title"] == "Девушка в рекламу кофе"
    assert it["category"] == "creative"
    assert it["city"] == "Москва"
    assert it["rate"] == 15000
    assert it["age"] == "20–28"
    assert it["height"] == "165–175 см"
    assert it["gender"] == "Женский"
    assert it["date"] == "20 декабря"
    assert it["tags"] == ["Реклама"]
    assert it["url"] == "https://t.me/castings_ch/42"


def test_never_exposes_raw_text_or_contacts():
    it = build_item(_msg(), [_vac()])
    dumped = repr(it)
    assert "+7 999" not in dumped
    assert "@organizer" not in dumped
    assert "text" not in it and "description" not in it


def test_private_channel_is_skipped():
    assert build_item(_msg(tg_chat_username=None), [_vac()]) is None


def test_without_title_is_skipped():
    assert build_item(_msg(), [_vac(role_label=None, role_types=[])]) is None
    assert build_item(_msg(), []) is None


def test_max_rate_and_work_type_tags_for_event():
    vacs = [
        _vac(idx=0, category="event", role_label="Хостес", rate=3000, work_types=["hostess"]),
        _vac(idx=1, category="event", role_label="Промоутер", rate=4500, work_types=["promo"]),
    ]
    it = build_item(_msg(category="event", project_types=[]), vacs)
    assert it["category"] == "event"
    assert it["rate"] == 4500
    assert it["roles"] == 2


def test_english_labels():
    it = build_item(_msg(), [_vac(age_min=18, age_max=None)], lang="en")
    assert it["age"] == "18+"
    assert it["height"] == "165–175 cm"
    assert it["gender"] == "Female"
    assert it["tags"] == ["Advertising"]
