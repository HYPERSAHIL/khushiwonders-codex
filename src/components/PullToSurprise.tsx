import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

const CONFETTI_COLORS = [
  "hsl(var(--terracotta))",
  "hsl(var(--accent))",
  "hsl(var(--sage))",
  "hsl(var(--primary))",
  "hsl(var(--cream))",
];

interface ConfettiPiece {
  id: number;
  x: number;
  dx: number;
  dy: number;
  rotation: number;
  color: string;
  size: number;
  shape: "rect" | "circle";
}

const PullToSurprise = () => {
  const [pullY, setPullY] = useState(0);
  const [triggered, setTriggered] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const startY = useRef(0);
  const idRef = useRef(0);
  const cooldownRef = useRef(false);

  const spawnConfetti = useCallback(() => {
    const pieces: ConfettiPiece[] = Array.from({ length: 35 }, (_, i) => ({
      id: ++idRef.current,
      x: Math.random() * window.innerWidth,
      dx: (Math.random() - 0.5) * 200,
      dy: 300 + Math.random() * 400,
      rotation: Math.random() * 720,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: 6 + Math.random() * 8,
      shape: Math.random() > 0.5 ? "rect" : "circle",
    }));

    setConfetti(pieces);
    setTimeout(() => setConfetti([]), 2500);
  }, []);

  useEffect(() => {
    // Only on touch devices
    if (!("ontouchstart" in window)) return;

    const handleStart = (e: TouchEvent) => {
      if (window.scrollY <= 5) {
        startY.current = e.touches[0].clientY;
      } else {
        startY.current = 0;
      }
    };

    const handleMove = (e: TouchEvent) => {
      if (startY.current === 0) return;
      const diff = e.touches[0].clientY - startY.current;
      if (diff > 0 && window.scrollY <= 0) {
        e.preventDefault(); // prevent pull-to-refresh
        setPullY(Math.min(diff * 0.5, 120));
      }
    };

    const handleEnd = () => {
      if (pullY > 80 && !cooldownRef.current) {
        setTriggered(true);
        cooldownRef.current = true;
        spawnConfetti();
        setTimeout(() => {
          setTriggered(false);
          cooldownRef.current = false;
        }, 3000);
      }
      setPullY(0);
      startY.current = 0;
    };

    window.addEventListener("touchstart", handleStart, { passive: true });
    window.addEventListener("touchmove", handleMove, { passive: false });
    window.addEventListener("touchend", handleEnd, { passive: true });

    return () => {
      window.removeEventListener("touchstart", handleStart);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("touchend", handleEnd);
    };
  }, [pullY, spawnConfetti]);

  return (
    <>
      {/* Pull indicator */}
      <AnimatePresence>
        {pullY > 10 && (
          <motion.div
            className="fixed top-0 left-0 right-0 z-[9996] flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, height: pullY }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.15 }}
          >
            <motion.div
              animate={{ rotate: pullY > 80 ? 180 : 0, scale: pullY > 80 ? 1.3 : 1 }}
              className="text-2xl"
            >
              {pullY > 80 ? "🎉" : "⬇️"}
            </motion.div>
            {pullY > 40 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                className="absolute bottom-2 text-xs font-body text-primary/60"
              >
                {pullY > 80 ? "Release for surprise!" : "Keep pulling..."}
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Surprise text */}
      <AnimatePresence>
        {triggered && (
          <motion.div
            className="fixed top-8 left-0 right-0 z-[9998] flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0, y: -20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <div className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-body font-medium text-sm shadow-xl">
              ✨ You found the secret! ✨
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confetti */}
      <div className="fixed inset-0 pointer-events-none z-[9997] overflow-hidden">
        <AnimatePresence>
          {confetti.map((piece) => (
            <motion.div
              key={piece.id}
              className="absolute will-change-transform"
              style={{ left: piece.x, top: -20 }}
              initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
              animate={{
                x: piece.dx,
                y: piece.dy,
                opacity: [1, 1, 0],
                rotate: piece.rotation,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              {piece.shape === "rect" ? (
                <div
                  style={{
                    width: piece.size,
                    height: piece.size * 0.6,
                    background: piece.color,
                    borderRadius: 1,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: piece.size,
                    height: piece.size,
                    background: piece.color,
                    borderRadius: "50%",
                  }}
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
};

export default PullToSurprise;
