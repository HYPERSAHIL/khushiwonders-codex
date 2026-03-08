import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Send, CheckCircle, AlertCircle } from "lucide-react";
import { staggerContainer, fadeUp, scaleUp, viewportOnce } from "@/lib/animations";

const NewsletterSection = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }
    setStatus("loading");
    try {
      const res = await fetch("https://api.buttondown.com/v1/subscribers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Token a5bfd578-3dad-47f3-b9c3-b3772ecd53b3",
        },
        body: JSON.stringify({ email_address: trimmed }),
      });
      if (res.ok || res.status === 201) {
        setStatus("success");
        setMessage("Welcome aboard! Check your inbox to confirm 🌿");
        setEmail("");
      } else {
        const data = await res.json().catch(() => null);
        setStatus("error");
        setMessage(data?.detail || data?.email_address?.[0] || "Something went wrong. Please try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again later.");
    }
  };

  return (
    <section className="py-20 md:py-28 bg-secondary/30 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="max-w-xl mx-auto text-center"
        >
          <motion.div variants={scaleUp} className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mb-6">
            <Mail className="w-6 h-6 text-primary" />
          </motion.div>

          <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-heading font-semibold mb-4">
            Stay in the Loop
          </motion.h2>
          <motion.p variants={fadeUp} className="text-muted-foreground font-body text-lg mb-10">
            Get my latest photos, stories & musings — straight to your inbox.
          </motion.p>

          <motion.form variants={fadeUp} onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status !== "idle" && status !== "loading") setStatus("idle");
              }}
              placeholder="your@email.com"
              maxLength={255}
              required
              className="flex-1 px-5 py-3.5 rounded-full bg-background border border-border font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-primary text-primary-foreground rounded-full font-body font-medium hover:bg-primary/90 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-60"
            >
              {status === "loading" ? (
                <span className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Subscribe
            </button>
          </motion.form>

          {status === "success" && (
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 flex items-center justify-center gap-2 text-sm font-body text-primary">
              <CheckCircle className="w-4 h-4" />
              {message}
            </motion.p>
          )}
          {status === "error" && (
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 flex items-center justify-center gap-2 text-sm font-body text-destructive">
              <AlertCircle className="w-4 h-4" />
              {message}
            </motion.p>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default NewsletterSection;
