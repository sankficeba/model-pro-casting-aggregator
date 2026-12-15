import { useEffect, type ReactNode } from "react";
import { useLang } from "./i18n";
import { SiteShell } from "./site/SiteChrome";
import {
  BOT_URL,
  BOT_USERNAME,
  EMAIL,
  INN,
  OGRNIP,
  OWNER_EN,
  OWNER_RU,
  SITE_URL,
} from "./site/business";

// Редакции документов. Обновлены 15.12.2026 в связи со сменой исполнителя
// (оператора персональных данных).
const DATE_RU = "15 декабря 2026 года";       // Политика конфиденциальности
const DATE_EN = "December 15, 2026";
const OFFER_DATE_RU = "15 декабря 2026 года"; // Публичная оферта
const OFFER_DATE_EN = "December 15, 2026";

/* ── Shared layout ─────────────────────────────────────────────────────── */

function LegalLayout({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  const { t } = useLang();
  const path = window.location.pathname;
  const docs = [
    { href: "/offer", label: t("Публичная оферта", "Public offer") },
    { href: "/privacy", label: t("Политика конфиденциальности", "Privacy policy") },
    { href: "/contacts", label: t("Контакты и реквизиты", "Contacts & details") },
  ];

  useEffect(() => {
    document.title = `${title} — ModelPro Agency`;
    document.documentElement.lang = t("ru", "en");
  }, [title, t]);

  return (
    <SiteShell>
      <div className="s-doc-hero">
        <div className="s-container">
          <nav className="s-crumbs" aria-label={t("Навигационная цепочка", "Breadcrumb")}>
            <a href="/">{t("Главная", "Home")}</a> / <span>{t("Документы", "Documents")}</span>
          </nav>
          <h1 className="s-h1">{title}</h1>
          {lead && <p className="s-lead" style={{ marginTop: 12, maxWidth: 680 }}>{lead}</p>}
        </div>
      </div>
      <div className="s-container s-doc-layout">
        <aside className="s-doc-aside">
          <nav aria-label={t("Документы", "Documents")}>
            <h2>{t("Документы", "Documents")}</h2>
            <ul>
              {docs.map((d) => (
                <li key={d.href}>
                  <a href={d.href} aria-current={path === d.href ? "page" : undefined}>{d.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <div>{children}</div>
      </div>
    </SiteShell>
  );
}

/* ── Offer ─────────────────────────────────────────────────────────────── */

export function OfferPage() {
  const { t } = useLang();

  return (
    <LegalLayout title={t("Публичная оферта", "Public Offer")}>
      <div className="legal">
        <div className="meta">
          <strong>{t(OWNER_RU, OWNER_EN)}</strong><br />
          {t("ИНН", "Tax ID (INN)")}: {INN} · {t("ОГРНИП", "OGRNIP")}: {OGRNIP}<br />
          {t("Сайт", "Website")}: <a href={SITE_URL}>{SITE_URL}</a> · {t("Редакция от", "Revision dated")} {t(OFFER_DATE_RU, OFFER_DATE_EN)}
        </div>

        <div className="section-title"><span className="section-num">1</span><h2>{t("Термины и определения", "Definitions")}</h2></div>
        <p><strong>{t("Акцепт", "Acceptance")}</strong> — {t(
          "полное безоговорочное принятие условий настоящей оферты путём оплаты подписки, активации Пробного периода или начала использования платного функционала Сервиса.",
          "the complete and unconditional acceptance of the terms of this offer by paying for a subscription, activating the Trial Period, or beginning to use the Service's paid functionality.",
        )}</p>
        <p><strong>{t("Пробный период", "Trial Period")}</strong> — {t(
          "бесплатный доступ к платному функционалу Сервиса сроком 7 (семь) календарных дней, предоставляемый Пользователю однократно и активируемый им самостоятельно кнопкой в Telegram-боте.",
          "free access to the Service's paid functionality for 7 (seven) calendar days, granted to the User once and activated by the User via a button in the Telegram bot.",
        )}</p>
        <p><strong>{t("Договор", "Agreement")}</strong> — {t(
          "договор о предоставлении доступа к Сервису, заключённый между Администрацией и Пользователем на условиях настоящей оферты.",
          "the agreement for the provision of access to the Service, concluded between the Administration and the User on the terms of this offer.",
        )}</p>
        <p><strong>{t("Пользователь", "User")}</strong> — {t(
          "дееспособное физическое лицо старше 18 лет, совершившее Акцепт.",
          "a legally capable individual over the age of 18 who has performed the Acceptance.",
        )}</p>
        <p><strong>{t("Сервис", "Service")}</strong> — {t("агрегатор кастингов и вакансий «ModelPro Agency», доступный через Telegram-бота", "the “ModelPro Agency” casting and job aggregator, accessible via the Telegram bot")} <a href={BOT_URL}>@{BOT_USERNAME}</a> {t("и мини-приложение по адресу", "and the mini-app at")} <a href={SITE_URL + "/app"}>{SITE_URL}/app</a>.</p>
        <p><strong>{t("Администрация", "Administration")}</strong> — {t(OWNER_RU, OWNER_EN)}, {t("владелец и оператор Сервиса.", "the owner and operator of the Service.")}</p>

        <div className="section-title"><span className="section-num">2</span><h2>{t("Предмет соглашения", "Subject of the Agreement")}</h2></div>
        <p>{t(
          "Администрация предоставляет Пользователю доступ к платному функционалу Сервиса: подбор актуальных кастингов и вакансий (для актёров и моделей, event-персонала, разнорабочих и административного персонала), агрегированных из Telegram-каналов, по анкете Пользователя; получение уведомлений о подходящих предложениях в режиме реального времени; переход к исходным объявлениям для связи с работодателем.",
          "The Administration provides the User with access to the Service's paid functionality: matching of current castings and job openings (for actors and models, event staff, general laborers, and administrative staff), aggregated from Telegram channels, to the User's profile; real-time notifications of matching offers; and access to the original postings to contact the employer.",
        )}</p>
        <p>{t("Авторизация в Сервисе осуществляется исключительно через Telegram. Доступ к мини-приложению возможен только через официального Telegram-бота", "Authorization in the Service is carried out exclusively via Telegram. Access to the mini-app is only possible through the official Telegram bot")} <a href={BOT_URL}>@{BOT_USERNAME}</a>.</p>

        <div className="section-title"><span className="section-num">3</span><h2>{t("Порядок принятия оферты", "Procedure for Accepting the Offer")}</h2></div>
        <p>{t(
          "Акцептом настоящей оферты является оплата подписки на платёжной странице ЮKassa, ссылку на которую Пользователь получает в Telegram-боте, либо активация Пробного периода в Telegram-боте. Совершая Акцепт, Пользователь подтверждает:",
          "Acceptance of this offer is constituted by paying for a subscription on the YooKassa payment page, the link to which the User receives in the Telegram bot, or by activating the Trial Period in the Telegram bot. By performing the Acceptance, the User confirms:",
        )}</p>
        <ul>
          <li>{t("полное и безоговорочное согласие с условиями настоящей оферты;", "full and unconditional agreement with the terms of this offer;")}</li>
          <li>{t("свою полную дееспособность и достижение возраста 18 лет;", "that they have full legal capacity and have reached the age of 18;")}</li>
          <li>{t("ознакомление с Политикой конфиденциальности.", "that they have read and reviewed the Privacy Policy.")}</li>
        </ul>

        <div className="section-title"><span className="section-num">4</span><h2>{t("Стоимость и порядок оплаты", "Cost and Payment Procedure")}</h2></div>
        <p>{t(
          "Стоимость подписки определяется выбранным тарифным планом. Актуальный перечень тарифов и цен отображается в Telegram-боте: главное меню → «Оформить подписку» / «Продлить подписку». Оплата производится единовременно за выбранный период.",
          "The subscription cost is determined by the selected pricing plan. The current list of plans and prices is displayed in the Telegram bot: main menu → “Subscribe” / “Renew subscription”. Payment is made as a one-time charge for the selected period.",
        )}</p>
        <p>{t("Приём платежей (банковской картой или через СБП) осуществляется через платёжный сервис ЮKassa (", "Payments (by bank card or via SBP) are processed through the YooKassa payment service (")}<a href="https://yookassa.ru" target="_blank" rel="noopener noreferrer">yookassa.ru</a>{t("). Ссылку на оплату выбранного тарифа формирует Telegram-бот ", "). The payment link for the selected plan is generated by the Telegram bot ")}<a href={BOT_URL}>@{BOT_USERNAME}</a>{t(" только для авторизованного через Telegram Пользователя.", " only for a User authorized via Telegram.")}</p>
        <p>{t(
          "Подписка активируется автоматически после подтверждения платежа. Оплаченный период прибавляется к текущему сроку действия подписки, если он ещё не истёк. Автоматические повторные списания (рекуррентные платежи) не производятся: каждое продление Пользователь оплачивает самостоятельно.",
          "The subscription is activated automatically upon payment confirmation. The paid period is added to the current subscription term if it has not yet expired. No automatic repeat charges (recurring payments) are made: the User pays for each renewal themselves.",
        )}</p>
        <p>{t(
          "Пробный период предоставляется бесплатно и не продлевается автоматически; по его окончании доступ к платному функционалу сохраняется только при оплате подписки.",
          "The Trial Period is free of charge and does not renew automatically; after it ends, access to the paid functionality continues only upon payment of a subscription.",
        )}</p>
        <p>{t(
          "Возврат денежных средств за неиспользованный остаток периода подписки не производится, за исключением случаев, предусмотренных действующим законодательством РФ.",
          "No refund is issued for the unused portion of the subscription period, except in cases provided for by the applicable legislation of the Russian Federation.",
        )}</p>

        <div className="section-title"><span className="section-num">5</span><h2>{t("Срок действия договора", "Term of the Agreement")}</h2></div>
        <p>{t(
          "Договор вступает в силу с момента Акцепта и действует в течение оплаченного периода подписки. Пользователь вправе в любой момент прекратить использование Сервиса — доступ сохраняется до окончания оплаченного периода.",
          "The Agreement takes effect from the moment of Acceptance and remains in force for the duration of the paid subscription period. The User may discontinue use of the Service at any time — access remains available until the end of the paid period.",
        )}</p>
        <p>{t(
          "Администрация вправе расторгнуть Договор в одностороннем порядке с уведомлением Пользователя за 10 (десять) календарных дней, если иное не предусмотрено обстоятельствами, требующими незамедлительного прекращения доступа.",
          "The Administration has the right to terminate the Agreement unilaterally by notifying the User 10 (ten) calendar days in advance, unless circumstances requiring the immediate termination of access dictate otherwise.",
        )}</p>

        <div className="section-title"><span className="section-num">6</span><h2>{t("Права и обязанности сторон", "Rights and Obligations of the Parties")}</h2></div>
        <h3>{t("Администрация вправе:", "The Administration has the right to:")}</h3>
        <ul>
          <li>{t("приостановить или прекратить доступ Пользователя к Сервису при нарушении условий настоящего Договора;", "suspend or terminate the User's access to the Service in the event of a violation of the terms of this Agreement;")}</li>
          <li>{t("вносить изменения в функционал Сервиса без предварительного уведомления;", "make changes to the Service's functionality without prior notice;")}</li>
          <li>{t("изменять тарифные планы — изменения не распространяются на действующие оплаченные периоды.", "change pricing plans — such changes do not apply to already-paid, active subscription periods.")}</li>
        </ul>
        <h3>{t("Пользователь обязуется:", "The User undertakes to:")}</h3>
        <ul>
          <li>{t("не передавать доступ к аккаунту третьим лицам;", "not transfer access to their account to third parties;")}</li>
          <li>{t("использовать Сервис исключительно в законных целях;", "use the Service exclusively for lawful purposes;")}</li>
          <li>{t("не осуществлять массовый сбор (парсинг) данных из Сервиса.", "not carry out mass collection (scraping) of data from the Service.")}</li>
        </ul>

        <div className="section-title"><span className="section-num">7</span><h2>{t("Ответственность сторон", "Liability of the Parties")}</h2></div>
        <p>{t(
          "Администрация не несёт ответственности за временную недоступность Сервиса, вызванную техническими сбоями, плановыми работами или обстоятельствами непреодолимой силы. Администрация не гарантирует трудоустройство и не является работодателем или кадровым агентством — Сервис предоставляет исключительно информационный доступ к кастинговым объявлениям.",
          "The Administration is not liable for temporary unavailability of the Service caused by technical failures, scheduled maintenance, or force majeure circumstances. The Administration does not guarantee employment and is not an employer or a recruitment agency — the Service provides solely informational access to casting listings.",
        )}</p>
        <p>{t("По всем вопросам, связанным с исполнением Договора, обращайтесь на:", "For all matters related to the performance of the Agreement, please contact:")} <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
      </div>
    </LegalLayout>
  );
}

/* ── Privacy ───────────────────────────────────────────────────────────── */

export function PrivacyPage() {
  const { t } = useLang();

  return (
    <LegalLayout title={t("Политика конфиденциальности", "Privacy Policy")}>
      <div className="legal">
        <div className="meta">
          <strong>{t(OWNER_RU, OWNER_EN)}</strong><br />
          {t("ИНН", "Tax ID (INN)")}: {INN} · {t("ОГРНИП", "OGRNIP")}: {OGRNIP}<br />
          {t("Сайт", "Website")}: <a href={SITE_URL}>{SITE_URL}</a> · {t("Редакция от", "Revision dated")} {t(DATE_RU, DATE_EN)}
        </div>

        <p>{t(
          "Настоящая Политика конфиденциальности определяет порядок обработки персональных данных пользователей Сервиса «ModelPro Agency» в соответствии с Федеральным законом № 152-ФЗ «О персональных данных».",
          "This Privacy Policy defines the procedure for processing the personal data of users of the “ModelPro Agency” Service in accordance with Federal Law No. 152-FZ “On Personal Data.”",
        )}</p>

        <div className="section-title"><span className="section-num">1</span><h2>{t("Оператор персональных данных", "Personal Data Controller")}</h2></div>
        <p>{t(OWNER_RU, OWNER_EN)}, {t("ИНН", "Tax ID (INN)")}: {INN}, {t("ОГРНИП", "OGRNIP")}: {OGRNIP}.</p>
        <p>{t("Контактный адрес", "Contact address")}: <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>

        <div className="section-title"><span className="section-num">2</span><h2>{t("Собираемые данные", "Data Collected")}</h2></div>
        <p>{t("При использовании Сервиса Администрация обрабатывает следующие данные, передаваемые платформой Telegram:", "When using the Service, the Administration processes the following data transmitted by the Telegram platform:")}</p>
        <ul>
          <li><strong>{t("Telegram ID", "Telegram ID")}</strong> — {t("уникальный числовой идентификатор аккаунта;", "the unique numeric identifier of the account;")}</li>
          <li><strong>{t("Имя", "Name")}</strong> — {t("имя (и при наличии фамилия), указанные в профиле Telegram;", "the first name (and last name, if provided) specified in the Telegram profile;")}</li>
          <li><strong>{t("Username", "Username")}</strong> — {t("публичный псевдоним (@username), если установлен;", "the public handle (@username), if set;")}</li>
          <li><strong>{t("Данные анкеты", "Profile data")}</strong> — {t("город, категория занятости, параметры внешности, указанные самим Пользователем при регистрации в боте.", "city, occupation category, and physical characteristics provided by the User during registration in the bot.")}</li>
        </ul>
        <p>{t(
          "Администрация не собирает платёжные данные: обработка платежей осуществляется оператором ЮKassa, который несёт самостоятельную ответственность за защиту платёжной информации.",
          "The Administration does not collect payment data: payment processing is carried out by the YooKassa operator, which bears independent responsibility for protecting payment information.",
        )}</p>

        <div className="section-title"><span className="section-num">3</span><h2>{t("Цели обработки данных", "Purposes of Data Processing")}</h2></div>
        <ul>
          <li>{t("идентификация Пользователя и предоставление доступа к Сервису;", "identifying the User and providing access to the Service;")}</li>
          <li>{t("персонализация подборки кастингов по параметрам анкеты;", "personalizing the selection of castings based on profile parameters;")}</li>
          <li>{t("отправка уведомлений о новых вакансиях через Telegram-бота;", "sending notifications about new job openings via the Telegram bot;")}</li>
          <li>{t("обработка обращений в службу поддержки;", "processing inquiries to support;")}</li>
          <li>{t("исполнение обязательств по Договору оферты.", "fulfilling obligations under the Offer Agreement.")}</li>
        </ul>

        <div className="section-title"><span className="section-num">4</span><h2>{t("Хранение и защита данных", "Data Storage and Protection")}</h2></div>
        <p>{t(
          "Данные хранятся на серверах, расположенных на территории Российской Федерации. Администрация применяет технические и организационные меры для защиты данных от несанкционированного доступа, в том числе шифрование передачи данных по протоколу HTTPS.",
          "Data is stored on servers located within the territory of the Russian Federation. The Administration applies technical and organizational measures to protect data from unauthorized access, including encryption of data transmission via the HTTPS protocol.",
        )}</p>
        <p>{t(
          "Данные хранятся в течение срока действия Договора и в течение 3 лет после его прекращения, если иное не предусмотрено законодательством.",
          "Data is retained for the duration of the Agreement and for 3 years after its termination, unless otherwise provided by law.",
        )}</p>

        <div className="section-title"><span className="section-num">5</span><h2>{t("Передача данных третьим лицам", "Disclosure of Data to Third Parties")}</h2></div>
        <p>{t("Администрация не передаёт персональные данные Пользователей третьим лицам, за исключением:", "The Administration does not disclose Users' personal data to third parties, except:")}</p>
        <ul>
          <li>{t("случаев, предусмотренных законодательством РФ;", "in cases provided for by the legislation of the Russian Federation;")}</li>
          <li>{t("платёжного оператора ЮKassa — исключительно в объёме, необходимом для обработки транзакций.", "the YooKassa payment operator — solely to the extent necessary to process transactions.")}</li>
        </ul>

        <div className="section-title"><span className="section-num">6</span><h2>{t("Права пользователя", "User Rights")}</h2></div>
        <p>{t("Пользователь вправе в любой момент:", "The User has the right, at any time, to:")}</p>
        <ul>
          <li>{t("запросить информацию об обрабатываемых данных;", "request information about the data being processed;")}</li>
          <li>{t("потребовать уточнения, блокирования или удаления своих данных;", "demand the correction, blocking, or deletion of their data;")}</li>
          <li>{t("отозвать согласие на обработку данных — в этом случае доступ к Сервису будет прекращён.", "withdraw consent to data processing — in which case access to the Service will be terminated.")}</li>
        </ul>
        <p>{t("Для реализации прав направьте запрос на:", "To exercise these rights, send a request to:")} <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. {t("Обращения рассматриваются в срок не более 30 дней.", "Requests are reviewed within no more than 30 days.")}</p>

        <div className="section-title"><span className="section-num">7</span><h2>{t("Изменения политики", "Changes to the Policy")}</h2></div>
        <p>{t("Администрация вправе вносить изменения в настоящую Политику. Актуальная редакция всегда доступна по адресу", "The Administration has the right to make changes to this Policy. The current version is always available at")} <a href={SITE_URL + "/privacy"}>{SITE_URL}/privacy</a>. {t("Продолжение использования Сервиса после публикации изменений означает согласие с новой редакцией.", "Continued use of the Service after the publication of changes constitutes agreement with the new version.")}</p>
      </div>
    </LegalLayout>
  );
}

/* ── Contacts ──────────────────────────────────────────────────────────── */

export function ContactsPage() {
  const { t } = useLang();

  return (
    <LegalLayout
      title={t("Контакты и реквизиты", "Contacts & details")}
      lead={t(
        "Куда писать по работе бота, оплате и удалению данных, а также реквизиты исполнителя.",
        "Where to write about the bot, payments and data deletion, plus the provider's registration details.",
      )}
    >
      <div className="legal">
        <div className="meta">
          {t(
            "Если у вас возникли вопросы по работе Сервиса, оплате или удалению данных — напишите нам. Мы отвечаем в течение 1 рабочего дня.",
            "If you have questions about the Service, payments, or data deletion — write to us. We respond within 1 business day.",
          )}
        </div>

        <div className="section-title"><span className="section-num">1</span><h2>{t("Способы связи", "Ways to Get in Touch")}</h2></div>
        <h3>{t("Вопросы по работе бота", "Questions about the bot")}</h3>
        <p>{t("Откройте бота", "Open the bot")} <a href={BOT_URL} target="_blank" rel="noopener noreferrer">@{BOT_USERNAME}</a>{t(
          ", отправьте /menu и нажмите «Сообщить о проблеме». Опишите ситуацию одним сообщением — оно уйдёт администратору.",
          ", send /menu and tap “Report a problem”. Describe the issue in one message — it goes straight to the admin.",
        )}</p>
        <h3>{t("Оплата, удаление данных, юридические вопросы", "Payments, data deletion, legal questions")}</h3>
        <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a><br />
        {t("Укажите в письме ваш Telegram-username — так мы быстрее найдём аккаунт.", "Include your Telegram username in the email so we can find your account faster.")}</p>

        <div className="section-title"><span className="section-num">2</span><h2>{t("Реквизиты", "Registration Details")}</h2></div>
        <table className="req">
          <tbody>
            <tr><th scope="row">{t("Исполнитель", "Provider")}</th><td>{t(OWNER_RU, OWNER_EN)}</td></tr>
            <tr><th scope="row">{t("ИНН", "Tax ID (INN)")}</th><td>{INN}</td></tr>
            <tr><th scope="row">{t("ОГРНИП", "OGRNIP")}</th><td>{OGRNIP}</td></tr>
            <tr><th scope="row">{t("Сайт", "Website")}</th><td><a href={SITE_URL}>{SITE_URL.replace("https://", "")}</a></td></tr>
            <tr><th scope="row">{t("Telegram-бот", "Telegram bot")}</th><td><a href={BOT_URL} target="_blank" rel="noopener noreferrer">@{BOT_USERNAME}</a></td></tr>
            <tr><th scope="row">Email</th><td><a href={`mailto:${EMAIL}`}>{EMAIL}</a></td></tr>
          </tbody>
        </table>

        <div className="section-title"><span className="section-num">3</span><h2>{t("Документы", "Documents")}</h2></div>
        <ul>
          <li><a href="/offer">{t("Публичная оферта", "Public Offer")}</a> — {t("условия подписки, оплаты и возврата", "subscription, payment and refund terms")}</li>
          <li><a href="/privacy">{t("Политика конфиденциальности", "Privacy Policy")}</a> — {t("какие данные обрабатываются и как их удалить", "what data is processed and how to delete it")}</li>
        </ul>
      </div>
    </LegalLayout>
  );
}
