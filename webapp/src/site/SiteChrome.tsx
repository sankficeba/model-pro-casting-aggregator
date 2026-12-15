import { useEffect, useState, type ReactNode } from "react";
import { ChevronRight, Info, Menu, X } from "lucide-react";
import { useLang } from "../i18n";
import {
  APP_URL,
  BOT_URL,
  BOT_USERNAME,
  EMAIL,
  INN,
  OGRNIP,
  OWNER_SHORT_EN,
  OWNER_SHORT_RU,
} from "./business";
import "./site.css";

export function TgIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.248l-2.018 9.51c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.881.711z" />
    </svg>
  );
}

/** Главная кнопка «Открыть бота» — везде одинаковая. */
export function BotButton({
  label,
  size,
  block,
  onClick,
}: {
  label?: string;
  size?: "sm";
  block?: boolean;
  onClick?: () => void;
}) {
  const { t } = useLang();
  const cls = ["s-btn", "s-btn--primary", size === "sm" && "s-btn--sm", block && "s-btn--block"]
    .filter(Boolean)
    .join(" ");
  return (
    <a href={APP_URL} target="_blank" rel="noopener noreferrer" className={cls} onClick={onClick}>
      <TgIcon size={size === "sm" ? 16 : 18} />
      {label ?? t("Открыть бота", "Open the bot")}
    </a>
  );
}

function Logo({ light }: { light?: boolean }) {
  return (
    <a href="/" className={`s-logo${light ? " s-logo--light" : ""}`} aria-label="ModelPro Agency — на главную">
      <span className="s-logo__mark">ModelPro</span>
      <span className="s-logo__sub">Agency</span>
    </a>
  );
}

function useNavItems() {
  const { t } = useLang();
  return [
    { href: "/#about", label: t("О сервисе", "About") },
    { href: "/#how", label: t("Как начать", "How to start") },
    { href: "/#features", label: t("Возможности", "Features") },
    { href: "/#pricing", label: t("Тарифы", "Pricing") },
    { href: "/#faq", label: t("Вопросы", "FAQ") },
    { href: "/contacts", label: t("Контакты", "Contacts") },
  ];
}

function useDocItems() {
  const { t } = useLang();
  return [
    { href: "/offer", label: t("Публичная оферта", "Public offer") },
    { href: "/privacy", label: t("Политика конфиденциальности", "Privacy policy") },
    { href: "/contacts", label: t("Контакты и реквизиты", "Contacts & details") },
  ];
}

function SiteHeader() {
  const { t, lang, setLang } = useLang();
  const nav = useNavItems();
  const [open, setOpen] = useState(false);
  const path = window.location.pathname;

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onResize = () => { if (window.innerWidth >= 1160) setOpen(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const langBtn = (
    <button
      type="button"
      className="s-lang"
      onClick={() => setLang(lang === "ru" ? "en" : "ru")}
      aria-label={lang === "ru" ? "Switch to English" : "Переключить на русский"}
    >
      {lang === "ru" ? "EN" : "RU"}
    </button>
  );

  return (
    <>
      <header className="s-header">
        <div className="s-container s-header__row">
          <Logo />
          <nav className="s-nav" aria-label={t("Основная навигация", "Main navigation")}>
            {nav.map((n) => (
              <a key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined}>
                {n.label}
              </a>
            ))}
          </nav>
          <div className="s-header__actions">
            {langBtn}
            <span className="s-header__cta"><BotButton size="sm" /></span>
            <button
              type="button"
              className="s-burger"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="s-mnav"
              aria-label={open ? t("Закрыть меню", "Close menu") : t("Открыть меню", "Open menu")}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div id="s-mnav" className="s-mnav">
          <div className="s-container">
            <nav aria-label={t("Меню", "Menu")}>
              <ul>
                {nav.map((n) => (
                  <li key={n.href}>
                    <a href={n.href} onClick={() => setOpen(false)}>
                      {n.label}
                      <ChevronRight size={20} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="s-mnav__group">
              <div className="s-mnav__label">{t("Документы", "Documents")}</div>
              <ul>
                {mobileDocItems(t).map((d) => (
                  <li key={d.href}>
                    <a href={d.href} onClick={() => setOpen(false)}>
                      {d.label}
                      <ChevronRight size={20} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="s-mnav__cta">
              <BotButton block onClick={() => setOpen(false)} label={t("Открыть бота в Telegram", "Open the bot in Telegram")} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// «Контакты» уже есть в основном списке меню, здесь — только документы.
function mobileDocItems(t: (ru: string, en: string) => string) {
  return [
    { href: "/offer", label: t("Публичная оферта", "Public offer") },
    { href: "/privacy", label: t("Политика конфиденциальности", "Privacy policy") },
  ];
}

function SiteFooter() {
  const { t } = useLang();
  const docs = useDocItems();
  return (
    <footer className="s-footer">
      <div className="s-container">
        <div className="s-footer__grid">
          <div className="s-footer__brand">
            <Logo light />
            <p>
              {t(
                "Telegram-бот, который собирает кастинги и подработки из Telegram-каналов и присылает подходящие по вашей анкете.",
                "A Telegram bot that collects castings and gigs from Telegram channels and sends you the ones that match your profile.",
              )}
            </p>
          </div>
          <div>
            <h2>{t("Сервис", "Service")}</h2>
            <ul>
              <li><a href="/#about">{t("О сервисе", "About")}</a></li>
              <li><a href="/#how">{t("Как начать", "How to start")}</a></li>
              <li><a href="/#features">{t("Возможности", "Features")}</a></li>
              <li><a href="/#pricing">{t("Тарифы", "Pricing")}</a></li>
              <li><a href="/#faq">{t("Вопросы и ответы", "FAQ")}</a></li>
            </ul>
          </div>
          <div>
            <h2>{t("Поддержка", "Support")}</h2>
            <ul>
              <li><a href={BOT_URL} target="_blank" rel="noopener noreferrer">@{BOT_USERNAME}</a></li>
              <li><a href={APP_URL} target="_blank" rel="noopener noreferrer">{t("Mini App (анкета)", "Mini App (profile)")}</a></li>
              <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
            </ul>
          </div>
          <div>
            <h2>{t("Документы", "Documents")}</h2>
            <ul>
              {docs.map((d) => (
                <li key={d.href}><a href={d.href}>{d.label}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="s-footer__legal">
          <span>
            © {new Date().getFullYear()} ModelPro Agency · {t(OWNER_SHORT_RU, OWNER_SHORT_EN)} · {t("ИНН", "INN")} {INN} · {t("ОГРНИП", "OGRNIP")} {OGRNIP}
          </span>
          <span>{t("Сервис не является работодателем или кадровым агентством", "The service is not an employer or a recruitment agency")} · 16+</span>
        </div>
      </div>
    </footer>
  );
}

/** Подсказка при переходе в Telegram: в РФ t.me может не открываться без VPN. */
function TelegramHint() {
  const { t } = useLang();
  const [show, setShow] = useState(false);
  useEffect(() => {
    let timer: number | undefined;
    const handler = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (a?.href?.includes("t.me/")) {
        setShow(true);
        window.clearTimeout(timer);
        timer = window.setTimeout(() => setShow(false), 6000);
      }
    };
    document.addEventListener("click", handler);
    return () => {
      document.removeEventListener("click", handler);
      window.clearTimeout(timer);
    };
  }, []);
  if (!show) return null;
  return (
    <div className="s-toast" role="status">
      <Info size={18} aria-hidden="true" />
      <span>
        {t(
          "Открываем Telegram. Если ничего не произошло — проверьте, что Telegram установлен, или включите VPN.",
          "Opening Telegram. If nothing happens, make sure Telegram is installed or turn on a VPN.",
        )}
      </span>
    </div>
  );
}

export function SiteShell({ children, stickyCta }: { children: ReactNode; stickyCta?: ReactNode }) {
  return (
    <div className="site">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      {stickyCta}
      <TelegramHint />
    </div>
  );
}
