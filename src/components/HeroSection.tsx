import { motion } from "framer-motion";
import { Instagram } from "lucide-react";
import profileImg from "@/assets/profile.jpg";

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
  return (
    <section className="relative min-h-screen hero-gradient flex items-center justify-center overflow-hidden">
      {/* Static background blobs — pure CSS, no JS animation overhead */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-sage/30 rounded-full blur-3xl animate-[pulse_12s_ease-in-out_infinite]" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-terracotta/10 rounded-full blur-3xl animate-[pulse_15s_ease-in-out_infinite_2s]" />
        <div className="absolute top-1/3 right-1/4 w-32 h-32 bg-accent/20 rounded-full blur-2xl animate-[pulse_10s_ease-in-out_infinite_1s]" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 pt-20 pb-32 relative z-10">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          {/* Profile Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="mb-10"
          >
            <div className="relative group select-none">
              {/* Glow ring — CSS animation instead of framer-motion */}
              <div
                className="absolute -inset-4 rounded-full animate-[spin_20s_linear_infinite]"
                style={{
                  background: "conic-gradient(from 0deg, hsl(var(--terracotta) / 0.4), hsl(var(--accent) / 0.4), hsl(var(--sage) / 0.4), hsl(var(--terracotta) / 0.4))",
                }}
              />
              <div className="absolute -inset-6 bg-gradient-to-br from-terracotta/30 via-accent/30 to-sage/30 rounded-full blur-2xl animate-[pulse_3s_ease-in-out_infinite]" />
              <div className="absolute -inset-1 bg-gradient-to-br from-terracotta to-accent rounded-full opacity-60" />
              <motion.img
                src={profileImg}
                alt="Khushi Shukla"
                decoding="async"
                fetchPriority="high"
                className="relative w-44 h-44 md:w-52 md:h-52 rounded-full object-cover border-4 border-cream shadow-2xl select-none"
                style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" } as React.CSSProperties}
                onContextMenu={(e) => e.preventDefault()}
                draggable={false}
                whileHover={{ scale: 1.08, rotate: 3 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300 }}
              />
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
            <span className="text-gradient hero-gradient-text">Khushi Shukla</span>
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
              <Instagram className="w-5 h-5 text-primary" />
              Follow on Instagram
            </motion.a>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
      >
        <a href="#about" className="flex flex-col items-center text-muted-foreground/70 hover:text-primary transition-colors group">
          <span className="text-xs font-body mb-2 tracking-wider uppercase animate-[pulse_2s_ease-in-out_infinite]">
            Scroll
          </span>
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
