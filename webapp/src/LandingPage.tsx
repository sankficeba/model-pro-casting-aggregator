import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useLang, type Lang } from "./i18n";
import { BotButton, SiteShell } from "./site/SiteChrome";
import { BASE_MONTHLY_PRICE, BOT_USERNAME, EMAIL, PLANS, TRIAL_DAYS } from "./site/business";

type T = (ru: string, en: string) => string;
type Cat = "creative" | "event" | "general" | "admin";

interface FeedItem {
  id: number;
  category: Cat;
  title: string;
  roles: number;
  city: string | null;
  rate: number | null;
  gender: string | null;
  age: string | null;
  height: string | null;
  date: string | null;
  tags: string[];
  published_at: string;
  url: string;
}

const CAT_LABEL: Record<Cat, [string, string]> = {
  creative: ["Творческие позиции", "Creative"],
  event: ["Event-персонал", "Event staff"],
  general: ["Разнорабочие", "General labour"],
  admin: ["Администрирование", "Admin staff"],
};
const CAT_TAB: Record<Cat, [string, string]> = {
  creative: ["Творческие", "Creative"],
  event: ["Event", "Events"],
  general: ["Разнорабочие", "Labour"],
  admin: ["Администрирование", "Admin"],
};
const CAT_EMOJI: Record<Cat, string> = { creative: "🎬", event: "🎉", general: "🛠", admin: "🌟" };

const rub = (n: number) => `${n.toLocaleString("ru-RU")} ₽`;

function ago(iso: string, t: T, lang: Lang): string {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 1) return t("только что", "just now");
  if (min < 60) return t(`${min} мин назад`, `${min} min ago`);
  const h = Math.round(min / 60);
  if (h < 24) return t(`${h} ч назад`, `${h} h ago`);
  return new Date(iso).toLocaleDateString(lang === "en" ? "en-GB" : "ru-RU", { day: "numeric", month: "short" });
}

// ── Данные ленты ─────────────────────────────────────────────────────────────

function useFeed(lang: Lang) {
  const [state, setState] = useState<{ status: "loading" | "ok" | "error"; items: FeedItem[] }>({ status: "loading", items: [] });
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, status: s.items.length ? "ok" : "loading" }));
    // Таймаут: при плохой сети показываем сообщение, а не вечный скелетон.
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 10000);
    fetch(`/api/public/castings?lang=${lang}`, { headers: { Accept: "application/json" }, signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { items?: FeedItem[] }) => {
        if (!alive) return;
        const items = Array.isArray(d.items) ? d.items : [];
        setState({ status: items.length ? "ok" : "error", items });
      })
      .catch(() => alive && setState({ status: "error", items: [] }))
      .finally(() => window.clearTimeout(timer));
    return () => { alive = false; window.clearTimeout(timer); ctrl.abort(); };
  }, [lang]);
  return state;
}

// ── Экраны Telegram ──────────────────────────────────────────────────────────
// Тексты повторяют сообщения бота (bot/menu.py, userbot/client.py).

function Phone({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="s-phone" role={label ? "img" : undefined} aria-label={label}>
      <div className="s-phone__screen">{children}</div>
    </div>
  );
}

function Chat({ children, status }: { children: React.ReactNode; status?: string }) {
  return (
    <div className="s-tg" aria-hidden="true">
      <div className="s-tg__bar">
        <div className="s-tg__ava">MP</div>
        <div><div className="s-tg__name">ModelPro Agency</div><div className="s-tg__st">{status ?? "bot"}</div></div>
      </div>
      <div className="s-tg__body">{children}</div>
    </div>
  );
}

function genderShort(g: string | null, t: T) {
  if (!g) return "—";
  return /^(Ж|F)/i.test(g) ? t("ж", "f") : t("м", "m");
}

function NotificationScreen({ item, t }: { item: FeedItem | null; t: T }) {
  const it: FeedItem = item ?? {
    id: 0, category: "creative", title: t("Девушка для рекламы кофейни", "Woman for a coffee shop ad"), roles: 1,
    city: t("Москва", "Moscow"), rate: 15000, gender: t("Женский", "Female"), age: "20–28", height: t("165–175 см", "165–175 cm"),
    date: t("20 декабря", "December 20"), tags: [t("Реклама", "Advertising")], published_at: new Date().toISOString(), url: "",
  };
  const metaLabel = it.category === "creative" ? t("Тип проекта", "Project type") : t("Должности", "Positions");
  const extras = it.height ? ` · ${t("рост", "height")} ${it.height}` : "";
  return (
    <Chat status={item ? undefined : t("пример уведомления", "sample notification")}>
      <div className="s-tg__msg">
        <p><b>{CAT_EMOJI[it.category]} {t("Подходящая вакансия", "Matching posting")} — {t(...CAT_LABEL[it.category])}</b></p>
        {it.date && <p>🗓 <b>{t("Дата", "Date")}:</b> {it.date}</p>}
        <p>{metaLabel}: {it.tags.join(", ") || "—"} | {t("Город", "City")}: {it.city || "—"}</p>
        <p><b>{t(`Подходящие роли (1):`, `Matching roles (1):`)}</b><br />
          • <b>{it.title}</b> — {it.age || "—"}, {genderShort(it.gender, t)}, {it.rate ? rub(it.rate) : t("ставка не указана", "rate not specified")}{extras}
        </p>
        <p className="lnk">{t("Открыть сообщение", "Open post")}</p>
        <span className="s-tg__time">{new Date(it.published_at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</span>
      </div>
      <div className="s-tg__kb">
        <span>🔗 {t("Оригинал", "Original")}</span><span>🗑 {t("Удалить", "Delete")}</span>
        <span className="w">📎 {t("Добавить в избранное", "Add to favorites")}</span>
      </div>
    </Chat>
  );
}

function WelcomeScreen({ t }: { t: T }) {
  return (
    <Chat>
      <div className="s-tg__mine">/start</div>
      <div className="s-tg__msg">
        <p><b>🏠 ModelPro Agency</b></p>
        <p className="q">
          {t(
            "Агрегатор кастингов и подработок: в реальном времени собираем вакансии из сотен каналов и агентств и присылаем подходящие тебе первым.",
            "A casting and gig aggregator: we collect postings from hundreds of channels and agencies in real time and send you the matching ones first.",
          )}
          <br /><br />
          {t("🛠 Разнорабочие · 🎉 Event-персонал · 📸 Актёры и модели · 💻 Администрирование", "🛠 General labor · 🎉 Event staff · 📸 Actors & models · 💻 Administration")}
        </p>
        <p>🎁 {t(`Попробуй бесплатно: ${TRIAL_DAYS} дней полного доступа — все подходящие кастинги сразу, без ограничений.`, `Try it free: ${TRIAL_DAYS} days of full access — every matching casting instantly, no limits.`)}</p>
        <p>💰 {t(`Дальше — от ${BASE_MONTHLY_PRICE} ₽/мес`, `Then from ${BASE_MONTHLY_PRICE} ₽/mo`)}</p>
      </div>
      <div className="s-tg__kb"><span className="w">🎁 {t(`Активировать пробный период — ${TRIAL_DAYS} дней`, `Activate free trial — ${TRIAL_DAYS} days`)}</span></div>
    </Chat>
  );
}

function OriginalScreen({ t }: { t: T }) {
  const bar = (w: string) => <span style={{ display: "block", height: 7, width: w, background: "#e4e6e9", borderRadius: 2, margin: "5px 0" }} />;
  return (
    <Chat>
      <div className="s-tg__msg">
        <p>🔗 {t("Источник", "Source")}: <b>{t("канал с кастингами", "casting channel")}</b><br /><span className="lnk">t.me/…</span></p>
        <p>📩 {t("Сообщение", "Message")}: <span className="lnk">t.me/…/1234</span></p>
        <p>📋 {t("Оригинальный текст:", "Original text:")}</p>
        {bar("92%")}{bar("80%")}{bar("88%")}{bar("60%")}{bar("75%")}{bar("40%")}
      </div>
      <div className="s-tg__kb"><span className="w">🗑 {t("Удалить", "Delete")}</span></div>
    </Chat>
  );
}

function MenuScreen({ t }: { t: T }) {
  return (
    <Chat>
      <div className="s-tg__msg">
        <p><b>🏠 {t("Главное меню", "Main menu")}</b></p>
        <p className="q">{t(
          "Присылаем свежие кастинги и подработки по твоим направлениям первым. Анкета — в «Настроить анкету», доставка уведомлений и фильтры — кнопками ниже.",
          "We send you fresh castings and gigs in your categories first. Profile — via \"Edit profile\", delivery and filters — with the buttons below.",
        )}</p>
        <p>✅ {t("Подписка активна до", "Subscription active until")} <b>15.01.2027</b></p>
      </div>
      <div className="s-tg__kb">
        <span className="w">✏️ {t("Настроить анкету", "Edit profile")}</span>
        <span className="w">👑 {t("Продлить подписку", "Renew subscription")}</span>
        <span>🔖 {t("Избранное", "Favorites")}</span><span>⚙️ {t("Доставка", "Delivery")}</span>
        <span>🚫 {t("Чёрный список", "Blocked words")}</span><span>📣 {t("Предложить канал", "Suggest channel")}</span>
        <span className="w">⚠️ {t("Сообщить о проблеме", "Report a problem")}</span>
      </div>
    </Chat>
  );
}

function Index({ n, label }: { n: string; label: string }) {
  return <div className="s-index"><span>{n}</span><span>{label}</span></div>;
}

// ── Первый экран ─────────────────────────────────────────────────────────────

function Hero({ t, sample, endRef }: { t: T; sample: FeedItem | null; endRef: React.RefObject<HTMLDivElement> }) {
  return (
    <section className="s-hero" aria-labelledby="hero-title">
      <div className="s-wrap s-hero__grid">
        <div>
          <p className="s-hero__kicker">{t("Telegram-бот для актёров, моделей и event-персонала", "A Telegram bot for actors, models and event staff")}</p>
          <h1 id="hero-title" className="s-h1">{t("Кастинги, съёмки и подработки в Telegram", "Castings, shoots and side gigs in Telegram")}</h1>
          <p className="s-lead">
            {t(
              "ModelPro Agency собирает объявления из сотен Telegram-каналов и присылает вам те, что подходят по анкете: по городу, возрасту, внешности и ставке. Больше не нужно каждый день листать каналы самому.",
              "ModelPro Agency reads hundreds of Telegram channels and sends you the posts that fit your profile: your city, age, look and rate. No more scrolling through channels every day.",
            )}
          </p>
          <div className="s-hero__actions">
            <BotButton />
            <a href="#castings" className="s-btn s-btn--ghost">{t("Посмотреть кастинги", "See castings")}</a>
          </div>
          <p className="s-hero__terms">
            <b>{t(`${TRIAL_DAYS} дней бесплатно`, `${TRIAL_DAYS} days free`)}</b>
            {t(`, потом от ${BASE_MONTHLY_PRICE} ₽ в месяц. Без автосписаний. Регистрация на сайте не нужна, всё работает в Telegram.`, `, then from ${BASE_MONTHLY_PRICE} ₽ a month. No auto-renewal. Nothing to sign up for here: it all runs in Telegram.`)}
          </p>
        </div>
        <div className="s-hero__visual">
          <figure className="s-hero__photo">
            <img src="/photos/h2.jpg" srcSet="/photos/h2-480.webp 480w, /photos/h2-800.webp 800w, /photos/h2-1100.webp 1100w" sizes="(min-width: 960px) 22vw, 50vw" alt="" width={1400} height={1750} decoding="async" />
            <figcaption className="s-hero__caption">{t("Кастинги · Съёмки · События", "Castings · Shoots · Events")}</figcaption>
          </figure>
          <div className="s-hero__phone">
            <Phone label={t("Уведомление бота о подходящем объявлении", "A bot notification about a matching post")}>
              <NotificationScreen item={sample} t={t} />
            </Phone>
          </div>
        </div>
      </div>
      <div ref={endRef} />
    </section>
  );
}

// ── Свежие объявления ────────────────────────────────────────────────────────

function Feed({ t, lang, feed }: { t: T; lang: Lang; feed: ReturnType<typeof useFeed> }) {
  const [cat, setCat] = useState<Cat | "all">("all");
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const it of feed.items) c[it.category] = (c[it.category] ?? 0) + 1;
    return c;
  }, [feed.items]);
  const shown = (cat === "all" ? feed.items : feed.items.filter((i) => i.category === cat)).slice(0, cat === "all" ? 8 : 6);
  const tabs: (Cat | "all")[] = ["all", "creative", "event", "general", "admin"];

  return (
    <section id="castings" className="s-sec" aria-labelledby="feed-title">
      <div className="s-wrap">
        <Index n="01" label={t("Свежие объявления", "Latest posts")} />
        <div className="s-head">
          <h2 id="feed-title" className="s-h2">{t("Что публикуют в каналах сейчас", "What's being posted right now")}</h2>
          <p className="s-lead">
            {t(
              "Последние объявления из открытых каналов, которые читает бот. Подписчикам он присылает не всё подряд, а только то, что совпадает с анкетой.",
              "The latest posts from the public channels the bot reads. Subscribers don't get all of them, only the ones that match their profile.",
            )}
          </p>
        </div>

        {feed.status !== "error" && (
          <div className="s-filter" role="group" aria-label={t("Направление", "Category")}>
            {tabs.map((c) => (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>
                {c === "all" ? t("Все", "All") : t(...CAT_TAB[c])}
                {c !== "all" && counts[c] ? <sup>{counts[c]}</sup> : null}
              </button>
            ))}
          </div>
        )}

        <div className="s-feed" aria-live="polite" aria-busy={feed.status === "loading"}>
          {feed.status === "loading" && [0, 1, 2, 3].map((i) => <div key={i} className="s-skel" aria-hidden="true" />)}
          {feed.status === "error" && (
            <p className="s-feed__state">
              {t("Ленту сейчас не удалось загрузить. Все подходящие объявления по-прежнему приходят в бот.", "The feed didn't load just now. Matching posts still arrive in the bot as usual.")}
            </p>
          )}
          {feed.status === "ok" && shown.length === 0 && (
            <p className="s-feed__state">{t("В этом направлении за последние дни открытых объявлений нет.", "No public posts in this category over the last few days.")}</p>
          )}
          {feed.status === "ok" && shown.map((it) => {
            const facts = [
              it.city,
              it.age && t(`${it.age} лет`, `age ${it.age}`),
              it.gender && (/^(Ж|F)/i.test(it.gender) ? t("женщины", "women") : t("мужчины", "men")),
              it.height && t(`рост ${it.height}`, `height ${it.height}`),
              it.date && t(`дата: ${it.date}`, `date: ${it.date}`),
              ...it.tags.filter((tag) => tag.toLowerCase() !== it.title.toLowerCase()),
              it.roles > 1 && t(`ещё ролей: ${it.roles - 1}`, `${it.roles - 1} more roles`),
            ].filter(Boolean) as string[];
            return (
              <article key={it.id} className="s-job">
                <div className="s-job__meta">
                  <span className="s-job__cat">{t(...CAT_LABEL[it.category])}</span>
                  <time dateTime={it.published_at}>{ago(it.published_at, t, lang)}</time>
                </div>
                <h3 className="s-job__title">{it.title}</h3>
                <p className="s-job__facts">{facts.length ? facts.map((f) => <span key={f}>{f}</span>) : <span>{t("Подробности в посте", "Details in the post")}</span>}</p>
                <p className="s-job__rate">
                  {it.rate ? <>{rub(it.rate)}<small>{t("оплата", "pay")}</small></> : <small>{t("оплата не указана", "pay not stated")}</small>}
                </p>
                <a className="s-more s-job__link" href={it.url} target="_blank" rel="noopener noreferrer">
                  {t("Открыть пост", "Open post")} <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </article>
            );
          })}
        </div>

        <div className="s-feed__foot">
          <p className="s-small s-muted">
            {t(
              "Объявления публикуют организаторы, кастинг-директора и агентства в своих каналах. Мы их не проверяем, поэтому перед откликом прочитайте оригинал целиком.",
              "Posts are published by organisers, casting directors and agencies in their own channels. We don't vet them, so read the original in full before you reply.",
            )}
          </p>
          <BotButton label={t("Получать подходящие в Telegram", "Get matching posts in Telegram")} />
        </div>
      </div>
    </section>
  );
}

// ── Для кого ─────────────────────────────────────────────────────────────────

function Who({ t }: { t: T }) {
  const items = [
    {
      h: t("Творческие позиции", "Creative roles"), sub: t("актёры и модели", "actors and models"),
      roles: t(
        "Кино и сериалы, реклама, модельные проекты, шоу, озвучка, театр. Главные роли и эпизоды, массовка и групповка, модели и фотомодели, танцоры, вокалисты, каскадёры.",
        "Film and TV, ads, modelling, shows, voice-over and theatre. Leads and bit parts, extras, models and photo models, dancers, singers, stunt performers.",
      ),
      match: t("Подбор по полу, игровому возрасту, росту и внешности, типу проекта и роли, городу и минимальной ставке.", "Matched on gender, playing age, height and look, project and role type, city and minimum rate."),
    },
    {
      h: t("Event-персонал", "Event staff"), sub: t("мероприятия и промо", "events and promo"),
      roles: t("Хостес, промо-модели, промоутеры и консультанты, аниматоры, официанты и бармены, зрители на съёмках.", "Hostesses, promo models, promoters and brand reps, entertainers, waiters and bartenders, studio audience."),
      match: t("Подбор по должности, полу, возрасту, росту и внешности, городу и ставке.", "Matched on position, gender, age, height and look, city and rate."),
    },
    {
      h: t("Разнорабочие", "General labour"), sub: t("разовая работа", "one-off work"),
      roles: t("Хелперы, грузчики, склад и фасовка, клининг, охрана и контроль на входе.", "Helpers, movers, warehouse and packing, cleaning, security and door staff."),
      match: t("Подбор по виду работы, полу, возрасту, городу и ставке.", "Matched on type of work, gender, age, city and rate."),
    },
    {
      h: t("Администрирование", "Admin staff"), sub: t("на мероприятиях", "at events"),
      roles: t("Операторы регистрации и супервайзеры. Объявлений здесь меньше, чем в других направлениях.", "Registration desk operators and supervisors. There are fewer posts here than in other categories."),
      match: t("Подбор по должности, возрасту, городу и ставке.", "Matched on position, age, city and rate."),
    },
  ];
  return (
    <section id="who" className="s-sec s-sec--stone" aria-labelledby="who-title">
      <div className="s-wrap">
        <Index n="02" label={t("Для кого", "Who it's for")} />
        <div className="s-who">
          <figure className="s-who__photo">
            <img src="/photos/man1.jpg" alt="" width={900} height={1125} loading="lazy" decoding="async" />
            <figcaption>{t("Можно заполнить анкету сразу по нескольким направлениям.", "You can fill in profiles for several categories at once.")}</figcaption>
          </figure>
          <div>
            <h2 id="who-title" className="s-h2" style={{ marginBottom: 28 }}>{t("Четыре направления, у каждого своя анкета", "Four categories, each with its own profile")}</h2>
            <ul className="s-who__list">
              {items.map((x) => (
                <li key={x.h} className="s-who__item">
                  <h3>{x.h}<small>{x.sub}</small></h3>
                  <p className="s-who__roles">{x.roles}</p>
                  <p className="s-who__match">{x.match}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Как это работает ─────────────────────────────────────────────────────────

function How({ t, sample }: { t: T; sample: FeedItem | null }) {
  const steps = [
    {
      h: t("Откройте бота", "Open the bot"),
      p: t(`Нажмите «Открыть бота» и отправьте /start. Новым пользователям бот сразу предлагает ${TRIAL_DAYS} дней полного доступа, карта не нужна.`, `Tap “Open the bot” and send /start. New users get ${TRIAL_DAYS} days of full access straight away, no card needed.`),
      screen: <Phone label={t("Приветствие бота", "The bot's welcome message")}><WelcomeScreen t={t} /></Phone>,
    },
    {
      h: t("Заполните анкету", "Fill in your profile"),
      p: t("Кнопка «Настроить анкету» открывает Mini App. Сначала общие данные: имя, возраст, город, контакты. Потом направления и параметры.", "The “Edit profile” button opens the Mini App. First the basics: name, age, city and contacts. Then your categories and details."),
      screen: <Phone label={t("Mini App: список направлений", "Mini App: category list")}><img src="/screens/miniapp-menu.png" alt="" width={780} height={1560} loading="lazy" decoding="async" /></Phone>,
    },
    {
      h: t("Получайте объявления", "Get matching posts"),
      p: t("Когда в каналах появляется подходящее объявление, бот присылает короткую карточку: роль, город, возраст, оплату и дату.", "When a matching post appears, the bot sends a short card: role, city, age, pay and date."),
      screen: <Phone label={t("Уведомление о подходящем объявлении", "A matching post notification")}><NotificationScreen item={sample} t={t} /></Phone>,
    },
    {
      h: t("Откликайтесь напрямую", "Reply directly"),
      p: t("Кнопка «Оригинал» показывает полный текст объявления и ссылку на пост. С организатором вы связываетесь сами, мы не пересылаем вашу анкету.", "The “Original” button shows the full post and a link to it. You contact the organiser yourself; we never forward your profile."),
      screen: <Phone label={t("Оригинал объявления", "The original post")}><OriginalScreen t={t} /></Phone>,
    },
  ];
  return (
    <section id="how" className="s-sec s-sec--ink" aria-labelledby="how-title">
      <div className="s-wrap">
        <Index n="03" label={t("Как это работает", "How it works")} />
        <div className="s-head">
          <h2 id="how-title" className="s-h2">{t("От первого сообщения до отклика", "From the first message to your reply")}</h2>
          <p className="s-lead" style={{ color: "#bdbdbd" }}>
            {t(
              "Всё происходит в Telegram. Бот присылает объявления, а анкета открывается в Mini App прямо внутри чата.",
              "Everything happens in Telegram. The bot sends the posts, and your profile opens as a Mini App right inside the chat.",
            )}
          </p>
        </div>
        <ol className="s-story" tabIndex={0} aria-label={t("Шаги", "Steps")}>
          {steps.map((s, i) => (
            <li key={s.h}>
              {s.screen}
              <div className="s-story__text">
                <span className="s-story__n">{t(`Шаг ${i + 1}`, `Step ${i + 1}`)}</span>
                <h3>{s.h}</h3>
                <p>{s.p}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="s-story__hint">{t("Листайте вбок, чтобы посмотреть все шаги.", "Swipe sideways to see every step.")}</p>
      </div>
    </section>
  );
}

// ── Возможности ──────────────────────────────────────────────────────────────

function Features({ t }: { t: T }) {
  const items = [
    [t("Подбор по анкете", "Matched to your profile"), t("Если в объявлении указаны город, возраст, рост или ставка, бот сравнит их с анкетой. Если требование не указано, объявление не отсекается.", "If a post states a city, age, height or rate, the bot checks it against your profile. If it doesn't, the post isn't filtered out.")],
    [t("Минимальная ставка", "Minimum rate"), t("Укажите, ниже какой оплаты предложения вам не интересны. Объявления с меньшей ставкой не придут.", "Set the lowest pay you'd accept. Posts offering less won't be sent.")],
    [t("Сразу или раз в день", "Instantly or once a day"), t("В режиме «Сразу» объявления приходят по мере появления. В режиме «Накопить» они собираются в список, а сводка приходит в выбранный час. Накопленное можно открыть командой /review.", "“Instant” sends posts as they appear. “Collect” saves them up and sends a digest at the hour you pick. You can open the backlog any time with /review.")],
    [t("Ночной режим", "Night mode"), t("Задайте часы, когда бот не должен писать. Объявления за это время подождут до утра.", "Set the hours when the bot should stay quiet. Posts from that window wait until morning.")],
    [t("Избранное", "Favourites"), t("Сохраняйте объявления кнопкой под карточкой. Можно выбрать, через сколько дней они удаляются, или хранить без срока.", "Save posts with the button under each card. Choose when they're cleared, or keep them indefinitely.")],
    [t("Стоп-слова", "Blocked words"), t("В разделе «Чёрный список» перечислите слова и фразы, которые вам не подходят. Объявления с ними перестанут приходить.", "List words and phrases you don't want under “Blocked words”. Posts containing them stop coming.")],
    [t("Без повторов", "No duplicates"), t("Одно объявление часто выкладывают в нескольких каналах. Вы получите его один раз.", "The same post often goes up in several channels. You'll get it once.")],
    [t("Несколько направлений", "Several categories"), t("Анкеты можно вести сразу по нескольким направлениям и выключать уведомления по каждому отдельно.", "Keep profiles for several categories and switch notifications off for each one separately.")],
    [t("Предложить канал", "Suggest a channel"), t("Знаете канал с кастингами, которого нет в подборке? Отправьте ссылку, и бот сообщит, когда его добавят.", "Know a casting channel we don't read yet? Send the link and the bot will tell you once it's added.")],
    [t("Поддержка в боте", "Support in the bot"), t("Кнопка «Сообщить о проблеме» в главном меню отправляет сообщение администратору.", "The “Report a problem” button in the main menu sends your message straight to the admin.")],
  ];
  return (
    <section id="features" className="s-sec" aria-labelledby="feat-title">
      <div className="s-wrap">
        <Index n="04" label={t("Возможности", "Features")} />
        <div className="s-head">
          <h2 id="feat-title" className="s-h2">{t("Что есть в боте", "What the bot does")}</h2>
          <p className="s-lead">{t("Настройки собраны в главном меню бота (команда /menu) и в анкете.", "Settings live in the bot's main menu (the /menu command) and in your profile.")}</p>
        </div>
        <ul className="s-feats">
          {items.map(([h, p], i) => (
            <li key={h} className="s-feat">
              <span className="s-feat__n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{h}</h3>
              <p>{p}</p>
            </li>
          ))}
        </ul>
        <div className="s-shots">
          <figure className="s-shot">
            <Phone label={t("Анкета в Mini App", "Profile in the Mini App")}><img src="/screens/miniapp-profile.png" alt="" width={780} height={1560} loading="lazy" decoding="async" /></Phone>
            <figcaption><b>{t("Анкета направления.", "Category profile.")}</b> {t("Типы проектов и ролей, которые вам интересны.", "The project and role types you're interested in.")}</figcaption>
          </figure>
          <figure className="s-shot">
            <Phone label={t("Параметры в анкете", "Profile details")}><img src="/screens/miniapp-params.png" alt="" width={780} height={1560} loading="lazy" decoding="async" /></Phone>
            <figcaption><b>{t("Параметры.", "Details.")}</b> {t("Игровой возраст, минимальная ставка, рост и внешность.", "Playing age, minimum rate, height and look.")}</figcaption>
          </figure>
          <figure className="s-shot">
            <Phone label={t("Главное меню бота", "The bot's main menu")}><MenuScreen t={t} /></Phone>
            <figcaption><b>{t("Главное меню.", "Main menu.")}</b> {t("Подписка, избранное, доставка и стоп-слова.", "Subscription, favourites, delivery and blocked words.")}</figcaption>
          </figure>
        </div>
        <p className="s-small s-muted" style={{ marginTop: 20 }}>{t("Скриншоты настоящего Mini App, данные в анкете условные.", "Screenshots of the real Mini App; the profile data is made up.")}</p>
      </div>
    </section>
  );
}

// ── Тарифы ───────────────────────────────────────────────────────────────────

function months(n: number, t: T) {
  return t(n === 1 ? "1 месяц" : n < 5 ? `${n} месяца` : `${n} месяцев`, n === 1 ? "1 month" : `${n} months`);
}

function Pricing({ t }: { t: T }) {
  return (
    <section id="pricing" className="s-sec s-sec--stone" aria-labelledby="price-title">
      <div className="s-wrap">
        <Index n="05" label={t("Тарифы", "Pricing")} />
        <div className="s-price">
          <div>
            <h2 id="price-title" className="s-h2" style={{ marginBottom: 28 }}>{t("Сколько стоит", "What it costs")}</h2>
            <dl className="s-modes">
              <div className="s-mode">
                <dt><span>{t("Пробный период", "Free trial")}</span><span>0 ₽</span></dt>
                <dd>{t(`${TRIAL_DAYS} дней полного доступа для новых пользователей. Включается один раз кнопкой в боте.`, `${TRIAL_DAYS} days of full access for new users. You switch it on once with a button in the bot.`)}</dd>
              </div>
              <div className="s-mode">
                <dt><span>{t("Без подписки", "Without a subscription")}</span><span>0 ₽</span></dt>
                <dd>{t("Бот продолжает работать, но присылает не больше одного подходящего объявления в сутки. Анкета, меню и избранное остаются доступны.", "The bot keeps working but sends at most one matching post a day. Your profile, menu and favourites stay available.")}</dd>
              </div>
              <div className="s-mode">
                <dt><span>{t("Подписка", "Subscription")}</span><span>{t(`от ${BASE_MONTHLY_PRICE} ₽`, `from ${BASE_MONTHLY_PRICE} ₽`)}</span></dt>
                <dd>{t("Все подходящие объявления без ограничений на весь оплаченный срок.", "Every matching post, no limits, for the whole period you've paid for.")}</dd>
              </div>
            </dl>
          </div>
          <div>
            <table className="s-plans">
              <caption>{t("Подписка на срок", "Subscription periods")}</caption>
              <thead>
                <tr><th scope="col">{t("Срок", "Period")}</th><th scope="col" className="num">{t("В месяц", "Per month")}</th><th scope="col" className="num">{t("Цена", "Price")}</th></tr>
              </thead>
              <tbody>
                {PLANS.map((p) => {
                  const save = Math.round((1 - p.price / (BASE_MONTHLY_PRICE * p.months)) * 100);
                  return (
                    <tr key={p.months}>
                      <th scope="row">{months(p.months, t)}{save > 0 && <span className="save">−{save}%</span>}</th>
                      <td className="num s-muted">{rub(Math.round(p.price / p.months))}</td>
                      <td className="num price">{rub(p.price)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <ul className="s-price__notes">
              <li>{t("Оплата картой или через СБП на странице ЮKassa. Ссылку даёт бот: меню → «Оформить подписку».", "Pay by card or SBP on the YooKassa page. The bot gives you the link: menu → “Subscribe”.")}</li>
              <li>{t("Автосписаний нет и отменять ничего не нужно. Когда срок закончится, бот перейдёт на одно объявление в сутки.", "No auto-renewal, so there's nothing to cancel. When the period ends, the bot drops back to one post a day.")}</li>
              <li>{t("Если продлить заранее, новые дни добавятся к текущему сроку.", "Renew early and the new days are added to the time you have left.")}</li>
              <li>{t("Перед оплатой бот показывает актуальную цену. Условия возврата описаны в ", "The bot shows the current price before you pay. Refund terms are in the ")}<a className="s-more" href="/offer">{t("оферте", "public offer")}</a>.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Вопросы ──────────────────────────────────────────────────────────────────

function faq(t: T): { q: string; a: React.ReactNode }[] {
  const mail = <a href={`mailto:${EMAIL}`}>{EMAIL}</a>;
  return [
    { q: t("Что такое ModelPro Agency?", "What is ModelPro Agency?"), a: <p>{t("Telegram-бот, который читает каналы с кастингами и вакансиями и присылает вам подходящие объявления. Несмотря на слово «Agency» в названии, мы не кадровое агентство и не работодатель: кастинги проводят организаторы, мы помогаем их найти.", "A Telegram bot that reads casting and job channels and sends you the posts that fit. Despite “Agency” in the name, we're not a recruitment agency or an employer: organisers run the castings, we help you find them.")}</p> },
    { q: t("Откуда берутся объявления?", "Where do the posts come from?"), a: <p>{t("Из сотен Telegram-каналов, где организаторы, кастинг-директора и агентства публикуют кастинги и вакансии. Большинство каналов открытые, есть и закрытые. Если знаете хороший канал, которого нет в подборке, предложите его через бота.", "From hundreds of Telegram channels where organisers, casting directors and agencies post castings and jobs. Most are public, some are private. If you know a good channel we don't read yet, suggest it in the bot.")}</p> },
    { q: t("Нужен ли опыт работы моделью или актёром?", "Do I need modelling or acting experience?"), a: <p>{t("Нет. Опыт можно указать в анкете, но это необязательно. Для массовки, промо и подработок опыт обычно не нужен, а точные требования всегда написаны в самом объявлении.", "No. You can mention experience in your profile, but you don't have to. Extras, promo and side gigs rarely ask for it, and each post spells out its own requirements.")}</p> },
    { q: t("В каких городах работает сервис?", "Which cities do you cover?"), a: <p>{t("Больше всего объявлений по Москве и Подмосковью, есть Санкт-Петербург и другие города. Бот сравнивает город в объявлении с вашим. Если город не указан, объявление не отсекается. Отметьте в анкете готовность к командировкам, и придут предложения из других городов.", "Most posts are for Moscow and the Moscow region, with some for St Petersburg and other cities. The bot compares the post's city with yours; if no city is given, the post isn't filtered out. Tick “ready for business trips” in your profile to get posts from other cities too.")}</p> },
    { q: t("Как настроить подбор?", "How do I set up matching?"), a: <p>{t("В главном меню бота нажмите «Настроить анкету». Заполните основную информацию, выберите направления и укажите параметры. Как и когда приходят объявления, настраивается в меню «Доставка», а ненужные слова убираются через «Чёрный список».", "In the bot's main menu tap “Edit profile”. Fill in the basics, choose your categories and add your details. Delivery timing lives under “Delivery”, and unwanted words go under “Blocked words”.")}</p> },
    { q: t("Можно ли поменять анкету?", "Can I change my profile later?"), a: <p>{t("Да, в любой момент. Новые настройки сразу учитываются для следующих объявлений.", "Yes, any time. New settings apply to the next posts straight away.")}</p> },
    { q: t("Как связаться с организатором?", "How do I contact the organiser?"), a: <p>{t("Нажмите «Оригинал» под уведомлением. Бот покажет полный текст объявления, канал и ссылку на пост, а контакты и способ отклика указаны в самом объявлении. Мы не отправляем вашу анкету организаторам: откликаетесь вы сами.", "Tap “Original” under the notification. The bot shows the full post, the channel and a link; contact details and how to apply are in the post itself. We never send your profile to organisers: you reply yourself.")}</p> },
    { q: t("Объявления проверяются?", "Are posts checked?"), a: <><p>{t("Нет, организаторов мы не проверяем. Бот отсеивает сообщения, которые не похожи на кастинг или вакансию, и повторы, но за содержание отвечает автор объявления.", "No, we don't vet organisers. The bot filters out messages that aren't castings or jobs, plus duplicates, but the author is responsible for what the post says.")}</p><p>{t("Будьте осторожны, если за участие в кастинге просят заплатить. О подозрительном объявлении можно сообщить через «Сообщить о проблеме».", "Be careful if anyone asks you to pay to attend a casting. You can flag a suspicious post with “Report a problem”.")}</p></> },
    { q: t("Сколько это стоит?", "How much does it cost?"), a: <p>{t(`Первые ${TRIAL_DAYS} дней бесплатно. Потом подписка от ${BASE_MONTHLY_PRICE} ₽ в месяц, длинные сроки дешевле. Без подписки бот присылает одно объявление в сутки. Цены и условия в разделе `, `The first ${TRIAL_DAYS} days are free. After that it's from ${BASE_MONTHLY_PRICE} ₽ a month, cheaper on longer plans. Without a subscription the bot sends one post a day. See `)}<a href="#pricing">{t("«Тарифы»", "Pricing")}</a>.</p> },
    { q: t("Подписка продлевается автоматически?", "Does the subscription renew automatically?"), a: <p>{t("Нет. Каждый срок вы оплачиваете сами, сохранённой карты и автосписаний нет. Если не продлить, бот просто перейдёт на одно объявление в сутки.", "No. You pay for each period yourself; we don't store cards or charge automatically. If you don't renew, the bot simply drops to one post a day.")}</p> },
    { q: t("Ссылка на бота не открывается", "The bot link won't open"), a: <p>{t(`Проверьте, что Telegram установлен и вы вошли в аккаунт. Если t.me не открывается в вашей сети, включите VPN или найдите бота в поиске Telegram: @${BOT_USERNAME}.`, `Make sure Telegram is installed and you're logged in. If t.me is blocked on your network, try a VPN or search for @${BOT_USERNAME} in Telegram.`)}</p> },
    { q: t("Какие данные вы храните?", "What data do you keep?"), a: <p>{t("Данные аккаунта Telegram и то, что вы указали в анкете. Они нужны, чтобы подбирать объявления. Подробно в ", "Your Telegram account details and what you put in your profile, which we need for matching. Details are in the ")}<a href="/privacy">{t("политике конфиденциальности", "privacy policy")}</a>{t(". Чтобы удалить данные, напишите на ", ". To delete your data, email ")}{mail}.</p> },
    { q: t("Как связаться с поддержкой?", "How do I contact support?"), a: <p>{t("По работе бота нажмите «Сообщить о проблеме» в главном меню. По оплате, данным и юридическим вопросам пишите на ", "For anything about the bot, use “Report a problem” in the main menu. For payments, data and legal questions, email ")}{mail}.</p> },
  ];
}

function Faq({ t }: { t: T }) {
  return (
    <section id="faq" className="s-sec" aria-labelledby="faq-title">
      <div className="s-wrap">
        <Index n="06" label={t("Вопросы", "FAQ")} />
        <div className="s-faq-layout">
          <div className="s-faq-aside">
            <h2 id="faq-title" className="s-h2">{t("Вопросы и ответы", "Questions and answers")}</h2>
            <p>{t("Не нашли ответ? Напишите в бот через «Сообщить о проблеме» или на ", "Didn't find your answer? Message us via “Report a problem” in the bot or at ")}<a className="s-more" href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
          </div>
          <div className="s-faq">
            {faq(t).map((x) => (
              <details key={x.q}>
                <summary>{x.q}</summary>
                <div className="s-faq__a">{x.a}</div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Страница ─────────────────────────────────────────────────────────────────

/** Плавающая кнопка на телефоне: появляется после первого экрана, прячется у подвала. */
function useSticky(heroEnd: React.RefObject<Element>) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const h = heroEnd.current?.getBoundingClientRect();
      const footer = document.querySelector(".s-footer")?.getBoundingClientRect();
      setShow(!!h && h.top < 0 && !(footer && footer.top < window.innerHeight));
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [heroEnd]);
  return show;
}

export function LandingPage() {
  const { t, lang } = useLang();
  const feed = useFeed(lang);
  const heroEnd = useRef<HTMLDivElement>(null);
  const sticky = useSticky(heroEnd);
  const sample = feed.items.find((i) => i.category === "creative" && i.rate && i.city) ?? null;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t("ModelPro Agency — кастинги, съёмки и подработки в Telegram", "ModelPro Agency — castings, shoots and side gigs in Telegram");
  }, [lang, t]);

  return (
    <SiteShell
      stickyCta={
        <div className={`s-sticky${sticky ? " is-visible" : ""}`}>
          <BotButton block />
        </div>
      }
    >
      <Hero t={t} sample={sample} endRef={heroEnd} />
      <Feed t={t} lang={lang} feed={feed} />
      <Who t={t} />
      <How t={t} sample={sample} />
      <Features t={t} />
      <Pricing t={t} />
      <Faq t={t} />
    </SiteShell>
  );
}
