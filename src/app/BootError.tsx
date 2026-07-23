/**
 * Rendered when the app cannot boot at all (missing/invalid Firebase build
 * config). Deliberately imports nothing from the Firebase module graph.
 */
export function BootError({ detail }: { detail: string }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-4">
        <img
          src="/deepshot-icon.svg"
          alt=""
          className="size-12 mx-auto opacity-80"
        />
        <h1 className="text-xl font-semibold text-white font-display uppercase tracking-[0.08em]">
          DeepShot can't start
        </h1>
        <p className="text-sm text-white/60 leading-relaxed">
          The Firebase configuration for this deployment is missing or invalid.
          If you host this build yourself, set the{" "}
          <code className="text-[#FDBA74]">VITE_FIREBASE_*</code> environment
          variables at build time (see <code>.env.example</code>).
        </p>
        <p className="text-xs text-white/40 break-words">{detail}</p>
        <a
          href="https://deepshot.web.app"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 font-semibold text-primary-foreground"
        >
          Open the official app
        </a>
      </div>
    </div>
  );
}
