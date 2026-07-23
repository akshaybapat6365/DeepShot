import { motion } from "framer-motion";
import { LogIn } from "lucide-react";

type LandingScreenProps = {
  onLogin: () => void;
  onLearnMore: () => void;
};

export function LandingScreen({ onLogin, onLearnMore }: LandingScreenProps) {
  return (
    <div className="flex-1 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/4 w-[800px] h-[800px] rounded-full bg-gradient-to-br from-[#FF9500]/20 to-[#FF6D00]/10 blur-3xl animate-pulse" />
        <div
          className="absolute -bottom-1/2 -right-1/4 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-[#8B5CF6]/15 to-[#7C3AED]/10 blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center min-h-full p-6 lg:p-12 gap-12">
        {/* Left side - Hero text */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex-1 max-w-2xl text-center lg:text-left"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-[#FF9500] animate-pulse" />
            <span className="text-sm text-white/70">
              Now with enhanced tracking
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight"
          >
            <span className="bg-gradient-to-r from-[#FFB84D] via-[#FF9500] to-[#FF6D00] bg-clip-text text-transparent">
              DeepShot
            </span>
            <br />
            <span className="text-3xl lg:text-5xl font-light text-white/80">
              Cycle Intelligence
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-lg lg:text-xl text-white/60 mb-8 max-w-xl leading-relaxed"
          >
            Precision dosing, layered schedules, and intelligent tracking. Take
            complete control of your protocol with stunning clarity.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onLogin}
              className="group relative px-8 py-4 bg-gradient-to-r from-[#FF9500] to-[#FF6D00] rounded-xl font-semibold text-black text-lg overflow-hidden shadow-[0_0_40px_rgba(45,212,191,0.4)]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#FFB84D] to-[#FF9500] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="relative flex items-center justify-center gap-3">
                <LogIn className="size-5" />
                Get Started
              </span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onLearnMore}
              className="px-8 py-4 rounded-xl font-semibold text-white border border-white/20 hover:bg-white/5 transition-colors text-lg"
            >
              Learn More
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Right side - Visual showcase */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
          className="flex-1 max-w-lg w-full"
        >
          <div className="relative">
            {/* Main card */}
            <div className="relative rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 p-8 backdrop-blur-xl shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
                    <img src="/deepshot-icon.svg" alt="" className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-lg">
                      Active Cycle
                    </h3>
                    <p className="text-white/50 text-sm">Testosterone E3D</p>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-medium">
                  Active
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="rounded-2xl bg-black/40 border border-white/5 p-4">
                  <p className="text-white/40 text-xs uppercase tracking-wider mb-1">
                    Next Shot
                  </p>
                  <p className="text-white text-2xl font-bold">2 days</p>
                  <p className="text-amber-400 text-sm">250 mg</p>
                </div>
                <div className="rounded-2xl bg-black/40 border border-white/5 p-4">
                  <p className="text-white/40 text-xs uppercase tracking-wider mb-1">
                    Adherence
                  </p>
                  <p className="text-white text-2xl font-bold">94%</p>
                  <p className="text-emerald-400 text-sm">On track</p>
                </div>
              </div>

              {/* Calendar preview */}
              <div className="rounded-2xl bg-black/40 border border-white/5 p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-white/60 text-sm font-medium">
                    January 2026
                  </p>
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
                    <div
                      key={i}
                      className="text-center text-white/30 text-xs py-1"
                    >
                      {day}
                    </div>
                  ))}
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((date) => (
                    <div
                      key={date}
                      className={`text-center text-xs py-1.5 rounded-lg ${
                        [5, 8, 11, 14, 17, 20, 23, 26, 29].includes(date)
                          ? "bg-amber-500/30 text-amber-200"
                          : date === 30
                            ? "bg-emerald-500/30 text-emerald-200"
                            : "text-white/50"
                      }`}
                    >
                      {date}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating elements */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute -top-6 -right-6 w-24 h-24 rounded-2xl bg-gradient-to-br from-violet-500/30 to-purple-600/20 border border-white/10 backdrop-blur-xl flex items-center justify-center"
            >
              <div className="text-center">
                <p className="text-white text-xl font-bold">12</p>
                <p className="text-white/50 text-xs">Protocols</p>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5,
              }}
              className="absolute -bottom-4 -left-4 w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/30 to-teal-600/20 border border-white/10 backdrop-blur-xl flex items-center justify-center"
            >
              <div className="text-center">
                <p className="text-white text-lg font-bold">48</p>
                <p className="text-white/50 text-[10px]">Logged</p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
