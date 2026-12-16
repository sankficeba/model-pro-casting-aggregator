import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { LandingPage } from "./LandingPage";
import { OfferPage, PrivacyPage, ContactsPage } from "./LegalPages";
import { LangProvider } from "./i18n";
import "./index.css";

const path = window.location.pathname;
const isMiniApp = path === "/app" || path.startsWith("/app/");
// Mini App — отдельный чанк: посетители сайта его не скачивают.
const App = lazy(() => import("./App"));

if (isMiniApp) {
  fetch("/api/health").catch(() => {});
}

function Root() {
  if (isMiniApp)       return <Suspense fallback={null}><App /></Suspense>;
  if (path === "/offer")    return <OfferPage />;
  if (path === "/privacy")  return <PrivacyPage />;
  if (path === "/contacts") return <ContactsPage />;
  return <LandingPage />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <LangProvider>
      <Root />
    </LangProvider>
  </React.StrictMode>
);
