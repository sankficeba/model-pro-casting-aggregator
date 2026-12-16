import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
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

/** Главная кнопка сайта. Ведёт в бота: там пробный период и меню. */
export function BotButton({
  label,
  variant = "solid",
  size,
  block,
  onClick,
}: {
  label?: string;
  variant?: "solid" | "light";
  size?: "sm";
  block?: boolean;
  onClick?: () => void;
}) {
  const { t } = useLang();
  const cls = [
    "s-btn",
    variant === "light" ? "s-btn--light" : "s-btn--solid",
    size === "sm" && "s-btn--sm",
    block && "s-btn--block",
  ].filter(Boolean).join(" ");
  return (
    <a href={BOT_URL} target="_blank" rel="noopener noreferrer" className={cls} onClick={onClick}>
      <TgIcon size={size === "sm" ? 16 : 18} />
      {label ?? t("Открыть бота", "Open the bot")}
    </a>
  );
}

export function Logo({ light }: { light?: boolean }) {
  const { t } = useLang();
  return (
    <a href="/" className={`s-logo${light ? " s-logo--light" : ""}`} aria-label={t("ModelPro Agency, на главную", "ModelPro Agency, home")}>
      <span className="s-logo__mark">ModelPro</span>
      <span className="s-logo__sub">Agency</span>
    </a>
  );
}

function useNav() {
  const { t } = useLang();
  return [
    { href: "/#castings", label: t("Кастинги", "Castings") },
    { href: "/#how", label: t("Как это работает", "How it works") },
    { href: "/#pricing", label: t("Тарифы", "Pricing") },
    { href: "/#faq", label: t("Вопросы", "FAQ") },
    { href: "/contacts", label: t("Контакты", "Contacts") },
  ];
}

function SiteHeader() {
  const { t, lang, setLang } = useLang();
  const nav = useNav();
  const [open, setOpen] = useState(false);
  const path = window.location.pathname;

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onResize = () => { if (window.innerWidth >= 1024) setOpen(false); };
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
        <div className="s-wrap s-header__row">
          <Logo />
          <nav className="s-nav" aria-label={t("Разделы сайта", "Site sections")}>
            {nav.map((n) => (
              <a key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined}>{n.label}</a>
            ))}
          </nav>
          <div className="s-header__end">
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
          <div className="s-wrap">
            <nav aria-label={t("Меню", "Menu")}>
              <ol className="s-mnav__list">
                {nav.map((n, i) => (
                  <li key={n.href}>
                    <a href={n.href} onClick={() => setOpen(false)}>
                      <span className="s-mnav__n">{String(i + 1).padStart(2, "0")}</span>
                      {n.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <ul className="s-mnav__docs">
              <li><a href="/offer" onClick={() => setOpen(false)}>{t("Публичная оферта", "Public offer")}</a></li>
              <li><a href="/privacy" onClick={() => setOpen(false)}>{t("Политика конфиденциальности", "Privacy policy")}</a></li>
            </ul>
            <BotButton block onClick={() => setOpen(false)} label={t("Открыть бота в Telegram", "Open the bot in Telegram")} />
          </div>
        </div>
      )}
    </>
  );
}

function SiteFooter() {
  const { t } = useLang();
  const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
  return (
    <footer className="s-footer">
      <div className="s-wrap">
        <div className="s-footer__top">
          <div className="s-footer__brand">
            <Logo light />
            <p>
              {t(
                "Кастинги, съёмки и подработки из Telegram-каналов. Бот присылает объявления, которые подходят под вашу анкету.",
                "Castings, shoots and side gigs from Telegram channels. The bot sends you the posts that fit your profile.",
              )}
            </p>
            <BotButton variant="light" label={t("Открыть бота", "Open the bot")} />
          </div>
          <nav className="s-footer__cols" aria-label={t("Ссылки", "Links")}>
            <div>
              <h2>{t("Сервис", "Service")}</h2>
              <ul>
                <li><a href="/#castings">{t("Свежие кастинги", "Latest castings")}</a></li>
                <li><a href="/#how">{t("Как это работает", "How it works")}</a></li>
                <li><a href="/#pricing">{t("Тарифы", "Pricing")}</a></li>
                <li><a href="/#faq">{t("Вопросы и ответы", "FAQ")}</a></li>
              </ul>
            </div>
            <div>
              <h2>Telegram</h2>
              <ul>
                <li><a href={BOT_URL} {...ext}>{t("Бот", "Bot")} @{BOT_USERNAME} <ArrowUpRight size={14} aria-hidden="true" /></a></li>
                <li><a href={APP_URL} {...ext}>{t("Анкета (Mini App)", "Profile (Mini App)")} <ArrowUpRight size={14} aria-hidden="true" /></a></li>
              </ul>
            </div>
            <div>
              <h2>{t("Поддержка", "Support")}</h2>
              <ul>
                <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
                <li><a href="/contacts">{t("Как с нами связаться", "How to reach us")}</a></li>
              </ul>
            </div>
            <div>
              <h2>{t("Документы", "Legal")}</h2>
              <ul>
                <li><a href="/offer">{t("Публичная оферта", "Public offer")}</a></li>
                <li><a href="/privacy">{t("Политика конфиденциальности", "Privacy policy")}</a></li>
                <li><a href="/contacts">{t("Реквизиты", "Business details")}</a></li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="s-footer__legal">
          <p>© {new Date().getFullYear()} ModelPro Agency · {t(OWNER_SHORT_RU, OWNER_SHORT_EN)} · {t("ИНН", "INN")} {INN} · {t("ОГРНИП", "OGRNIP")} {OGRNIP}</p>
          <p>{t("Сервис собирает объявления и не является работодателем или кадровым агентством.", "We collect job posts. We are not an employer or a recruitment agency.")} 16+</p>
        </div>
      </div>
    </footer>
  );
}

/** В РФ t.me иногда не открывается без VPN: подсказываем после клика. */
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
      {t(
        "Открываем Telegram. Если ничего не произошло, проверьте, что приложение установлено, или включите VPN.",
        "Opening Telegram. If nothing happens, check that the app is installed or try a VPN.",
      )}
    </div>
  );
}

export function SiteShell({ children, stickyCta }: { children: ReactNode; stickyCta?: ReactNode }) {
  const { t } = useLang();
  return (
    <div className="site">
      <a className="s-skip" href="#main">{t("Перейти к содержанию", "Skip to content")}</a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      {stickyCta}
      <TelegramHint />
    </div>
  );
}
