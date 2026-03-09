import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const CreditBadge = () => {
  return (
    <motion.a
      href="https://www.instagram.com/ig_sahilyadav"
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.98 }}
      className="fixed bottom-6 left-6 z-50 group"
    >
      <div className="glass-card px-3 py-2 rounded-full flex items-center gap-1.5 shadow-md transition-all duration-300 hover:shadow-lg group-hover:shadow-glow cursor-pointer">
        <Sparkles className="w-3 h-3 text-accent" strokeWidth={2.5} />
        <span className="text-xs font-medium text-foreground whitespace-nowrap">
          Designed by Sahil
        </span>
      </div>
    </motion.a>
  );
};

export default CreditBadge;
