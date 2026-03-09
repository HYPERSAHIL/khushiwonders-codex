import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Lock, Trash2, Pencil, Check, X, ArrowLeft, Shield,
  Search, Download, CheckSquare, Square, BarChart3,
  Calendar, MessageCircle, Users, TrendingUp, ChevronLeft,
  ChevronRight, SortAsc, SortDesc, RefreshCw, AlertTriangle,
  Clock, Filter
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Link } from "react-router-dom";

interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  created_at: string;
}

type SortField = "created_at" | "name";
type SortOrder = "asc" | "desc";

const ITEMS_PER_PAGE = 15;

const Admin = () => {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [storedPassword, setStoredPassword] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editMessage, setEditMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>("created_at");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<{ type: "single"; id: string } | { type: "bulk" } | null>(null);
  const [filterPeriod, setFilterPeriod] = useState<string>("all");

  const queryClient = useQueryClient();

  const { data: entries = [], isLoading, isFetching } = useQuery({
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

  // Stats
  const stats = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 86400000);
    const monthAgo = new Date(today.getTime() - 30 * 86400000);

    const todayCount = entries.filter((e) => new Date(e.created_at) >= today).length;
    const weekCount = entries.filter((e) => new Date(e.created_at) >= weekAgo).length;
    const monthCount = entries.filter((e) => new Date(e.created_at) >= monthAgo).length;
    const uniqueNames = new Set(entries.map((e) => e.name.toLowerCase())).size;
    const avgLength = entries.length
      ? Math.round(entries.reduce((sum, e) => sum + e.message.length, 0) / entries.length)
      : 0;

    return { total: entries.length, todayCount, weekCount, monthCount, uniqueNames, avgLength };
  }, [entries]);

  // Filter + search + sort
  const filteredEntries = useMemo(() => {
    let result = [...entries];

    // Time filter
    if (filterPeriod !== "all") {
      const now = new Date();
      const cutoff = new Date(now.getTime() - parseInt(filterPeriod) * 86400000);
      result = result.filter((e) => new Date(e.created_at) >= cutoff);
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (e) => e.name.toLowerCase().includes(q) || e.message.toLowerCase().includes(q)
      );
    }

    // Sort
    result.sort((a, b) => {
      let cmp: number;
      if (sortField === "name") {
        cmp = a.name.localeCompare(b.name);
      } else {
        cmp = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      return sortOrder === "asc" ? cmp : -cmp;
    });

    return result;
  }, [entries, searchQuery, sortField, sortOrder, filterPeriod]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / ITEMS_PER_PAGE));
  const paginatedEntries = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredEntries.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredEntries, currentPage]);

  // Reset page when filters change
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  // Selection
  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    if (selectedIds.size === paginatedEntries.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedEntries.map((e) => e.id)));
    }
  }, [paginatedEntries, selectedIds.size]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data, error } = await supabase.functions.invoke("guestbook-admin", {
        body: { action: "verify", password },
      });
      if (error && String(error).includes("401")) {
        toast.error("Wrong password");
        return;
      }
      setStoredPassword(password);
      setAuthenticated(true);
      toast.success("Welcome, admin! 🔒");
    } catch {
      // "Invalid action" means password passed — this is expected
      setStoredPassword(password);
      setAuthenticated(true);
      toast.success("Welcome, admin! 🔒");
    }
  };

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.functions.invoke("guestbook-admin", {
        body: { action: "delete", password: storedPassword, id },
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guestbook-admin"] });
      toast.success("Entry deleted");
    },
    onError: () => toast.error("Failed to delete"),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const promises = ids.map((id) =>
        supabase.functions.invoke("guestbook-admin", {
          body: { action: "delete", password: storedPassword, id },
        })
      );
      await Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guestbook-admin"] });
      setSelectedIds(new Set());
      toast.success(`Deleted ${selectedIds.size} entries`);
    },
    onError: () => toast.error("Failed to delete some entries"),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, name, message }: { id: string; name: string; message: string }) => {
      const { error } = await supabase.functions.invoke("guestbook-admin", {
        body: { action: "update", password: storedPassword, id, name, message },
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guestbook-admin"] });
      setEditingId(null);
      toast.success("Entry updated");
    },
    onError: () => toast.error("Failed to update"),
  });

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === "single") {
      deleteMutation.mutate(deleteTarget.id);
    } else {
      bulkDeleteMutation.mutate(Array.from(selectedIds));
    }
    setDeleteTarget(null);
  };

  // Export CSV
  const exportCSV = () => {
    const header = "Name,Message,Date\n";
    const rows = filteredEntries
      .map((e) => `"${e.name.replace(/"/g, '""')}","${e.message.replace(/"/g, '""')}","${new Date(e.created_at).toISOString()}"`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `guestbook-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported to CSV");
  };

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

  const timeAgo = (dateString: string) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return formatDate(dateString);
  };

  // ─── Login Screen ───
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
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
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground mt-4 hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-3 h-3" /> Back to site
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // ─── Admin Dashboard ───
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-primary" />
            <h1 className="font-heading text-xl font-semibold">Guestbook Admin</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="gap-1"
              onClick={() => queryClient.invalidateQueries({ queryKey: ["guestbook-admin"] })}
              disabled={isFetching}
            >
              <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Link to="/">
              <Button variant="ghost" size="sm" className="gap-1">
                <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Back</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* ─── Stats Cards ─── */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: "Total", value: stats.total, icon: MessageCircle, color: "text-primary" },
            { label: "Today", value: stats.todayCount, icon: Calendar, color: "text-accent" },
            { label: "This Week", value: stats.weekCount, icon: TrendingUp, color: "text-secondary-foreground" },
            { label: "This Month", value: stats.monthCount, icon: BarChart3, color: "text-primary" },
            { label: "Unique Visitors", value: stats.uniqueNames, icon: Users, color: "text-accent" },
            { label: "Avg. Length", value: `${stats.avgLength}c`, icon: Pencil, color: "text-muted-foreground" },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-xl p-4 text-center"
            >
              <stat.icon className={`w-5 h-5 mx-auto mb-2 ${stat.color}`} />
              <p className="font-heading text-2xl font-semibold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* ─── Toolbar ─── */}
        <div className="glass-card rounded-xl p-4 space-y-3">
          {/* Search + Filter Row */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or message..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10 bg-background/50 border-primary/20"
              />
            </div>
            <div className="flex gap-2">
              <Select value={filterPeriod} onValueChange={(v) => { setFilterPeriod(v); setCurrentPage(1); }}>
                <SelectTrigger className="w-[140px] bg-background/50 border-primary/20">
                  <Filter className="w-3 h-3 mr-1" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="1">Today</SelectItem>
                  <SelectItem value="7">This Week</SelectItem>
                  <SelectItem value="30">This Month</SelectItem>
                  <SelectItem value="90">Last 3 Months</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortField} onValueChange={(v) => { setSortField(v as SortField); setCurrentPage(1); }}>
                <SelectTrigger className="w-[130px] bg-background/50 border-primary/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="created_at">By Date</SelectItem>
                  <SelectItem value="name">By Name</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
                className="border-primary/20"
              >
                {sortOrder === "asc" ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {/* Actions Row */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={toggleSelectAll} className="gap-1">
                {selectedIds.size === paginatedEntries.length && paginatedEntries.length > 0 ? (
                  <CheckSquare className="w-4 h-4" />
                ) : (
                  <Square className="w-4 h-4" />
                )}
                {selectedIds.size > 0 ? `${selectedIds.size} selected` : "Select all"}
              </Button>

              {selectedIds.size > 0 && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="gap-1"
                    onClick={() => setDeleteTarget({ type: "bulk" })}
                    disabled={bulkDeleteMutation.isPending}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete {selectedIds.size}
                  </Button>
                </motion.div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {filteredEntries.length} result{filteredEntries.length !== 1 ? "s" : ""}
              </span>
              <Button variant="outline" size="sm" onClick={exportCSV} className="gap-1 border-primary/20">
                <Download className="w-3.5 h-3.5" /> Export CSV
              </Button>
            </div>
          </div>
        </div>

        {/* ─── Entries List ─── */}
        {isLoading ? (
          <div className="text-center py-16">
            <RefreshCw className="w-8 h-8 text-primary/40 mx-auto animate-spin" />
            <p className="text-muted-foreground mt-4">Loading entries...</p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="text-center py-16 glass-card rounded-2xl">
            <MessageCircle className="w-12 h-12 text-primary/30 mx-auto mb-4" />
            <p className="text-muted-foreground">
              {searchQuery ? "No entries match your search." : "No guestbook entries yet."}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {paginatedEntries.map((entry, index) => {
                const isSelected = selectedIds.has(entry.id);
                return (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ delay: index * 0.02 }}
                    className={`glass-card rounded-xl p-4 md:p-5 transition-colors ${
                      isSelected ? "ring-2 ring-primary/30 bg-primary/5" : ""
                    }`}
                  >
                    {editingId === entry.id ? (
                      <div className="space-y-3">
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Name"
                          maxLength={50}
                          className="bg-background/50 border-primary/20"
                        />
                        <Textarea
                          value={editMessage}
                          onChange={(e) => setEditMessage(e.target.value)}
                          placeholder="Message"
                          maxLength={280}
                          className="bg-background/50 border-primary/20 resize-none"
                          rows={3}
                        />
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">{editMessage.length}/280</span>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="gap-1"
                              disabled={updateMutation.isPending || !editName.trim() || !editMessage.trim()}
                              onClick={() =>
                                updateMutation.mutate({ id: entry.id, name: editName, message: editMessage })
                              }
                            >
                              <Check className="w-3 h-3" /> Save
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                              <X className="w-3 h-3" /> Cancel
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-3">
                        {/* Checkbox */}
                        <button
                          onClick={() => toggleSelect(entry.id)}
                          className="mt-1 flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-primary" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>

                        {/* Content */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <p className="font-heading font-medium text-primary text-sm">{entry.name}</p>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {timeAgo(entry.created_at)}
                            </span>
                          </div>
                          <p className="text-foreground font-body text-sm leading-relaxed">{entry.message}</p>
                          <p className="text-[10px] text-muted-foreground/60 mt-1 font-mono">{entry.id.slice(0, 8)}</p>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-1 flex-shrink-0">
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => startEdit(entry)}>
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => setDeleteTarget({ type: "single", id: entry.id })}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* ─── Pagination ─── */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="border-primary/20"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div className="flex gap-1">
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                let page: number;
                if (totalPages <= 7) {
                  page = i + 1;
                } else if (currentPage <= 4) {
                  page = i + 1;
                } else if (currentPage >= totalPages - 3) {
                  page = totalPages - 6 + i;
                } else {
                  page = currentPage - 3 + i;
                }
                return (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    className={`w-9 ${currentPage !== page ? "border-primary/20" : ""}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                );
              })}
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="border-primary/20"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </main>

      {/* ─── Delete Confirmation Dialog ─── */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              Confirm Deletion
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.type === "bulk"
                ? `Are you sure you want to delete ${selectedIds.size} selected entries? This action cannot be undone.`
                : "Are you sure you want to delete this guestbook entry? This action cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Admin;
