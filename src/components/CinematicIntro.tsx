import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const CinematicIntro = ({ onComplete }: { onComplete: () => void }) => {
  const [phase, setPhase] = useState<"burst" | "name" | "tagline" | "exit">("burst");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("name"), 400);
    const t2 = setTimeout(() => setPhase("tagline"), 1100);
    const t3 = setTimeout(() => setPhase("exit"), 2600);
    const t4 = setTimeout(onComplete, 3200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onComplete]);

  const particles = Array.from({ length: 20 }, (_, i) => {
    const angle = (i / 20) * Math.PI * 2;
    const radius = 150 + Math.random() * 200;
    return {
      id: i,
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      size: 2 + Math.random() * 3,
      delay: Math.random() * 0.2,
    };
  });

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
        style={{ background: "hsl(var(--bark))" }}
        initial={{ opacity: 1 }}
        animate={phase === "exit" ? { opacity: 0 } : { opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        {/* Radial glow */}
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(circle at 50% 50%, hsl(var(--terracotta) / 0.15) 0%, transparent 70%)",
          }}
        />

        {/* Particle burst */}
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full will-change-transform"
            style={{
              width: p.size,
              height: p.size,
              background: `hsl(var(--${["terracotta", "accent", "sage", "cream"][p.id % 4]}) / 0.8)`,
            }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
            animate={{ x: p.x, y: p.y, opacity: [0, 1, 0], scale: [0, 1.5, 0] }}
            transition={{ duration: 1, delay: p.delay, ease: "easeOut" }}
          />
        ))}

        {/* Expanding ring */}
        <motion.div
          className="absolute w-32 h-32 rounded-full"
          style={{ border: "1.5px solid hsl(var(--terracotta) / 0.3)" }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 3, 4.5], opacity: [0, 0.5, 0] }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        />

        {/* Text block */}
        <div className="relative z-10 text-center flex flex-col items-center gap-3">
          {/* Name */}
          <AnimatePresence>
            {(phase === "name" || phase === "tagline" || phase === "exit") && (
              <motion.h1
                className="text-5xl md:text-7xl lg:text-8xl font-heading font-semibold"
                style={{ color: "hsl(var(--cream))" }}
                initial={{ opacity: 0, y: 24, filter: "blur(16px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                Khushi<span style={{ color: "hsl(var(--terracotta))" }}>.</span>
              </motion.h1>
            )}
          </AnimatePresence>

          {/* Divider line */}
          <AnimatePresence>
            {(phase === "tagline" || phase === "exit") && (
              <motion.div
                className="h-px w-40"
                style={{ background: "hsl(var(--terracotta) / 0.5)" }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            )}
          </AnimatePresence>

          {/* Tagline */}
          <AnimatePresence>
            {(phase === "tagline" || phase === "exit") && (
              <motion.p
                className="text-sm md:text-base tracking-[0.35em] uppercase font-body font-light"
                style={{ color: "hsl(var(--cream) / 0.65)" }}
                initial={{ opacity: 0, y: 10, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                through my lens
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Horizontal sweep */}
        <motion.div
          className="absolute left-0 right-0 h-px top-1/2"
          style={{ background: "linear-gradient(90deg, transparent 0%, hsl(var(--terracotta) / 0.4) 50%, transparent 100%)" }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: [0, 1, 0] }}
          transition={{ duration: 1.4, delay: 0.2, ease: "easeInOut" }}
        />
      </motion.div>
    </AnimatePresence>
  );
};

export default CinematicIntro;
