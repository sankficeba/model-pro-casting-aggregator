// Точка входа. Telegram Web App SDK нужен только Mini App (/app): на обычном
// сайте его не грузим вовсе. Для /app подгружаем свой экземпляр SDK
// (/js/telegram-web-app.js, без обращений к доменам Telegram) ДО импорта
// приложения: модуль telegram.ts читает window.Telegram при загрузке.
// Если SDK не загрузился за 4 с — всё равно стартуем (telegram.ts умеет
// работать без него), чтобы не было вечной загрузки.

const path = window.location.pathname;
const isMiniApp = path === "/app" || path.startsWith("/app/");

function loadTelegramSdk(timeoutMs = 4000): Promise<void> {
  if (window.Telegram?.WebApp) return Promise.resolve();
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "/js/telegram-web-app.js";
    const done = () => { window.clearTimeout(timer); resolve(); };
    const timer = window.setTimeout(done, timeoutMs);
    s.onload = done;
    s.onerror = done;
    document.head.appendChild(s);
  });
}

(isMiniApp ? loadTelegramSdk() : Promise.resolve())
  .then(() => import("./boot"))
  .catch((e) => {
    console.error(e);
    const root = document.getElementById("root");
    if (root && !root.childElementCount) {
      root.innerHTML = '<p style="padding:24px;font:16px system-ui">Не удалось загрузить страницу. Обновите её, пожалуйста.</p>';
    }
  });

export {};
