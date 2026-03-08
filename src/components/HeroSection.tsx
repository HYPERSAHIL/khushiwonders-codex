import { useEffect, useState, useRef, useCallback } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Instagram } from "lucide-react";
import profileImg from "@/assets/profile.jpg";
import { useGyroscope } from "@/hooks/use-gyroscope";
import PetalExplosion from "./PetalExplosion";

const textReveal = {
  hidden: { opacity: 0, y: 40, filter: "blur(8px)" },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, delay: i * 0.15, ease: "easeOut" as const },
  }),
};

const HeroSection = () => {
  const containerRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  // Unified input — mouse on desktop, gyroscope on mobile
  const inputX = useMotionValue(0.5);
  const inputY = useMotionValue(0.5);

  // Hook up gyroscope (no-ops on desktop)
  useGyroscope(inputX, inputY);

  // Smooth springs for parallax
  const smoothX = useSpring(inputX, { stiffness: 50, damping: 30 });
  const smoothY = useSpring(inputY, { stiffness: 50, damping: 30 });

  // Parallax layers
  const bgX = useTransform(smoothX, [0, 1], [20, -20]);
  const bgY = useTransform(smoothY, [0, 1], [20, -20]);
  const midX = useTransform(smoothX, [0, 1], [30, -30]);
  const midY = useTransform(smoothY, [0, 1], [30, -30]);
  const fgX = useTransform(smoothX, [0, 1], [-15, 15]);
  const fgY = useTransform(smoothY, [0, 1], [-15, 15]);
  const rotateX = useTransform(smoothY, [0, 1], [3, -3]);
  const rotateY = useTransform(smoothX, [0, 1], [-3, 3]);

  // Desktop mouse tracking
  useEffect(() => {
    if ("ontouchstart" in window) return; // skip on mobile
    const handleMouse = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      inputX.set((e.clientX - rect.left) / rect.width);
      inputY.set((e.clientY - rect.top) / rect.height);
    };
    const el = containerRef.current;
    el?.addEventListener("mousemove", handleMouse, { passive: true });
    return () => el?.removeEventListener("mousemove", handleMouse);
  }, [inputX, inputY]);

  // Long press state for petal explosion
  const [petalActive, setPetalActive] = useState(false);
  const [petalOrigin, setPetalOrigin] = useState({ x: 0, y: 0 });
  const longPressTimer = useRef<ReturnType<typeof setTimeout>>();

  const handlePressStart = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    const rect = imgRef.current?.getBoundingClientRect();
    if (rect) {
      setPetalOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    }
    longPressTimer.current = setTimeout(() => {
      setPetalActive(true);
      // Vibrate if supported
      if (navigator.vibrate) navigator.vibrate(50);
      setTimeout(() => setPetalActive(false), 100);
    }, 500);
  }, []);

  const handlePressEnd = useCallback(() => {
    clearTimeout(longPressTimer.current);
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen hero-gradient flex items-center justify-center overflow-hidden"
      style={{ perspective: "1000px" }}
    >
      {/* Petal explosion overlay */}
      <PetalExplosion active={petalActive} originX={petalOrigin.x} originY={petalOrigin.y} />

      {/* Parallax background — blobs */}
      <motion.div className="absolute inset-0 will-change-transform" style={{ x: bgX, y: bgY }}>
        <motion.div
          animate={{ x: [0, 30, -20, 0], y: [0, -20, 10, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-10 w-72 h-72 bg-sage/30 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ x: [0, -25, 15, 0], y: [0, 15, -25, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-20 right-10 w-96 h-96 bg-terracotta/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ x: [0, 20, -10, 0], y: [0, -30, 20, 0], scale: [1, 1.2, 0.9, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/3 right-1/4 w-32 h-32 bg-accent/20 rounded-full blur-2xl"
        />
      </motion.div>

      {/* Parallax mid — particles */}
      <motion.div className="absolute inset-0 will-change-transform" style={{ x: midX, y: midY }}>
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full will-change-transform"
            style={{
              width: 2 + (i % 3) * 2,
              height: 2 + (i % 3) * 2,
              top: `${15 + i * 17}%`,
              left: `${8 + i * 18}%`,
              background: `hsl(var(--${["terracotta", "accent", "sage", "primary"][i % 4]}) / 0.3)`,
            }}
            animate={{ y: [0, -25 - i * 4, 0], opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
          />
        ))}
      </motion.div>

      {/* Foreground content with tilt */}
      <motion.div
        className="container mx-auto px-6 pt-20 pb-32 relative z-10 will-change-transform"
        style={{ x: fgX, y: fgY, rotateX, rotateY }}
      >
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          {/* Profile Image — long press for petal explosion */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="mb-10"
            onTouchStart={handlePressStart}
            onTouchEnd={handlePressEnd}
            onMouseDown={handlePressStart}
            onMouseUp={handlePressEnd}
            onMouseLeave={handlePressEnd}
          >
            <div className="relative group select-none">
              {/* Rotating glow ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute -inset-4 rounded-full"
                style={{
                  background: "conic-gradient(from 0deg, hsl(var(--terracotta) / 0.4), hsl(var(--accent) / 0.4), hsl(var(--sage) / 0.4), hsl(var(--terracotta) / 0.4))",
                }}
              />
              <motion.div
                animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -inset-6 bg-gradient-to-br from-terracotta/30 via-accent/30 to-sage/30 rounded-full blur-2xl"
              />
              <div className="absolute -inset-1 bg-gradient-to-br from-terracotta to-accent rounded-full opacity-60" />
              <motion.img
                ref={imgRef}
                src={profileImg}
                alt="Khushi Shukla"
                decoding="async"
                fetchPriority="high"
                className="relative w-44 h-44 md:w-52 md:h-52 rounded-full object-cover border-4 border-cream shadow-2xl select-none"
                style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
                onContextMenu={(e) => e.preventDefault()}
                draggable={false}
                whileHover={{ scale: 1.08, rotate: 3 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300 }}
              />
              {/* Long press hint on mobile */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2, duration: 0.5 }}
                className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-body text-muted-foreground/50 whitespace-nowrap md:hidden"
              >
                Hold for surprise ✨
              </motion.p>
            </div>
          </motion.div>

          {/* Welcome text */}
          <motion.p
            custom={0}
            variants={textReveal}
            initial="hidden"
            animate="visible"
            className="text-xs md:text-sm tracking-[0.4em] uppercase text-primary/80 mb-6 font-body font-medium"
          >
            ✦ Welcome to my world ✦
          </motion.p>

          {/* Name */}
          <motion.h1
            custom={1}
            variants={textReveal}
            initial="hidden"
            animate="visible"
            className="text-4xl md:text-6xl lg:text-7xl font-heading font-semibold mb-6 leading-tight"
          >
            Hi, I'm{" "}
            <motion.span
              className="text-gradient block md:inline"
              animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              style={{ backgroundSize: "200% 200%" }}
            >
              Khushi Shukla
            </motion.span>
          </motion.h1>

          {/* Tagline */}
          <motion.p
            custom={2}
            variants={textReveal}
            initial="hidden"
            animate="visible"
            className="text-base md:text-lg text-muted-foreground max-w-xl mb-12 font-body leading-relaxed"
          >
            Nature enthusiast & photographer capturing life's beautiful moments through my lens.
            Based in the spiritual city of <span className="text-primary font-medium">Varanasi</span>.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            custom={3}
            variants={textReveal}
            initial="hidden"
            animate="visible"
            className="flex flex-col sm:flex-row gap-4"
          >
            <motion.a
              href="#gallery"
              whileHover={{ y: -4, boxShadow: "0 25px 50px rgba(205, 133, 63, 0.35)" }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 bg-primary text-primary-foreground rounded-full font-body font-medium hover:bg-primary/90 transition-colors duration-300 shadow-lg"
            >
              View My Gallery
            </motion.a>
            <motion.a
              href="https://www.instagram.com/khushiwonders/"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -4, backgroundColor: "hsl(var(--primary) / 0.1)" }}
              whileTap={{ scale: 0.95 }}
              className="group px-8 py-4 glass-card rounded-full font-body font-medium text-foreground transition-colors duration-300 flex items-center justify-center gap-2"
            >
              <motion.span
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              >
                <Instagram className="w-5 h-5 text-primary" />
              </motion.span>
              Follow on Instagram
            </motion.a>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
      >
        <a href="#about" className="flex flex-col items-center text-muted-foreground/70 hover:text-primary transition-colors group">
          <motion.span
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-xs font-body mb-2 tracking-wider uppercase"
          >
            Scroll
          </motion.span>
          <div className="w-6 h-10 border-2 border-current rounded-full flex items-start justify-center p-1">
            <motion.div
              className="w-1.5 h-1.5 bg-current rounded-full"
              animate={{ y: [0, 16, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </a>
      </motion.div>
    </section>
  );
};

export default HeroSection;
