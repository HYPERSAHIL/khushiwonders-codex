import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Send, MessageCircle, Sparkles } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { staggerContainer, fadeUp, springUp, viewportOnce } from "@/lib/animations";
import { toast } from "sonner";

interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  created_at: string;
}

const GuestbookSection = () => {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const queryClient = useQueryClient();

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ["guestbook"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("guestbook")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data as GuestbookEntry[];
    },
  });

  const addEntry = useMutation({
    mutationFn: async ({ name, message }: { name: string; message: string }) => {
      const { data, error } = await supabase.functions.invoke("guestbook-submit", {
        body: { name, message },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || "Failed to submit");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guestbook"] });
      setName("");
      setMessage("");
      toast.success("Thank you for your message! 💕");
    },
    onError: () => {
      toast.error("Couldn't add your message. Please try again.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    addEntry.mutate({ name: name.trim(), message: message.trim() });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <section id="guestbook" className="py-24 md:py-32 bg-muted/30 relative overflow-hidden">
      {/* Animated blobs */}
      <motion.div
        animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-20 right-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl"
      />
      <motion.div
        animate={{ x: [0, -25, 0], y: [0, 25, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-20 left-1/4 w-64 h-64 bg-terracotta/10 rounded-full blur-3xl"
      />

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="max-w-4xl mx-auto"
        >
          <motion.p variants={fadeUp} className="text-sm tracking-[0.3em] uppercase text-primary mb-4 font-body text-center">
            Leave Your Mark
          </motion.p>
          <motion.h2 variants={springUp} className="text-4xl md:text-5xl lg:text-6xl font-heading font-semibold mb-4 text-center">
            Guestbook
          </motion.h2>

          {/* Animated divider */}
          <motion.div variants={fadeUp} className="flex items-center justify-center gap-3 mb-8">
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="h-px w-12 bg-primary/30 origin-right"
            />
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }}>
              <Heart className="w-4 h-4 text-primary/40" />
            </motion.div>
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="h-px w-12 bg-primary/30 origin-left"
            />
          </motion.div>

          <motion.p variants={fadeUp} className="text-muted-foreground font-body text-lg mb-12 text-center leading-relaxed">
            Leave a little love note! Your message will appear on this wall of appreciation.
          </motion.p>

          {/* Form */}
          <motion.form
            variants={fadeUp}
            onSubmit={handleSubmit}
            className="glass-card rounded-2xl p-6 md:p-8 mb-12"
          >
            <div className="flex flex-col md:flex-row gap-4 mb-4">
              <Input
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={50}
                className="bg-background/50 border-primary/20 focus:border-primary"
              />
            </div>
            <Textarea
              placeholder="Write something sweet..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={280}
              className="bg-background/50 border-primary/20 focus:border-primary mb-4 resize-none"
              rows={3}
            />
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">{message.length}/280</span>
              <Button
                type="submit"
                disabled={!name.trim() || !message.trim() || addEntry.isPending}
                className="gap-2"
              >
                <Send className="w-4 h-4" />
                {addEntry.isPending ? "Sending..." : "Sign Guestbook"}
              </Button>
            </div>
          </motion.form>

          {/* Messages Wall */}
          <motion.div variants={fadeUp} className="relative">
            {isLoading ? (
              <div className="text-center py-12">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-8 h-8 text-primary/40 mx-auto" />
                </motion.div>
                <p className="text-muted-foreground mt-4">Loading messages...</p>
              </div>
            ) : entries.length === 0 ? (
              <div className="text-center py-12 glass-card rounded-2xl">
                <MessageCircle className="w-12 h-12 text-primary/30 mx-auto mb-4" />
                <p className="text-muted-foreground">Be the first to leave a message!</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {entries.map((entry, index) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, y: 20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.05, duration: 0.3 }}
                      whileHover={{ y: -4, transition: { duration: 0.2 } }}
                      className="glass-card rounded-xl p-5 relative group"
                    >
                      <Heart className="absolute top-4 right-4 w-4 h-4 text-primary/20 group-hover:text-primary/40 transition-colors" />
                      <p className="font-body text-foreground mb-3 leading-relaxed">{entry.message}</p>
                      <div className="flex items-center justify-between">
                        <p className="font-heading font-medium text-primary text-sm">{entry.name}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(entry.created_at)}</p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default GuestbookSection;
