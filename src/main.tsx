import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";

import "./index.css";

import { BootError } from "@/app/BootError";

const root = createRoot(document.getElementById("root")!);

const REQUIRED_ENV = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_APP_ID",
] as const;

async function boot() {
  const missing = REQUIRED_ENV.filter((key) => !import.meta.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }

  // Imported dynamically so a Firebase init throw (bad key, blocked storage)
  // lands in the catch below as a readable screen instead of a blank page.
  const [{ default: App }, { AppProviders }] = await Promise.all([
    import("@/app/App"),
    import("@/app/AppProviders"),
  ]);

  root.render(
    <StrictMode>
      <AppProviders>
        <App />
      </AppProviders>
    </StrictMode>,
  );
}

boot().catch((error: unknown) => {
  console.error("DeepShot failed to start:", error);
  root.render(
    <BootError detail={error instanceof Error ? error.message : String(error)} />,
  );
});
