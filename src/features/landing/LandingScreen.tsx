import { motion } from "framer-motion";
import { CalendarDays, LogIn, Syringe, TrendingUp } from "lucide-react";

type LandingScreenProps = {
  onLogin: () => void;
  onLearnMore: () => void;
};

const FEATURES = [
  {
    icon: CalendarDays,
    title: "Layered calendar",
    text: "Every cycle on one grid, color-coded with adjustable emphasis.",
  },
  {
    icon: Syringe,
    title: "Precision dosing",
    text: "mg per shot and weekly averages computed from your protocol.",
  },
  {
    icon: TrendingUp,
    title: "Adherence tracking",
    text: "Logged vs scheduled at a glance, with trends over time.",
  },
];

export function LandingScreen({ onLogin, onLearnMore }: LandingScreenProps) {
  return (
    <div className="flex-1 relative overflow-hidden">
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-center min-h-full p-6 lg:p-12 gap-12 max-w-6xl mx-auto">
        {/* Hero text */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex-1 max-w-2xl text-center lg:text-left"
        >
          <h1 className="font-display uppercase tracking-[0.06em] text-6xl lg:text-8xl font-bold text-white mb-4 leading-none">
            Deep<span className="text-primary">Shot</span>
          </h1>
          <p className="text-xl lg:text-2xl text-white/80 font-display uppercase tracking-[0.18em] mb-6">
            Cycle Intelligence
          </p>

          <p className="text-lg text-white/60 mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed">
            Track TRT injections with a layered cycle calendar, precise dose
            math, and a schedule that never loses its place.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={onLogin}
              className="px-8 h-14 bg-primary hover:bg-primary/90 rounded-xl font-semibold text-primary-foreground text-lg shadow-[var(--glow-primary)] transition-colors"
            >
              <span className="flex items-center justify-center gap-3">
                <LogIn className="size-5" />
                Get Started
              </span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={onLearnMore}
              className="px-8 h-14 rounded-xl font-semibold text-white border border-white/15 hover:bg-white/5 transition-colors text-lg"
            >
              Learn More
            </motion.button>
          </div>

          <p className="mt-6 text-xs text-white/40">
            Free · Private to your Google account · Works offline
          </p>
        </motion.div>

        {/* Feature cards */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5, ease: "easeOut" }}
          className="flex-1 max-w-md w-full space-y-4"
        >
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card-soft p-5 flex items-start gap-4">
              <div className="size-11 shrink-0 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center">
                <Icon className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-white font-semibold font-display uppercase tracking-[0.08em]">
                  {title}
                </p>
                <p className="text-sm text-white/60 mt-1 leading-relaxed">
                  {text}
                </p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
