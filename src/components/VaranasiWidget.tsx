import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Sun, Moon, CloudSun } from "lucide-react";

const VaranasiWidget = () => {
  const [time, setTime] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Get Varanasi time (IST = UTC+5:30)
  const varanasiTime = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(time);

  const hour = parseInt(
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      hour12: false,
    }).format(time)
  );

  // Determine time of day
  const isDawn = hour >= 5 && hour < 7;
  const isDay = hour >= 7 && hour < 17;
  const isDusk = hour >= 17 && hour < 19;
  const isNight = hour >= 19 || hour < 5;

  const getIcon = () => {
    if (isDawn || isDusk) return <CloudSun className="w-3.5 h-3.5 text-accent" />;
    if (isDay) return <Sun className="w-3.5 h-3.5 text-accent" />;
    return <Moon className="w-3.5 h-3.5 text-accent" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.5 }}
      className="fixed top-4 right-4 z-50"
    >
      <div className="glass-card px-3 py-2 rounded-full flex items-center gap-2 shadow-sm text-xs">
        {getIcon()}
        <span className="text-muted-foreground whitespace-nowrap">
          Varanasi {varanasiTime}
        </span>
      </div>
    </motion.div>
  );
};

export default VaranasiWidget;
