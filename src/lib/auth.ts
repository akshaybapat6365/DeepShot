import {
  browserLocalPersistence,
  browserSessionPersistence,
  GoogleAuthProvider,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from "firebase/auth";

import { auth } from "@/lib/firebase";

export async function login() {
  const provider = new GoogleAuthProvider();
  await ensurePersistence();

  // Installed-PWA windows handle popups poorly; go straight to redirect.
  // With authDomain on the app's own origin the redirect flow is same-origin
  // end-to-end, so browser storage partitioning can no longer drop it.
  if (isStandaloneDisplayMode()) {
    await signInWithRedirect(auth, provider);
    return;
  }

  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    const code = getAuthErrorCode(error);
    if (code && shouldFallBackToRedirect(code)) {
      await signInWithRedirect(auth, provider);
      return;
    }
    throw error;
  }
}

export async function logout() {
  await signOut(auth);
}

const isStandaloneDisplayMode = () => {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(display-mode: standalone)").matches ?? false;
};

const ensurePersistence = async () => {
  try {
    await setPersistence(auth, browserLocalPersistence);
  } catch {
    await setPersistence(auth, browserSessionPersistence);
  }
};

// Only fall back to a full-page redirect when the popup genuinely cannot
// work. A user closing the popup on purpose must not trigger a surprise
// navigation.
const shouldFallBackToRedirect = (code: string) =>
  code === "auth/popup-blocked" ||
  code === "auth/operation-not-supported-in-this-environment";

export const getAuthErrorCode = (error: unknown) => {
  if (!error || typeof error !== "object") return null;
  if ("code" in error && typeof error.code === "string") return error.code;
  return null;
};

export const formatAuthError = (error: unknown) => {
  const code = getAuthErrorCode(error) ?? "";
  if (code === "auth/unauthorized-domain") {
    return "Sign-in isn't authorized for this domain. Open https://deepshot.web.app (or add this domain in Firebase Auth settings).";
  }
  if (code === "auth/popup-blocked") {
    return "Popup blocked. Retrying with redirect.";
  }
  if (code) {
    return `Sign in failed (${code}).`;
  }
  return "Sign in failed. Please try again.";
};
