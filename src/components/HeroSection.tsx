import { motion } from "framer-motion";
import { Instagram, ChevronDown } from "lucide-react";
import profileImg from "@/assets/profile.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen hero-gradient flex items-center justify-center overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-sage/30 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-terracotta/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute top-1/3 right-1/4 w-32 h-32 bg-accent/20 rounded-full blur-2xl animate-float" style={{ animationDelay: '4s' }} />
      
      <div className="container mx-auto px-6 pt-20 pb-32 relative z-10">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          {/* Profile Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-10"
          >
            <div className="relative group">
              <div className="absolute -inset-6 bg-gradient-to-br from-terracotta/30 via-accent/30 to-sage/30 rounded-full blur-2xl group-hover:blur-3xl transition-all duration-500" />
              <div className="absolute -inset-1 bg-gradient-to-br from-terracotta to-accent rounded-full opacity-60" />
              <img
                src={profileImg}
                alt="Khushi Shukla"
                decoding="async"
                fetchPriority="high"
                className="relative w-44 h-44 md:w-52 md:h-52 rounded-full object-cover border-4 border-cream shadow-2xl"
              />
            </div>
          </motion.div>

          {/* Welcome text */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xs md:text-sm tracking-[0.4em] uppercase text-primary/80 mb-6 font-body font-medium"
          >
            ✦ Welcome to my world ✦
          </motion.p>

          {/* Name */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-4xl md:text-6xl lg:text-7xl font-heading font-semibold mb-6 leading-tight"
          >
            Hi, I'm{" "}
            <span className="text-gradient block md:inline">Khushi Shukla</span>
          </motion.h1>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-base md:text-lg text-muted-foreground max-w-xl mb-12 font-body leading-relaxed"
          >
            Nature enthusiast & photographer capturing life's beautiful moments through my lens. 
            Based in the spiritual city of <span className="text-primary font-medium">Varanasi</span>.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <a
              href="#gallery"
              className="group px-8 py-4 bg-primary text-primary-foreground rounded-full font-body font-medium hover:bg-primary/90 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              View My Gallery
            </a>
            <a
              href="https://www.instagram.com/khushiwonders/"
              target="_blank"
              rel="noopener noreferrer"
              className="group px-8 py-4 glass-card rounded-full font-body font-medium text-foreground hover:bg-primary/10 transition-all duration-300 flex items-center justify-center gap-2 hover:-translate-y-0.5"
            >
              <Instagram className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
              Follow on Instagram
            </a>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator - positioned better */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
      >
        <a href="#about" className="flex flex-col items-center text-muted-foreground/70 hover:text-primary transition-colors group">
          <span className="text-xs font-body mb-2 tracking-wider uppercase">Scroll</span>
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
