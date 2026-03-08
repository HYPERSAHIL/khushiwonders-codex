import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Petal {
  id: number;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  color: string;
  dx: number;
  dy: number;
}

const PETAL_COLORS = [
  "hsl(var(--terracotta))",
  "hsl(var(--accent))",
  "hsl(var(--sage))",
  "hsl(var(--primary))",
  "hsl(var(--cream))",
];

const PetalExplosion = ({
  active,
  originX,
  originY,
}: {
  active: boolean;
  originX: number;
  originY: number;
}) => {
  const [petals, setPetals] = useState<Petal[]>([]);
  const idRef = useRef(0);

  const spawnPetals = useCallback(
    (cx: number, cy: number) => {
      const newPetals: Petal[] = Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        const dist = 120 + Math.random() * 180;
        return {
          id: ++idRef.current,
          x: cx,
          y: cy,
          rotation: Math.random() * 360,
          scale: 0.5 + Math.random() * 0.8,
          color: PETAL_COLORS[i % PETAL_COLORS.length],
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 60, // bias upward
        };
      });

      setPetals((prev) => [...prev, ...newPetals]);
      setTimeout(() => {
        setPetals((prev) => prev.filter((p) => !newPetals.find((np) => np.id === p.id)));
      }, 1500);
    },
    []
  );

  // Trigger when active becomes true
  const prevActive = useRef(false);
  if (active && !prevActive.current) {
    spawnPetals(originX, originY);
  }
  prevActive.current = active;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9997] overflow-hidden">
      <AnimatePresence>
        {petals.map((petal) => (
          <motion.div
            key={petal.id}
            className="absolute will-change-transform"
            style={{ left: petal.x, top: petal.y }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
            animate={{
              x: petal.dx,
              y: petal.dy + 40, // gravity
              scale: [0, petal.scale, petal.scale * 0.5],
              opacity: [1, 1, 0],
              rotate: petal.rotation + 180,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          >
            {/* Petal shape */}
            <svg width="16" height="16" viewBox="0 0 16 16">
              <ellipse
                cx="8"
                cy="6"
                rx="4"
                ry="6"
                fill={petal.color}
                opacity="0.8"
              />
              <ellipse
                cx="8"
                cy="6"
                rx="2.5"
                ry="4"
                fill={petal.color}
                opacity="0.5"
              />
            </svg>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default PetalExplosion;
