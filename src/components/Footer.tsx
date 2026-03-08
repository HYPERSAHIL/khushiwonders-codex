import { motion } from "framer-motion";
import { Heart, Instagram } from "lucide-react";
import { staggerContainer, fadeUp, viewportOnce } from "@/lib/animations";

const Footer = () => {
  return (
    <footer className="py-10 bg-bark text-cream/80 relative overflow-hidden">
      {/* Subtle animated gradient overlay */}
      <motion.div
        animate={{ opacity: [0.05, 0.1, 0.05] }}
        transition={{ duration: 6, repeat: Infinity }}
        className="absolute inset-0 bg-gradient-to-r from-terracotta/10 via-transparent to-accent/10"
      />

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <motion.div variants={fadeUp} className="text-center md:text-left">
            <p className="font-heading text-2xl font-semibold text-cream mb-1">Khushi Shukla</p>
            <p className="font-body text-sm text-cream/60">Nature Enthusiast & Photographer</p>
          </motion.div>

          <motion.a
            variants={fadeUp}
            href="https://www.instagram.com/khushiwonders/"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05, color: "#fff" }}
            className="flex items-center gap-2 text-cream/80 hover:text-cream transition-colors"
          >
            <Instagram className="w-5 h-5" />
            <span className="font-body">@khushiwonders</span>
          </motion.a>

          <motion.div variants={fadeUp} className="flex items-center gap-2 font-body text-sm text-cream/60">
            <span>Made with</span>
            <motion.span
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <Heart className="w-4 h-4 text-terracotta fill-terracotta" />
            </motion.span>
            <span>from Varanasi</span>
          </motion.div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
