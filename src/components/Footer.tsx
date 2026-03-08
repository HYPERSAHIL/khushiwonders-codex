import { motion } from "framer-motion";
import { Heart, Instagram } from "lucide-react";
import { staggerContainer, fadeUp, viewportOnce } from "@/lib/animations";

const Footer = () => {
  return (
    <footer className="py-10 bg-bark text-cream/80">
      <div className="container mx-auto px-6">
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
            className="flex items-center gap-2 text-cream/80 hover:text-cream transition-colors"
          >
            <Instagram className="w-5 h-5" />
            <span className="font-body">@khushiwonders</span>
          </motion.a>

          <motion.div variants={fadeUp} className="flex items-center gap-2 font-body text-sm text-cream/60">
            <span>Made with</span>
            <Heart className="w-4 h-4 text-terracotta fill-terracotta" />
            <span>from Varanasi</span>
          </motion.div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
