import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const CinematicIntro = ({ onComplete }: { onComplete: () => void }) => {
  const [phase, setPhase] = useState<"particles" | "name" | "tagline" | "exit">("particles");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("name"), 600);
    const t2 = setTimeout(() => setPhase("tagline"), 1800);
    const t3 = setTimeout(() => setPhase("exit"), 3000);
    const t4 = setTimeout(onComplete, 3600);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onComplete]);

  // Generate particles in a burst pattern
  const particles = Array.from({ length: 40 }, (_, i) => {
    const angle = (i / 40) * Math.PI * 2;
    const radius = 200 + Math.random() * 300;
    return {
      id: i,
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      size: 2 + Math.random() * 4,
      delay: Math.random() * 0.3,
    };
  });

  return (
    <AnimatePresence>
      {phase !== "exit" ? null : null}
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
        style={{ background: "hsl(var(--bark))" }}
        initial={{ opacity: 1 }}
        animate={phase === "exit" ? { opacity: 0, scale: 1.1 } : { opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      >
        {/* Radial gradient backdrop */}
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          style={{
            background: "radial-gradient(circle at 50% 50%, hsl(var(--terracotta) / 0.15) 0%, transparent 70%)",
          }}
        />

        {/* Particle burst */}
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full"
            style={{
              width: p.size,
              height: p.size,
              background: `hsl(var(--${["terracotta", "accent", "sage", "cream"][p.id % 4]}) / 0.8)`,
            }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
            animate={{
              x: p.x,
              y: p.y,
              opacity: [0, 1, 0],
              scale: [0, 1.5, 0],
            }}
            transition={{
              duration: 1.5,
              delay: p.delay,
              ease: "easeOut",
            }}
          />
        ))}

        {/* Center glow ring */}
        <motion.div
          className="absolute w-40 h-40 rounded-full"
          style={{
            border: "2px solid hsl(var(--terracotta) / 0.3)",
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: [0, 3, 5],
            opacity: [0, 0.6, 0],
          }}
          transition={{ duration: 2, ease: "easeOut", delay: 0.2 }}
        />

        {/* Name reveal */}
        <div className="relative z-10 text-center">
          <AnimatePresence>
            {(phase === "name" || phase === "tagline") && (
              <motion.h1
                className="text-5xl md:text-7xl lg:text-8xl font-heading font-semibold"
                style={{ color: "hsl(var(--cream))" }}
                initial={{ opacity: 0, y: 30, filter: "blur(20px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                Khushi
                <span style={{ color: "hsl(var(--terracotta))" }}>.</span>
              </motion.h1>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {phase === "tagline" && (
              <motion.p
                className="mt-4 text-lg md:text-xl font-body tracking-[0.3em] uppercase"
                style={{ color: "hsl(var(--cream) / 0.6)" }}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                Through my lens
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Horizontal lines sweep */}
        <motion.div
          className="absolute left-0 right-0 h-px top-1/2"
          style={{ background: "linear-gradient(90deg, transparent 0%, hsl(var(--terracotta) / 0.4) 50%, transparent 100%)" }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: [0, 1, 0] }}
          transition={{ duration: 2, delay: 0.5, ease: "easeInOut" }}
        />
      </motion.div>
    </AnimatePresence>
  );
};

export default CinematicIntro;
