import { motion } from "framer-motion";

const SectionDivider = () => (
  <div className="relative py-2 flex items-center justify-center overflow-hidden">
    <motion.div
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="h-px w-32 bg-gradient-to-r from-transparent via-primary/40 to-transparent origin-center"
    />
    <motion.div
      initial={{ scale: 0, rotate: -90 }}
      whileInView={{ scale: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.3, type: "spring", stiffness: 200 }}
      className="mx-4 w-2 h-2 rounded-full bg-primary/50"
    />
    <motion.div
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="h-px w-32 bg-gradient-to-r from-transparent via-primary/40 to-transparent origin-center"
    />
  </div>
);

export default SectionDivider;
