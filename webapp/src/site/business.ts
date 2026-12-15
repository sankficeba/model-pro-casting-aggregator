// Единый источник реквизитов, ссылок и тарифов для публичного сайта
// (лендинг + юридические страницы). Меняйте данные только здесь.

export const BOT_USERNAME = "ModelProAgency_bot";
export const BOT_URL = `https://t.me/${BOT_USERNAME}`;
export const APP_URL = `https://t.me/${BOT_USERNAME}/app`;
export const SITE_URL = "https://modelpro.agency";

// Реквизиты исполнителя / оператора персональных данных.
export const OWNER_NAME_RU = "Киселева Алена Валерьевна";
export const OWNER_NAME_EN = "Alena Valeryevna Kiseleva";
export const OWNER_RU = `Индивидуальный предприниматель ${OWNER_NAME_RU}`;
export const OWNER_EN = `Individual Entrepreneur ${OWNER_NAME_EN}`;
export const OWNER_SHORT_RU = `ИП ${OWNER_NAME_RU}`;
export const OWNER_SHORT_EN = `IE ${OWNER_NAME_EN}`;
export const INN = "502005699502";
export const OGRNIP = "326508100133584";

// Контактный email для юридических обращений и вопросов по оплате.
export const EMAIL = "info@modelpro.agency";

// Пробный период — settings.subscription_trial_days (config.py, по умолчанию 7).
export const TRIAL_DAYS = 7;

// Обычные цены тарифов — зеркало _PLANS в api/plans.py (regular_price).
// Перед оплатой бот всегда показывает актуальную цену.
export const BASE_MONTHLY_PRICE = 499;
export const PLANS: { months: number; price: number }[] = [
  { months: 1, price: 499 },
  { months: 3, price: 1350 },
  { months: 6, price: 2550 },
  { months: 12, price: 4500 },
];
