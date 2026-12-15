import { useEffect, useRef, useState } from "react";
import {
  Ban,
  Bookmark,
  Check,
  CopyX,
  Inbox,
  LifeBuoy,
  Link2,
  Megaphone,
  Moon,
  Plus,
  Radio,
  ScanText,
  Send,
  SlidersHorizontal,
  UserCheck,
} from "lucide-react";
import { useLang } from "./i18n";
import { BotButton, SiteShell } from "./site/SiteChrome";
import {
  BASE_MONTHLY_PRICE,
  BOT_USERNAME,
  EMAIL,
  PLANS,
  TRIAL_DAYS,
} from "./site/business";

type T = (ru: string, en: string) => string;

const ICON = { size: 22, strokeWidth: 1.75, "aria-hidden": true } as const;

// ── Hero ─────────────────────────────────────────────────────────────────────

function NotificationDemo({ t }: { t: T }) {
  return (
    <figure className="s-demo">
      <div className="s-demo__chat" aria-hidden="true">
        <div className="s-demo__bot">
          <div className="s-demo__ava">MP</div>
          <div>
            <div className="s-demo__name">ModelPro Agency</div>
            <div className="s-demo__status">{t("бот", "bot")}</div>
          </div>
        </div>
        <div className="s-demo__msg">
          <p><b>🎬 {t("Подходящая вакансия — Творческие позиции", "Matching posting — Creative positions")}</b></p>
          <p>🗓 <b>{t("Дата", "Date")}:</b> {t("20 декабря", "December 20")}</p>
          <p>
            {t("Тип проекта: Реклама | Город: Москва", "Project type: Advertising | City: Moscow")}<br />
            <b>{t("Подходящие роли (1):", "Matching roles (1):")}</b><br />
            • <b>{t("Девушка для рекламы кофейни", "Woman for a coffee shop ad")}</b> — 20–28, {t("ж", "f")}, 15000 ₽ · {t("рост 165–175 см", "height 165–175 cm")}
          </p>
          <p>{t("Съёмка в студии, одна смена. Нужны фото без макияжа.", "Studio shoot, one shift. Photos without makeup required.")}</p>
          <p><span className="s-demo__link">{t("Открыть сообщение", "Open post")}</span></p>
        </div>
        <div className="s-demo__btns">
          <span>🔗 {t("Оригинал", "Original")}</span>
          <span>🗑 {t("Удалить", "Delete")}</span>
          <span className="wide">📎 {t("Добавить в избранное", "Add to favorites")}</span>
        </div>
      </div>
      <figcaption className="s-demo__cap">
        {t(
          "Так выглядит уведомление в боте. Вакансия условная, формат — настоящий.",
          "This is what a notification looks like. The posting is made up; the format is real.",
        )}
      </figcaption>
    </figure>
  );
}

function Hero({ t, heroEndRef }: { t: T; heroEndRef: React.RefObject<HTMLDivElement> }) {
  return (
    <section className="s-hero" aria-labelledby="hero-title">
      <div className="s-container">
        <div className="s-hero__grid">
          <div className="s-hero__text">
            <span className="s-eyebrow">{t("Telegram-бот для поиска кастингов и подработок", "A Telegram bot for finding castings and gigs")}</span>
            <h1 id="hero-title" className="s-h1">
              {t("Кастинги и подработки, которые подходят именно вам", "Castings and gigs that actually fit you")}
            </h1>
            <p className="s-lead">
              {t(
                "ModelPro Agency читает Telegram-каналы с кастингами и вакансиями, разбирает каждое объявление и присылает вам только те, что совпадают с анкетой: по городу, полу, возрасту, росту, внешности и ставке.",
                "ModelPro Agency reads Telegram channels with castings and job posts, parses every listing and sends you only the ones that match your profile: city, gender, age, height, look and rate.",
              )}
            </p>
            <div className="s-hero__actions">
              <BotButton label={t("Открыть бота в Telegram", "Open the bot in Telegram")} />
              <a href="#how" className="s-btn s-btn--ghost">{t("Как это работает", "How it works")}</a>
            </div>
            <p className="s-hero__note">
              {t(
                `${TRIAL_DAYS} дней полного доступа бесплатно, карта не нужна. Дальше — от ${BASE_MONTHLY_PRICE} ₽ в месяц.`,
                `${TRIAL_DAYS} days of full access for free, no card required. Then from ${BASE_MONTHLY_PRICE} ₽ per month.`,
              )}
            </p>
          </div>
          <NotificationDemo t={t} />
        </div>

        <dl className="s-facts">
          <div>
            <dt>{t("4 направления", "4 categories")}</dt>
            <dd>{t("актёры и модели, event, разнорабочие, администрирование", "actors & models, events, general labor, administration")}</dd>
          </div>
          <div>
            <dt>{t(`${TRIAL_DAYS} дней`, `${TRIAL_DAYS} days`)}</dt>
            <dd>{t("бесплатного полного доступа для новых пользователей", "of free full access for new users")}</dd>
          </div>
          <div>
            <dt>{t(`от ${BASE_MONTHLY_PRICE} ₽`, `from ${BASE_MONTHLY_PRICE} ₽`)}</dt>
            <dd>{t("в месяц, оплата картой или через СБП", "per month, pay by card or SBP")}</dd>
          </div>
          <div>
            <dt>{t("Без автосписаний", "No auto-charges")}</dt>
            <dd>{t("подписка не продлевается сама", "the subscription never renews by itself")}</dd>
          </div>
        </dl>
        <div ref={heroEndRef} />
      </div>
    </section>
  );
}

// ── About ────────────────────────────────────────────────────────────────────

function About({ t }: { t: T }) {
  const steps = [
    { icon: <Radio {...ICON} />, b: t("Сбор", "Collection"), s: t("Бот круглосуточно читает Telegram-каналы с кастингами и подработками, в том числе закрытые.", "The bot reads Telegram channels with castings and gigs around the clock, including private ones.") },
    { icon: <ScanText {...ICON} />, b: t("Разбор", "Parsing"), s: t("Нейросеть выделяет из текста направление, город, роли, пол, возраст, рост, ставку и дату.", "A neural network extracts the category, city, roles, gender, age, height, rate and date.") },
    { icon: <CopyX {...ICON} />, b: t("Без дублей", "No duplicates"), s: t("Одно и то же объявление из разных каналов приходит один раз.", "The same posting from several channels reaches you once.") },
    { icon: <UserCheck {...ICON} />, b: t("Сравнение с анкетой", "Profile match"), s: t("Если требование в объявлении не указано, оно не мешает подбору.", "Requirements that a posting doesn't mention never filter it out.") },
    { icon: <Send {...ICON} />, b: t("Уведомление", "Notification"), s: t("Вы получаете карточку с подходящими ролями и ссылкой на исходный пост.", "You get a card with the matching roles and a link to the original post.") },
  ];
  return (
    <section id="about" className="s-section" aria-labelledby="about-title">
      <div className="s-container s-split">
        <div>
          <span className="s-eyebrow">{t("О сервисе", "About")}</span>
          <h2 id="about-title" className="s-h2">{t("Что такое ModelPro Agency и какую задачу он решает", "What ModelPro Agency is and what problem it solves")}</h2>
          <div className="s-prose" style={{ marginTop: 20 }}>
            <p>
              {t(
                "Кастинги и подработки публикуются в десятках Telegram-каналов — без единого формата и без фильтра по городу, возрасту или типажу. Одно объявление пересылают сразу в несколько каналов, а подходящие предложения теряются среди неподходящих.",
                "Castings and gigs are posted across dozens of Telegram channels — with no common format and no filtering by city, age or look. A single posting is forwarded to several channels at once, and the right offers get lost among the wrong ones.",
              )}
            </p>
            <p>
              {t(
                "ModelPro Agency берёт эту рутину на себя: следит за каналами, разбирает объявления и сравнивает их с вашей анкетой. Подходящее приходит в бот, неподходящее до вас не доходит.",
                "ModelPro Agency takes this routine off your hands: it watches the channels, parses the postings and compares them with your profile. What fits reaches the bot; what doesn't never reaches you.",
              )}
            </p>
          </div>
          <ol className="s-pipeline" aria-label={t("Что происходит с каждым объявлением", "What happens to each posting")}>
            {steps.map((x) => (
              <li key={x.b}>
                <span className="s-pipeline__icon">{x.icon}</span>
                <div><b>{x.b}</b><span>{x.s}</span></div>
              </li>
            ))}
          </ol>
        </div>
        <aside className="s-note" aria-labelledby="about-note" style={{ alignSelf: "start" }}>
          <h3 id="about-note">{t("Важно знать", "Good to know")}</h3>
          <ul className="s-checks">
            {[
              t("Несмотря на слово «Agency» в названии, мы не кадровое агентство и не работодатель. Мы не проводим кастинги и не гарантируем работу.", "Despite “Agency” in the name, we are not a recruitment agency or an employer. We don't run castings and don't guarantee work."),
              t("Откликаетесь вы напрямую автору объявления — по ссылке на оригинал.", "You respond directly to the author of the posting via the link to the original."),
              t("Сервис работает в Telegram: бот присылает уведомления, анкета заполняется в Mini App внутри бота.", "The service runs in Telegram: the bot sends notifications, and the profile is filled in the Mini App inside the bot."),
              t("Регистрации на сайте нет — всё делается в Telegram.", "There's no sign-up on the website — everything happens in Telegram."),
            ].map((x) => (
              <li key={x}><Check size={18} strokeWidth={2.25} aria-hidden="true" />{x}</li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}

// ── Directions ───────────────────────────────────────────────────────────────

function Directions({ t }: { t: T }) {
  const dirs = [
    {
      e: "🎬", name: t("Творческие позиции", "Creative positions"),
      who: t("Актёры и модели: кино и сериалы, реклама, модельные проекты, шоу, озвучка, театр.", "Actors and models: film and TV, ads, modeling projects, shows, voiceover, theater."),
      match: t("пол, игровой возраст, тип проекта и роли, рост, тип внешности, цвет и длина волос, город, ставка.", "gender, playing age, project and role type, height, look, hair color and length, city, rate."),
    },
    {
      e: "🎉", name: t("Event-персонал", "Event staff"),
      who: t("Хостес, промо-модели, аниматоры — выставки, презентации, мероприятия.", "Hostesses, promo models, animators — exhibitions, presentations, events."),
      match: t("должность, пол, возраст, рост и внешность, город, ставка.", "position, gender, age, height and look, city, rate."),
    },
    {
      e: "🛠", name: t("Разнорабочие", "General labor"),
      who: t("Хелперы, клининг, грузчики и другая разовая работа.", "Helpers, cleaning, loaders and other one-off work."),
      match: t("вид работы, пол, возраст, город, ставка.", "type of work, gender, age, city, rate."),
    },
    {
      e: "🌟", name: t("Администрирование", "Administration"),
      who: t("Операторы регистрации, супервайзеры и другой персонал для мероприятий.", "Registration operators, supervisors and other event staff."),
      match: t("должность, возраст, город, ставка.", "position, age, city, rate."),
    },
  ];
  return (
    <section id="directions" className="s-section s-section--cream" aria-labelledby="dirs-title">
      <div className="s-container">
        <div className="s-head">
          <span className="s-eyebrow">{t("Для кого", "Who it's for")}</span>
          <h2 id="dirs-title" className="s-h2">{t("Четыре направления — выберите одно или несколько", "Four categories — pick one or several")}</h2>
          <p className="s-lead">
            {t(
              "У каждого направления своя анкета. Уведомления по каждому из них можно включать и выключать отдельно.",
              "Each category has its own profile. Notifications for each one can be turned on and off separately.",
            )}
          </p>
        </div>
        <ul className="s-dirs">
          {dirs.map((d) => (
            <li key={d.name} className="s-dir">
              <div className="s-dir__top">
                <span className="s-dir__emoji" aria-hidden="true">{d.e}</span>
                <h3>{d.name}</h3>
              </div>
              <p className="s-dir__who">{d.who}</p>
              <p className="s-dir__match"><strong>{t("Подбор по параметрам:", "Matched by:")}</strong> {d.match}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ── How it works ─────────────────────────────────────────────────────────────

function HowItWorks({ t }: { t: T }) {
  const steps = [
    {
      h: t("Откройте бота", "Open the bot"),
      p: t(`Нажмите «Открыть бота» или найдите @${BOT_USERNAME} в Telegram и отправьте /start.`, `Tap “Open the bot” or find @${BOT_USERNAME} in Telegram and send /start.`),
    },
    {
      h: t("Активируйте пробный период", "Activate the free trial"),
      p: t(`Кнопка в первом сообщении бота включает ${TRIAL_DAYS} дней полного доступа. Платить и привязывать карту не нужно.`, `The button in the bot's first message turns on ${TRIAL_DAYS} days of full access. No payment or card needed.`),
    },
    {
      h: t("Заполните анкету", "Fill in your profile"),
      p: t("В главном меню нажмите «Настроить анкету». Основную информацию — имя, возраст, город, контакты — вы вводите один раз, затем выбираете направления и параметры.", "In the main menu tap “Edit profile”. Basic info — name, age, city, contacts — is entered once, then you pick categories and parameters."),
    },
    {
      h: t("Получайте и откликайтесь", "Receive and respond"),
      p: t("Бот присылает подходящие объявления. Кнопка «Оригинал» показывает исходный пост и канал — связывайтесь с автором напрямую.", "The bot sends matching postings. The “Original” button shows the source post and channel — contact the author directly."),
    },
  ];
  return (
    <section id="how" className="s-section" aria-labelledby="how-title">
      <div className="s-container">
        <div className="s-head">
          <span className="s-eyebrow">{t("Как начать", "How to start")}</span>
          <h2 id="how-title" className="s-h2">{t("Как начать пользоваться: четыре шага", "Getting started in four steps")}</h2>
          <p className="s-lead">{t("Понадобится только Telegram — на телефоне или компьютере.", "All you need is Telegram — on your phone or computer.")}</p>
        </div>
        <ol className="s-steps">
          {steps.map((s, i) => (
            <li key={s.h} className="s-step">
              <span className="s-step__n" aria-hidden="true">{i + 1}</span>
              <div>
                <h3>{s.h}</h3>
                <p>{s.p}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="s-steps__after">
          <BotButton label={t("Открыть бота", "Open the bot")} />
          <span className="s-small s-muted">
            {t("Ссылка не открывается? Проверьте, что Telegram установлен, или включите VPN.", "Link won't open? Make sure Telegram is installed, or turn on a VPN.")}
          </span>
        </div>
      </div>
    </section>
  );
}

// ── Features ─────────────────────────────────────────────────────────────────

function Features({ t }: { t: T }) {
  const items = [
    { i: <SlidersHorizontal {...ICON} />, h: t("Подбор по анкете", "Profile-based matching"), p: t("Объявление приходит, только если совпадает с вашими параметрами. Минимальная ставка отсекает предложения дешевле.", "A posting arrives only if it matches your parameters. A minimum rate filters out lower-paid offers.") },
    { i: <Inbox {...ICON} />, h: t("Сразу или сводкой", "Instantly or as a digest"), p: t("Режим «Сразу» — уведомление в момент публикации. Режим «Накопить» — объявления копятся, а ежедневная сводка приходит в выбранный час.", "“Instant” notifies you the moment a posting appears. “Collect” queues postings and sends a daily digest at the hour you choose.") },
    { i: <Moon {...ICON} />, h: t("Ночной режим", "Night mode"), p: t("В заданные часы бот не беспокоит: объявления откладываются и ждут вас.", "During the hours you set, the bot stays quiet: postings are held until you're back.") },
    { i: <Link2 {...ICON} />, h: t("Оригинал объявления", "Original posting"), p: t("Под каждым уведомлением — кнопка «Оригинал»: исходный текст, ссылка на пост и канал.", "Every notification has an “Original” button: the source text, the post link and the channel.") },
    { i: <Bookmark {...ICON} />, h: t("Избранное", "Favorites"), p: t("Сохраняйте вакансии одной кнопкой. Автоудаление из избранного настраивается — от 1 дня до бессрочного хранения.", "Save postings with one tap. Auto-removal from favorites is configurable — from 1 day to never.") },
    { i: <Ban {...ICON} />, h: t("Чёрный список слов", "Blocked words"), p: t("Объявления, где встречаются выбранные слова или фразы, не приходят.", "Postings containing the words or phrases you choose won't be sent.") },
    { i: <CopyX {...ICON} />, h: t("Без дублей", "No duplicates"), p: t("Если объявление разослали по нескольким каналам, вы получите его один раз.", "If a posting was spread across several channels, you get it once.") },
    { i: <Megaphone {...ICON} />, h: t("Предложить канал", "Suggest a channel"), p: t("Знаете канал с кастингами, которого нет в подборке? Отправьте ссылку — администратор проверит её, а бот сообщит, когда канал добавят.", "Know a casting channel we don't cover? Send the link — the admin will review it, and the bot will tell you once it's added.") },
    { i: <LifeBuoy {...ICON} />, h: t("Сообщить о проблеме", "Report a problem"), p: t("Кнопка в главном меню: опишите, что пошло не так, и сообщение уйдёт администратору.", "A button in the main menu: describe what went wrong and the message goes to the admin.") },
  ];
  return (
    <section id="features" className="s-section" aria-labelledby="feat-title">
      <div className="s-container">
        <div className="s-head">
          <span className="s-eyebrow">{t("Возможности", "Features")}</span>
          <h2 id="feat-title" className="s-h2">{t("Что умеет бот", "What the bot can do")}</h2>
          <p className="s-lead">{t("Все настройки — в главном меню бота (/menu) и в анкете.", "All settings live in the bot's main menu (/menu) and in your profile.")}</p>
        </div>
        <ul className="s-feats">
          {items.map((x) => (
            <li key={x.h} className="s-feat">
              <span className="s-feat__icon">{x.i}</span>
              <div><h3>{x.h}</h3><p>{x.p}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ── Use cases ────────────────────────────────────────────────────────────────

function UseCases({ t }: { t: T }) {
  const cases = [
    {
      h: t("Актриса ищет роли под свой типаж", "An actress looking for roles that fit her type"),
      s: t("Нужны съёмки в кино и рекламе, но большинство кастингов — на другой возраст или внешность.", "She wants film and ad work, but most castings are for a different age or look."),
      d: t("Направление «Творческие позиции»: игровой возраст, рост, внешность, типы проектов и ролей.", "The “Creative positions” category: playing age, height, look, project and role types."),
      r: t("Приходят роли, требования которых совпадают с анкетой, — без ручного просмотра каналов.", "Only roles whose requirements match the profile arrive — no manual channel browsing."),
    },
    {
      h: t("Подработка на выходные", "A weekend side job"),
      s: t("Студенту нужна подработка хелпером или грузчиком, но не за любые деньги.", "A student needs work as a helper or loader, but not at any price."),
      d: t("Направление «Разнорабочие»: вид работы, город и минимальная ставка.", "The “General labor” category: type of work, city and minimum rate."),
      r: t("Объявления со ставкой ниже указанной не приходят.", "Postings with a lower rate are not sent."),
    },
    {
      h: t("Работа на выставках и мероприятиях", "Work at exhibitions and events"),
      s: t("Хостес следит за event-вакансиями сразу в нескольких каналах.", "A hostess follows event job posts across several channels."),
      d: t("Направление «Event-персонал»: нужные должности, рост, город. Если готовы к поездкам — отметьте это в основной информации.", "The “Event staff” category: positions, height, city. If you're open to travel, tick it in basic info."),
      r: t("Одна лента из всех каналов, повторы отсеиваются.", "One feed from all channels, with repeats filtered out."),
    },
    {
      h: t("Некогда следить за уведомлениями днём", "No time for notifications during the day"),
      s: t("Днём работа или учёба, отвлекаться на каждое сообщение неудобно.", "Work or classes during the day make every ping a distraction."),
      d: t("Меню «Доставка»: режим «Накопить» и время ежедневной сводки.", "The “Delivery” menu: “Collect” mode and the daily digest time."),
      r: t("Все подходящие объявления — одной подборкой в выбранный час.", "All matching postings in one batch at the hour you chose."),
    },
  ];
  return (
    <section id="cases" className="s-section s-section--cream" aria-labelledby="cases-title">
      <div className="s-container">
        <div className="s-head">
          <span className="s-eyebrow">{t("Примеры", "Examples")}</span>
          <h2 id="cases-title" className="s-h2">{t("Как это работает на практике", "How it works in practice")}</h2>
        </div>
        <ul className="s-cases">
          {cases.map((c) => (
            <li key={c.h} className="s-case">
              <h3>{c.h}</h3>
              <dl>
                <div><dt>{t("Ситуация", "Situation")}</dt><dd>{c.s}</dd></div>
                <div><dt>{t("Что указать", "What to set")}</dt><dd>{c.d}</dd></div>
                <div><dt>{t("Результат", "Result")}</dt><dd>{c.r}</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ── Pricing ──────────────────────────────────────────────────────────────────

function monthsLabel(n: number, t: T) {
  const ru = n === 1 ? "1 месяц" : n < 5 ? `${n} месяца` : `${n} месяцев`;
  return t(ru, n === 1 ? "1 month" : `${n} months`);
}

function Pricing({ t }: { t: T }) {
  return (
    <section id="pricing" className="s-section" aria-labelledby="pricing-title">
      <div className="s-container s-pricing">
        <div>
          <span className="s-eyebrow">{t("Тарифы", "Pricing")}</span>
          <h2 id="pricing-title" className="s-h2">{t("Сколько стоит подписка", "How much it costs")}</h2>
          <div className="s-trial" style={{ marginTop: 24 }}>
            <b>{t(`${TRIAL_DAYS} дней бесплатно`, `${TRIAL_DAYS} days free`)}</b>
            <span>{t("Полный доступ для новых пользователей. Включается кнопкой в боте, карта не нужна.", "Full access for new users. Turned on with a button in the bot, no card needed.")}</span>
          </div>
          <ul className="s-checks">
            {[
              t("С подпиской приходят все подходящие объявления, без ограничений.", "With a subscription you get every matching posting, without limits."),
              t("Без подписки бот продолжает работать, но присылает не больше одного уведомления в сутки.", "Without one the bot keeps working, but sends at most one notification per day."),
              t("Оплата банковской картой или через СБП на странице ЮKassa.", "Pay by bank card or SBP on the YooKassa page."),
              t("Автосписаний нет. Оплаченные дни добавляются к текущему сроку подписки.", "No auto-charges. Paid days are added to your current subscription term."),
              t("Где оплатить: главное меню бота → «Оформить подписку».", "Where to pay: the bot's main menu → “Subscribe”."),
            ].map((x) => (
              <li key={x}><Check size={18} strokeWidth={2.25} aria-hidden="true" />{x}</li>
            ))}
          </ul>
        </div>
        <div>
          <table className="s-plans">
            <caption>{t("Стоимость подписки", "Subscription prices")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("Срок", "Term")}</th>
                <th scope="col">{t("В месяц", "Per month")}</th>
                <th scope="col">{t("Стоимость", "Price")}</th>
              </tr>
            </thead>
            <tbody>
              {PLANS.map((p) => {
                const save = Math.round((1 - p.price / (BASE_MONTHLY_PRICE * p.months)) * 100);
                return (
                  <tr key={p.months}>
                    <th scope="row">
                      {monthsLabel(p.months, t)}
                      {save > 0 && <span className="save">−{save}%</span>}
                    </th>
                    <td className="per">≈ {Math.round(p.price / p.months)} ₽</td>
                    <td className="price">{p.price.toLocaleString("ru-RU")} ₽</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="s-pricing__foot">
            {t("Цены в рублях. Актуальная стоимость и действующие акции показываются в боте перед оплатой. Условия — в ", "Prices in rubles. The current price and any promotions are shown in the bot before payment. Terms are in the ")}
            <a className="s-link" href="/offer">{t("публичной оферте", "public offer")}</a>.
          </p>
          <div style={{ marginTop: 24 }}>
            <BotButton label={t("Попробовать бесплатно", "Try it for free")} />
          </div>
        </div>
      </div>
    </section>
  );
}

// ── FAQ ──────────────────────────────────────────────────────────────────────

function faqItems(t: T): { q: string; a: React.ReactNode }[] {
  return [
    {
      q: t("ModelPro Agency — это кадровое агентство?", "Is ModelPro Agency a recruitment agency?"),
      a: <p>{t("Нет. ModelPro Agency — информационный сервис: бот собирает объявления, опубликованные в Telegram-каналах, и показывает вам подходящие. Мы не работодатель, не проводим кастинги и не гарантируем трудоустройство.", "No. ModelPro Agency is an information service: the bot collects postings published in Telegram channels and shows you the matching ones. We're not an employer, don't run castings and don't guarantee employment.")}</p>,
    },
    {
      q: t("Нужно ли что-то устанавливать или регистрироваться на сайте?", "Do I need to install anything or sign up on the website?"),
      a: <p>{t("Нет. Нужен только Telegram. Бот и анкета (Mini App) открываются прямо в нём — на телефоне или компьютере. Вход — через ваш аккаунт Telegram.", "No. You only need Telegram. The bot and the profile (Mini App) open right inside it — on your phone or computer. You sign in with your Telegram account.")}</p>,
    },
    {
      q: t("Сколько стоит и есть ли бесплатный период?", "How much does it cost, and is there a free trial?"),
      a: <p>{t(`Новые пользователи получают ${TRIAL_DAYS} дней полного доступа бесплатно. Затем подписка — от ${BASE_MONTHLY_PRICE} ₽ в месяц, длинные тарифы выгоднее. Без подписки бот присылает не больше одного уведомления в сутки.`, `New users get ${TRIAL_DAYS} days of full access for free. After that a subscription costs from ${BASE_MONTHLY_PRICE} ₽ per month, and longer plans are cheaper. Without a subscription the bot sends at most one notification per day.`)}</p>,
    },
    {
      q: t("Как оплатить? Будут ли автоматические списания?", "How do I pay? Will I be charged automatically?"),
      a: <p>{t("В боте: главное меню → «Оформить подписку» → выберите срок → «Оплатить». Откроется страница ЮKassa — картой или через СБП. Подписка включится сразу после оплаты. Автосписаний нет: каждое продление вы оплачиваете сами.", "In the bot: main menu → “Subscribe” → pick a term → “Pay”. The YooKassa page opens — pay by card or SBP. The subscription activates right after payment. There are no auto-charges: you pay for each renewal yourself.")}</p>,
    },
    {
      q: t("Можно ли вернуть деньги?", "Can I get a refund?"),
      a: <p>{t("По условиям оферты возврат за неиспользованный остаток подписки не производится, кроме случаев, предусмотренных законодательством РФ. По вопросам оплаты пишите на ", "Under the offer, the unused part of a subscription is not refunded, except where required by Russian law. For payment questions, email ")}<a className="s-link" href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>,
    },
    {
      q: t("Как откликнуться на кастинг?", "How do I respond to a casting?"),
      a: <p>{t("Нажмите «Оригинал» под уведомлением: бот покажет исходный текст объявления, ссылку на пост и канал. Свяжитесь с автором тем способом, который указан в объявлении.", "Tap “Original” under the notification: the bot shows the source text, the post link and the channel. Contact the author the way the posting says.")}</p>,
    },
    {
      q: t("Можно выбрать несколько направлений?", "Can I choose several categories?"),
      a: <p>{t("Да. Для каждого направления заполняется своя анкета, а основная информация — общая и вводится один раз. Уведомления по каждому направлению включаются и выключаются переключателем внутри анкеты.", "Yes. Each category has its own profile, while the basic info is shared and entered once. Notifications for each category are switched on or off with a toggle inside its profile.")}</p>,
    },
    {
      q: t("Почему мне не приходят уведомления?", "Why am I not getting notifications?"),
      a: (
        <>
          <p>{t("Проверьте по порядку:", "Check the following:")}</p>
          <ul className="s-checks" style={{ marginTop: 10 }}>
            {[
              t("анкета направления заполнена, а уведомления по нему включены;", "the category profile is filled in and its notifications are on;"),
              t("чат с ботом не остановлен и бот не заблокирован;", "the chat with the bot isn't stopped and the bot isn't blocked;"),
              t("в меню «Доставка» не выбран режим «Накопить» и сейчас не действует ночной режим;", "the “Delivery” menu isn't set to “Collect”, and night mode isn't active right now;"),
              t("объявления не попадают под ваш чёрный список слов;", "postings don't hit your blocked words;"),
              t("подписка активна — без неё приходит одно уведомление в сутки.", "your subscription is active — without it you get one notification per day."),
            ].map((x) => <li key={x}><Check size={18} strokeWidth={2.25} aria-hidden="true" />{x}</li>)}
          </ul>
          <p style={{ marginTop: 12 }}>{t("Если всё в порядке, а уведомлений нет — нажмите «Сообщить о проблеме» в главном меню бота.", "If everything looks right but nothing arrives, tap “Report a problem” in the bot's main menu.")}</p>
        </>
      ),
    },
    {
      q: t("Ссылка на бота не открывается. Что делать?", "The bot link won't open. What should I do?"),
      a: <p>{t(`Убедитесь, что Telegram установлен и вы вошли в аккаунт. Если сайт t.me недоступен в вашей сети, включите VPN или найдите бота в поиске Telegram: @${BOT_USERNAME}.`, `Make sure Telegram is installed and you're signed in. If t.me is blocked on your network, turn on a VPN or search for the bot in Telegram: @${BOT_USERNAME}.`)}</p>,
    },
    {
      q: t("Какие данные хранятся и как их удалить?", "What data is stored, and how do I delete it?"),
      a: <p>{t("Сервис хранит данные аккаунта Telegram и то, что вы указали в анкете, — чтобы подбирать объявления. Подробно — в ", "The service stores your Telegram account data and what you entered in your profile, in order to match postings. Details are in the ")}<a className="s-link" href="/privacy">{t("политике конфиденциальности", "privacy policy")}</a>{t(". Чтобы удалить данные, напишите на ", ". To delete your data, email ")}<a className="s-link" href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>,
    },
    {
      q: t("Как связаться с поддержкой?", "How do I contact support?"),
      a: <p>{t("По работе бота — кнопка «Сообщить о проблеме» в главном меню. По оплате, удалению данных и юридическим вопросам — ", "For anything about the bot — the “Report a problem” button in the main menu. For payments, data deletion and legal questions — ")}<a className="s-link" href={`mailto:${EMAIL}`}>{EMAIL}</a>{t(". Все контакты и реквизиты — на странице ", ". All contacts and details are on the ")}<a className="s-link" href="/contacts">{t("«Контакты»", "Contacts page")}</a>.</p>,
    },
  ];
}

function Faq({ t }: { t: T }) {
  const items = faqItems(t);
  return (
    <section id="faq" className="s-section s-section--cream" aria-labelledby="faq-title">
      <div className="s-container">
        <div className="s-head">
          <span className="s-eyebrow">{t("Вопросы", "FAQ")}</span>
          <h2 id="faq-title" className="s-h2">{t("Вопросы и ответы", "Questions and answers")}</h2>
        </div>
        <div className="s-faq">
          {items.map((x) => (
            <details key={x.q}>
              <summary>
                {x.q}
                <Plus size={22} aria-hidden="true" />
              </summary>
              <div className="s-faq__a">{x.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── CTA ──────────────────────────────────────────────────────────────────────

function FinalCta({ t, ctaRef }: { t: T; ctaRef: React.RefObject<HTMLElement> }) {
  return (
    <section ref={ctaRef} className="s-cta" aria-labelledby="cta-title">
      <div className="s-container s-cta__row">
        <div>
          <h2 id="cta-title" className="s-h2">{t("Заполните анкету один раз — дальше бот ищет за вас", "Fill in your profile once — the bot does the searching")}</h2>
          <p>{t(`${TRIAL_DAYS} дней полного доступа бесплатно. Понадобится только Telegram.`, `${TRIAL_DAYS} days of full access for free. All you need is Telegram.`)}</p>
        </div>
        <div className="s-cta__actions">
          <BotButton label={t("Открыть бота в Telegram", "Open the bot in Telegram")} />
          <small>@{BOT_USERNAME}</small>
        </div>
      </div>
    </section>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

/** Мобильная плавающая кнопка: видна после первого экрана и прячется у финального CTA.
 * Считаем по scroll, а не IntersectionObserver: при резком переходе (якорь, «наверх»)
 * элемент может перескочить через вьюпорт, и наблюдатель не сработает. */
function useStickyCta(heroEnd: React.RefObject<Element>, cta: React.RefObject<Element>) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const h = heroEnd.current?.getBoundingClientRect();
      const c = cta.current?.getBoundingClientRect();
      const pastHero = !!h && h.top < 0;
      const ctaVisible = !!c && c.top < window.innerHeight && c.bottom > 0;
      setShow(pastHero && !ctaVisible);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [heroEnd, cta]);
  return show;
}

export function LandingPage() {
  const { t } = useLang();
  const heroEndRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLElement>(null);
  const showSticky = useStickyCta(heroEndRef, ctaRef);

  useEffect(() => {
    document.documentElement.lang = t("ru", "en");
  }, [t]);

  return (
    <SiteShell
      stickyCta={
        <div className={`s-sticky${showSticky ? " is-visible" : ""}`}>
          <BotButton block label={t("Открыть бота в Telegram", "Open the bot in Telegram")} />
        </div>
      }
    >
      <Hero t={t} heroEndRef={heroEndRef} />
      <About t={t} />
      <Directions t={t} />
      <HowItWorks t={t} />
      <Features t={t} />
      <UseCases t={t} />
      <Pricing t={t} />
      <Faq t={t} />
      <FinalCta t={t} ctaRef={ctaRef} />
    </SiteShell>
  );
}
