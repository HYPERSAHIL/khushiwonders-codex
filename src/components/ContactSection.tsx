import { motion } from "framer-motion";
import { Instagram, Heart } from "lucide-react";
import { staggerContainer, fadeUp, scaleUp, viewportOnce } from "@/lib/animations";

const ContactSection = () => {
  return (
    <section id="contact" className="py-24 md:py-32 bg-background relative overflow-hidden">
      <div className="absolute top-20 left-1/4 w-64 h-64 bg-sage/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-terracotta/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="max-w-3xl mx-auto text-center"
        >
          <motion.p variants={fadeUp} className="text-sm tracking-[0.3em] uppercase text-primary mb-4 font-body">
            Let's Connect
          </motion.p>
          <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-heading font-semibold mb-8">
            Get in Touch
          </motion.h2>
          <motion.p variants={fadeUp} className="text-muted-foreground font-body text-lg mb-12 leading-relaxed">
            I'd love to hear from you! Whether you have a question about my photography,
            want to collaborate, or just want to say hi — feel free to reach out.
          </motion.p>

          <motion.a
            href="https://www.instagram.com/khushiwonders/"
            target="_blank"
            rel="noopener noreferrer"
            variants={scaleUp}
            className="inline-flex items-center gap-4 px-10 py-5 glass-card rounded-2xl hover:bg-primary/5 transition-all duration-300 group"
          >
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-terracotta to-accent flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <Instagram className="w-7 h-7 text-cream" />
            </div>
            <div className="text-left">
              <p className="font-body text-sm text-muted-foreground">Follow me on Instagram</p>
              <p className="font-heading text-2xl font-semibold text-foreground">@khushiwonders</p>
            </div>
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
};

export default ContactSection;
