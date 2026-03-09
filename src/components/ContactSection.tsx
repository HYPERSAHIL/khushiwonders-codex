import { motion } from "framer-motion";
import { Instagram, Heart, Sparkles, Mail } from "lucide-react";
import { staggerContainer, fadeUp, springUp, rotateIn, viewportOnce } from "@/lib/animations";

const ContactSection = () => {
  return (
    <section id="contact" className="py-24 md:py-32 bg-background relative overflow-hidden">
      {/* Animated blobs */}
      <motion.div
        animate={{ x: [0, 20, 0], y: [0, -15, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-20 left-1/4 w-64 h-64 bg-sage/20 rounded-full blur-3xl"
      />
      <motion.div
        animate={{ x: [0, -20, 0], y: [0, 20, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-20 right-1/4 w-80 h-80 bg-terracotta/10 rounded-full blur-3xl"
      />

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
          <motion.h2 variants={springUp} className="text-4xl md:text-5xl lg:text-6xl font-heading font-semibold mb-8">
            Get in Touch
          </motion.h2>

          {/* Animated divider */}
          <motion.div
            variants={fadeUp}
            className="flex items-center justify-center gap-3 mb-8"
          >
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="h-px w-12 bg-primary/30 origin-right"
            />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="w-4 h-4 text-primary/40" />
            </motion.div>
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="h-px w-12 bg-primary/30 origin-left"
            />
          </motion.div>

          <motion.p variants={fadeUp} className="text-muted-foreground font-body text-lg mb-12 leading-relaxed">
            I'd love to hear from you! Whether you have a question about my photography,
            want to collaborate, or just want to say hi — feel free to reach out.
          </motion.p>

          <motion.a
            href="https://www.instagram.com/khushiwonders/"
            target="_blank"
            rel="noopener noreferrer"
            variants={rotateIn}
            whileHover={{
              y: -5,
              scale: 1.02,
              boxShadow: "0 20px 50px rgba(139, 90, 43, 0.15)",
              transition: { duration: 0.3 },
            }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center gap-4 px-10 py-5 glass-card rounded-2xl transition-colors duration-300 group"
          >
            <motion.div
              className="w-14 h-14 rounded-full bg-gradient-to-br from-terracotta to-accent flex items-center justify-center"
              whileHover={{ rotate: 10, scale: 1.1 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Instagram className="w-7 h-7 text-cream" />
            </motion.div>
            <div className="text-left">
              <p className="font-body text-sm text-muted-foreground">Follow me on Instagram</p>
              <p className="font-heading text-2xl font-semibold text-foreground">@khushiwonders</p>
            </div>
          </motion.a>

          <motion.a
            href="mailto:shuklakhushi20049@gmail.com"
            variants={rotateIn}
            whileHover={{
              y: -5,
              scale: 1.02,
              boxShadow: "0 20px 50px rgba(139, 90, 43, 0.15)",
              transition: { duration: 0.3 },
            }}
            whileTap={{ scale: 0.98 }}
            className="mt-4 inline-flex items-center gap-4 px-6 md:px-10 py-5 glass-card rounded-2xl transition-colors duration-300 group"
          >
            <motion.div
              className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-br from-terracotta to-accent flex items-center justify-center flex-shrink-0"
              whileHover={{ rotate: 10, scale: 1.1 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Mail className="w-6 h-6 md:w-7 md:h-7 text-cream" />
            </motion.div>
            <div className="text-left min-w-0">
              <p className="font-body text-sm text-muted-foreground">Email me at</p>
              <p className="font-heading text-sm md:text-lg font-semibold text-foreground break-all">shuklakhushi20049@gmail.com</p>
            </div>
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
};

export default ContactSection;
