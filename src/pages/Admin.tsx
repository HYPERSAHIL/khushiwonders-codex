import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Trash2, Pencil, Check, X, ArrowLeft, Shield } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Link } from "react-router-dom";

interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  created_at: string;
}

const Admin = () => {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [storedPassword, setStoredPassword] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editMessage, setEditMessage] = useState("");
  const queryClient = useQueryClient();

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ["guestbook-admin"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("guestbook")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as GuestbookEntry[];
    },
    enabled: authenticated,
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // Verify password by making a test call to the edge function
    const { data, error } = await supabase.functions.invoke("guestbook-admin", {
      body: { action: "verify", password },
    });
    // If we get 401, password is wrong; otherwise it may return "Invalid action" which means password was correct
    if (error && error.message?.includes("401")) {
      toast.error("Wrong password");
      return;
    }
    setStoredPassword(password);
    setAuthenticated(true);
    toast.success("Welcome, admin! 🔒");
  };

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.functions.invoke("guestbook-admin", {
        body: { action: "delete", password: storedPassword, id },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guestbook-admin"] });
      toast.success("Entry deleted");
    },
    onError: () => toast.error("Failed to delete"),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, name, message }: { id: string; name: string; message: string }) => {
      const { data, error } = await supabase.functions.invoke("guestbook-admin", {
        body: { action: "update", password: storedPassword, id, name, message },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guestbook-admin"] });
      setEditingId(null);
      toast.success("Entry updated");
    },
    onError: () => toast.error("Failed to update"),
  });

  const startEdit = (entry: GuestbookEntry) => {
    setEditingId(entry.id);
    setEditName(entry.name);
    setEditMessage(entry.message);
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="glass-card rounded-2xl p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <h1 className="font-heading text-2xl font-semibold mb-2">Admin Access</h1>
            <p className="text-muted-foreground text-sm mb-6">Enter the admin password to manage guestbook entries</p>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-background/50 border-primary/20"
              />
              <Button type="submit" className="w-full gap-2" disabled={!password}>
                <Shield className="w-4 h-4" />
                Enter
              </Button>
            </form>
            <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground mt-4 hover:text-foreground transition-colors">
              <ArrowLeft className="w-3 h-3" /> Back to site
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-primary" />
            <h1 className="font-heading text-xl font-semibold">Guestbook Admin</h1>
            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">{entries.length} entries</span>
          </div>
          <Link to="/">
            <Button variant="ghost" size="sm" className="gap-1">
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {isLoading ? (
          <p className="text-center text-muted-foreground py-12">Loading entries...</p>
        ) : entries.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">No guestbook entries yet.</p>
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {entries.map((entry) => (
                <motion.div
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="glass-card rounded-xl p-5"
                >
                  {editingId === entry.id ? (
                    <div className="space-y-3">
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Name"
                        className="bg-background/50 border-primary/20"
                      />
                      <Textarea
                        value={editMessage}
                        onChange={(e) => setEditMessage(e.target.value)}
                        placeholder="Message"
                        className="bg-background/50 border-primary/20 resize-none"
                        rows={3}
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="gap-1"
                          disabled={updateMutation.isPending}
                          onClick={() => updateMutation.mutate({ id: entry.id, name: editName, message: editMessage })}
                        >
                          <Check className="w-3 h-3" /> Save
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                          <X className="w-3 h-3" /> Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-heading font-medium text-primary text-sm">{entry.name}</p>
                          <span className="text-xs text-muted-foreground">{formatDate(entry.created_at)}</span>
                        </div>
                        <p className="text-foreground font-body text-sm leading-relaxed">{entry.message}</p>
                      </div>
                      <div className="flex gap-1 flex-shrink-0">
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => startEdit(entry)}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => deleteMutation.mutate(entry.id)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;
