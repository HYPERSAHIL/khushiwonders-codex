import { motion } from "framer-motion";
import { Instagram, ChevronDown } from "lucide-react";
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
      {/* Animated decorative blobs */}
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

      {/* Floating particles */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-primary/30 rounded-full"
          style={{ top: `${20 + i * 15}%`, left: `${10 + i * 18}%` }}
          animate={{
            y: [0, -40, 0],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{ duration: 3 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.5 }}
        />
      ))}

      <div className="container mx-auto px-6 pt-20 pb-32 relative z-10">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          {/* Profile Image with rotating border */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="mb-10"
          >
            <div className="relative group">
              {/* Rotating glow ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute -inset-4 rounded-full"
                style={{
                  background: "conic-gradient(from 0deg, hsl(var(--terracotta) / 0.4), hsl(var(--accent) / 0.4), hsl(var(--sage) / 0.4), hsl(var(--terracotta) / 0.4))",
                }}
              />
              <div className="absolute -inset-6 bg-gradient-to-br from-terracotta/30 via-accent/30 to-sage/30 rounded-full blur-2xl group-hover:blur-3xl transition-all duration-500" />
              <div className="absolute -inset-1 bg-gradient-to-br from-terracotta to-accent rounded-full opacity-60" />
              <motion.img
                src={profileImg}
                alt="Khushi Shukla"
                decoding="async"
                fetchPriority="high"
                className="relative w-44 h-44 md:w-52 md:h-52 rounded-full object-cover border-4 border-cream shadow-2xl"
                whileHover={{ scale: 1.05 }}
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

          {/* Name with character stagger effect */}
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
              whileHover={{ y: -3, boxShadow: "0 20px 40px rgba(205, 133, 63, 0.3)" }}
              whileTap={{ scale: 0.97 }}
              className="px-8 py-4 bg-primary text-primary-foreground rounded-full font-body font-medium hover:bg-primary/90 transition-colors duration-300 shadow-lg"
            >
              View My Gallery
            </motion.a>
            <motion.a
              href="https://www.instagram.com/khushiwonders/"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -3, backgroundColor: "hsl(var(--primary) / 0.1)" }}
              whileTap={{ scale: 0.97 }}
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
      </div>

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
