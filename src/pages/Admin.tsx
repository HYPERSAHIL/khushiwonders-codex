import { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Lock, Trash2, Pencil, Check, X, ArrowLeft, Shield,
  Search, Download, CheckSquare, Square, BarChart3,
  Calendar, MessageCircle, Users, TrendingUp, ChevronLeft,
  ChevronRight, SortAsc, SortDesc, RefreshCw, AlertTriangle,
  Clock, Filter, Eye, Globe, Monitor, Smartphone, Tablet,
  FileText, Plus, LogOut, Settings, Mail, UserPlus, Crown,
  Activity, MapPin, Link as LinkIcon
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

// ─── Types ───
interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  created_at: string;
}

interface Visitor {
  id: string;
  session_id: string;
  ip_address: string;
  user_agent: string;
  device_type: string;
  screen_width: number;
  screen_height: number;
  referrer: string;
  page_path: string;
  duration_seconds: number;
  scroll_depth: number;
  created_at: string;
}

interface AdminUser {
  id: string;
  user_id: string;
  display_name: string;
  is_super_admin: boolean;
  email: string;
  created_at: string;
  privileges: { section: string; permission: string }[];
}

interface ContentItem {
  id: string;
  content_type: string;
  title: string;
  slug: string;
  body: string;
  excerpt: string;
  cover_image: string;
  published: boolean;
  author_id: string;
  created_at: string;
  updated_at: string;
}

interface AdminProfile {
  display_name: string;
  is_super_admin: boolean;
}

interface AdminPrivilege {
  section: string;
  permission: string;
}

type Tab = "overview" | "guestbook" | "analytics" | "newsletter" | "content" | "users";

const SECTIONS = ["guestbook", "analytics", "users", "newsletter", "content"] as const;
const PERMISSIONS = ["view", "edit", "manage"] as const;
const ITEMS_PER_PAGE = 15;

// ─── API helper ───
async function adminApi(action: string, body: Record<string, unknown> = {}) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Not authenticated");

  const res = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-api`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ action, ...body }),
    }
  );

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

// ─── Main Component ───
const Admin = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [privileges, setPrivileges] = useState<AdminPrivilege[]>([]);
  const queryClient = useQueryClient();

  // Check existing session
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        loadProfile();
      } else {
        setAuthenticated(false);
        setProfile(null);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) loadProfile();
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await adminApi("get_profile");
      setProfile(data.profile);
      setPrivileges(data.privileges || []);
      setAuthenticated(true);
    } catch {
      setAuthenticated(false);
      toast.error("You don't have admin access");
      await supabase.auth.signOut();
    }
  };

  const hasAccess = (section: string): boolean => {
    if (profile?.is_super_admin) return true;
    return privileges.some((p) => p.section === section);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
      });
      if (error) throw error;
      setLoginEmail("");
      setLoginPassword("");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Login failed";
      toast.error(message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAuthenticated(false);
    setProfile(null);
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
            <p className="text-muted-foreground text-sm mb-6">Sign in to manage your website</p>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                type="email"
                placeholder="Email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="bg-background/50 border-primary/20"
              />
              <Input
                type="password"
                placeholder="Password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="bg-background/50 border-primary/20"
              />
              <Button type="submit" className="w-full gap-2" disabled={loginLoading || !loginEmail || !loginPassword}>
                <Shield className="w-4 h-4" />
                {loginLoading ? "Signing in..." : "Sign In"}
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

  const tabs: { id: Tab; label: string; icon: React.ElementType; section?: string }[] = [
    { id: "overview", label: "Overview", icon: Activity },
    { id: "guestbook", label: "Guestbook", icon: MessageCircle, section: "guestbook" },
    { id: "analytics", label: "Analytics", icon: BarChart3, section: "analytics" },
    { id: "newsletter", label: "Newsletter", icon: Mail, section: "newsletter" },
    { id: "content", label: "Content", icon: FileText, section: "content" },
    { id: "users", label: "Users", icon: Users, section: "users" },
  ];

  const visibleTabs = tabs.filter((t) => !t.section || hasAccess(t.section));

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50 px-4 md:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-primary" />
            <h1 className="font-heading text-lg md:text-xl font-semibold">Admin Dashboard</h1>
            {profile?.is_super_admin && (
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full flex items-center gap-1">
                <Crown className="w-3 h-3" /> Super Admin
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground hidden sm:inline">{profile?.display_name}</span>
            <Link to="/">
              <Button variant="ghost" size="sm" className="gap-1">
                <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Site</span>
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1">
              <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="border-b border-border/50 bg-background/50 px-4 md:px-6 overflow-x-auto">
        <div className="max-w-7xl mx-auto flex gap-1">
          {visibleTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        {activeTab === "overview" && <OverviewTab />}
        {activeTab === "guestbook" && <GuestbookTab />}
        {activeTab === "analytics" && <AnalyticsTab />}
        {activeTab === "newsletter" && <NewsletterTab />}
        {activeTab === "content" && <ContentTab />}
        {activeTab === "users" && <UsersTab isSuperAdmin={profile?.is_super_admin || false} />}
      </main>
    </div>
  );
};

// ─── Overview Tab ───
const OverviewTab = () => {
  const { data: guestbookData } = useQuery({
    queryKey: ["admin-guestbook"],
    queryFn: () => adminApi("guestbook_list"),
  });

  const { data: analyticsData } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: () => adminApi("analytics_overview"),
  });

  const entries = guestbookData?.entries || [];
  const visitors = analyticsData?.visitors || [];

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(today.getTime() - 7 * 86400000);

  const todayVisitors = visitors.filter((v: Visitor) => new Date(v.created_at) >= today).length;
  const weekVisitors = visitors.filter((v: Visitor) => new Date(v.created_at) >= weekAgo).length;
  const uniqueSessions = new Set(visitors.map((v: Visitor) => v.session_id)).size;
  const todayEntries = entries.filter((e: GuestbookEntry) => new Date(e.created_at) >= today).length;

  const stats = [
    { label: "Total Page Views", value: visitors.length, icon: Eye, color: "text-primary" },
    { label: "Today's Views", value: todayVisitors, icon: Activity, color: "text-accent" },
    { label: "Week's Views", value: weekVisitors, icon: TrendingUp, color: "text-secondary-foreground" },
    { label: "Unique Sessions", value: uniqueSessions, icon: Users, color: "text-primary" },
    { label: "Guestbook Entries", value: entries.length, icon: MessageCircle, color: "text-accent" },
    { label: "Today's Entries", value: todayEntries, icon: Calendar, color: "text-muted-foreground" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map((stat) => (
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

      {/* Recent Activity */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-card rounded-xl p-5">
          <h3 className="font-heading font-semibold mb-3 flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-primary" /> Recent Guestbook
          </h3>
          <div className="space-y-2">
            {entries.slice(0, 5).map((e: GuestbookEntry) => (
              <div key={e.id} className="text-sm border-b border-border/30 pb-2">
                <span className="font-medium text-primary">{e.name}</span>
                <span className="text-muted-foreground ml-2">{e.message.slice(0, 60)}...</span>
              </div>
            ))}
            {entries.length === 0 && <p className="text-sm text-muted-foreground">No entries yet</p>}
          </div>
        </div>

        <div className="glass-card rounded-xl p-5">
          <h3 className="font-heading font-semibold mb-3 flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary" /> Recent Visitors
          </h3>
          <div className="space-y-2">
            {visitors.slice(0, 5).map((v: Visitor) => (
              <div key={v.id} className="text-sm border-b border-border/30 pb-2 flex items-center gap-2">
                {v.device_type === "mobile" ? <Smartphone className="w-3 h-3" /> :
                 v.device_type === "tablet" ? <Tablet className="w-3 h-3" /> :
                 <Monitor className="w-3 h-3" />}
                <span className="text-muted-foreground font-mono text-xs">{v.ip_address}</span>
                <span className="text-foreground">{v.page_path}</span>
                <span className="text-muted-foreground text-xs ml-auto">{v.duration_seconds}s</span>
              </div>
            ))}
            {visitors.length === 0 && <p className="text-sm text-muted-foreground">No visitors tracked yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Guestbook Tab ───
const GuestbookTab = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<"created_at" | "name">("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editMessage, setEditMessage] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ type: "single"; id: string } | { type: "bulk" } | null>(null);
  const [filterPeriod, setFilterPeriod] = useState("all");
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["admin-guestbook"],
    queryFn: () => adminApi("guestbook_list"),
  });

  const entries: GuestbookEntry[] = data?.entries || [];

  const filteredEntries = useMemo(() => {
    let result = [...entries];
    if (filterPeriod !== "all") {
      const cutoff = new Date(Date.now() - parseInt(filterPeriod) * 86400000);
      result = result.filter((e) => new Date(e.created_at) >= cutoff);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((e) => e.name.toLowerCase().includes(q) || e.message.toLowerCase().includes(q));
    }
    result.sort((a, b) => {
      let cmp = sortField === "name" ? a.name.localeCompare(b.name) : new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sortOrder === "asc" ? cmp : -cmp;
    });
    return result;
  }, [entries, searchQuery, sortField, sortOrder, filterPeriod]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / ITEMS_PER_PAGE));
  const paginatedEntries = filteredEntries.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectedIds((prev) =>
      prev.size === paginatedEntries.length ? new Set() : new Set(paginatedEntries.map((e) => e.id))
    );
  }, [paginatedEntries]);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi("guestbook_delete", { id }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-guestbook"] }); toast.success("Deleted"); },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => { await Promise.all(ids.map((id) => adminApi("guestbook_delete", { id }))); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-guestbook"] }); setSelectedIds(new Set()); toast.success("Deleted"); },
  });

  const updateMutation = useMutation({
    mutationFn: (p: { id: string; name: string; message: string }) => adminApi("guestbook_update", p),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-guestbook"] }); setEditingId(null); toast.success("Updated"); },
  });

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === "single") deleteMutation.mutate(deleteTarget.id);
    else bulkDeleteMutation.mutate(Array.from(selectedIds));
    setDeleteTarget(null);
  };

  const exportCSV = () => {
    const header = "Name,Message,Date\n";
    const rows = filteredEntries.map((e) => `"${e.name.replace(/"/g, '""')}","${e.message.replace(/"/g, '""')}","${new Date(e.created_at).toISOString()}"`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `guestbook-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const timeAgo = (d: string) => {
    const diff = Date.now() - new Date(d).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="glass-card rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search..." value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="pl-10 bg-background/50 border-primary/20" />
          </div>
          <div className="flex gap-2">
            <Select value={filterPeriod} onValueChange={(v) => { setFilterPeriod(v); setCurrentPage(1); }}>
              <SelectTrigger className="w-[130px] bg-background/50 border-primary/20"><Filter className="w-3 h-3 mr-1" /><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="1">Today</SelectItem>
                <SelectItem value="7">This Week</SelectItem>
                <SelectItem value="30">This Month</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortField} onValueChange={(v) => { setSortField(v as "created_at" | "name"); setCurrentPage(1); }}>
              <SelectTrigger className="w-[120px] bg-background/50 border-primary/20"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="created_at">By Date</SelectItem>
                <SelectItem value="name">By Name</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={() => setSortOrder((o) => o === "asc" ? "desc" : "asc")} className="border-primary/20">
              {sortOrder === "asc" ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
            </Button>
          </div>
        </div>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={toggleSelectAll} className="gap-1">
              {selectedIds.size === paginatedEntries.length && paginatedEntries.length > 0 ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
              {selectedIds.size > 0 ? `${selectedIds.size} selected` : "Select all"}
            </Button>
            {selectedIds.size > 0 && (
              <Button variant="destructive" size="sm" className="gap-1" onClick={() => setDeleteTarget({ type: "bulk" })}>
                <Trash2 className="w-3.5 h-3.5" /> Delete {selectedIds.size}
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{filteredEntries.length} results</span>
            <Button variant="outline" size="sm" onClick={exportCSV} className="gap-1 border-primary/20">
              <Download className="w-3.5 h-3.5" /> CSV
            </Button>
            <Button variant="ghost" size="sm" onClick={() => queryClient.invalidateQueries({ queryKey: ["admin-guestbook"] })} disabled={isFetching}>
              <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
      </div>

      {/* Entries */}
      {isLoading ? (
        <div className="text-center py-16"><RefreshCw className="w-8 h-8 text-primary/40 mx-auto animate-spin" /></div>
      ) : filteredEntries.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl">
          <MessageCircle className="w-12 h-12 text-primary/30 mx-auto mb-4" />
          <p className="text-muted-foreground">{searchQuery ? "No entries match your search." : "No guestbook entries yet."}</p>
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {paginatedEntries.map((entry, index) => (
              <motion.div key={entry.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -100 }} transition={{ delay: index * 0.02 }}
                className={`glass-card rounded-xl p-4 transition-colors ${selectedIds.has(entry.id) ? "ring-2 ring-primary/30 bg-primary/5" : ""}`}>
                {editingId === entry.id ? (
                  <div className="space-y-3">
                    <Input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Name" maxLength={50} className="bg-background/50 border-primary/20" />
                    <Textarea value={editMessage} onChange={(e) => setEditMessage(e.target.value)} placeholder="Message" maxLength={280} className="bg-background/50 border-primary/20 resize-none" rows={3} />
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{editMessage.length}/280</span>
                      <div className="flex gap-2">
                        <Button size="sm" disabled={updateMutation.isPending || !editName.trim() || !editMessage.trim()}
                          onClick={() => updateMutation.mutate({ id: entry.id, name: editName, message: editMessage })}>
                          <Check className="w-3 h-3 mr-1" /> Save
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}><X className="w-3 h-3" /></Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <button onClick={() => toggleSelect(entry.id)} className="mt-1 flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors">
                      {selectedIds.has(entry.id) ? <CheckSquare className="w-4 h-4 text-primary" /> : <Square className="w-4 h-4" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className="font-heading font-medium text-primary text-sm">{entry.name}</p>
                        <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" />{timeAgo(entry.created_at)}</span>
                      </div>
                      <p className="text-foreground text-sm leading-relaxed">{entry.message}</p>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setEditingId(entry.id); setEditName(entry.name); setEditMessage(entry.message); }}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteTarget({ type: "single", id: entry.id })}>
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)} className="border-primary/20">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</span>
          <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)} className="border-primary/20">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Delete Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-destructive" /> Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.type === "bulk" ? `Delete ${selectedIds.size} entries? This cannot be undone.` : "Delete this entry? This cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

// ─── Analytics Tab ───
const AnalyticsTab = () => {
  const [filterPeriod, setFilterPeriod] = useState("all");
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: () => adminApi("analytics_overview"),
  });

  const visitors: Visitor[] = data?.visitors || [];

  const filtered = useMemo(() => {
    if (filterPeriod === "all") return visitors;
    const cutoff = new Date(Date.now() - parseInt(filterPeriod) * 86400000);
    return visitors.filter((v) => new Date(v.created_at) >= cutoff);
  }, [visitors, filterPeriod]);

  const uniqueIPs = new Set(filtered.map((v) => v.ip_address)).size;
  const uniqueSessions = new Set(filtered.map((v) => v.session_id)).size;
  const avgDuration = filtered.length ? Math.round(filtered.reduce((s, v) => s + v.duration_seconds, 0) / filtered.length) : 0;
  const avgScroll = filtered.length ? Math.round(filtered.reduce((s, v) => s + v.scroll_depth, 0) / filtered.length) : 0;

  const deviceCounts = filtered.reduce((acc, v) => {
    acc[v.device_type] = (acc[v.device_type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pageCounts = filtered.reduce((acc, v) => {
    acc[v.page_path] = (acc[v.page_path] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topPages = Object.entries(pageCounts).sort((a, b) => b[1] - a[1]).slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Select value={filterPeriod} onValueChange={setFilterPeriod}>
          <SelectTrigger className="w-[140px] bg-background/50 border-primary/20"><Filter className="w-3 h-3 mr-1" /><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="1">Today</SelectItem>
            <SelectItem value="7">This Week</SelectItem>
            <SelectItem value="30">This Month</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="ghost" size="sm" onClick={() => queryClient.invalidateQueries({ queryKey: ["admin-analytics"] })} disabled={isFetching}>
          <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-16"><RefreshCw className="w-8 h-8 text-primary/40 mx-auto animate-spin" /></div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Page Views", value: filtered.length, icon: Eye },
              { label: "Unique IPs", value: uniqueIPs, icon: Globe },
              { label: "Sessions", value: uniqueSessions, icon: Users },
              { label: "Avg Duration", value: `${avgDuration}s`, icon: Clock },
            ].map((s) => (
              <div key={s.label} className="glass-card rounded-xl p-4 text-center">
                <s.icon className="w-5 h-5 mx-auto mb-2 text-primary" />
                <p className="font-heading text-2xl font-semibold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Devices */}
            <div className="glass-card rounded-xl p-5">
              <h3 className="font-heading font-semibold mb-3 flex items-center gap-2"><Monitor className="w-4 h-4 text-primary" /> Devices</h3>
              <div className="space-y-2">
                {Object.entries(deviceCounts).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 capitalize">
                      {type === "mobile" ? <Smartphone className="w-3 h-3" /> : type === "tablet" ? <Tablet className="w-3 h-3" /> : <Monitor className="w-3 h-3" />}
                      {type}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${(count / filtered.length) * 100}%` }} />
                      </div>
                      <span className="text-muted-foreground w-10 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Pages */}
            <div className="glass-card rounded-xl p-5">
              <h3 className="font-heading font-semibold mb-3 flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /> Top Pages</h3>
              <div className="space-y-2">
                {topPages.map(([path, count]) => (
                  <div key={path} className="flex items-center justify-between text-sm">
                    <span className="font-mono text-xs truncate max-w-[60%]">{path}</span>
                    <span className="text-muted-foreground">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Visitors Table */}
          <div className="glass-card rounded-xl p-5">
            <h3 className="font-heading font-semibold mb-3">Recent Visitors</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground border-b border-border/50">
                    <th className="pb-2 pr-3">IP</th>
                    <th className="pb-2 pr-3">Page</th>
                    <th className="pb-2 pr-3">Device</th>
                    <th className="pb-2 pr-3">Duration</th>
                    <th className="pb-2 pr-3">Scroll</th>
                    <th className="pb-2 pr-3">Referrer</th>
                    <th className="pb-2">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, 50).map((v) => (
                    <tr key={v.id} className="border-b border-border/20">
                      <td className="py-2 pr-3 font-mono text-xs">{v.ip_address}</td>
                      <td className="py-2 pr-3 font-mono text-xs">{v.page_path}</td>
                      <td className="py-2 pr-3 capitalize">{v.device_type}</td>
                      <td className="py-2 pr-3">{v.duration_seconds}s</td>
                      <td className="py-2 pr-3">{v.scroll_depth}%</td>
                      <td className="py-2 pr-3 text-xs truncate max-w-[150px]">{v.referrer || "Direct"}</td>
                      <td className="py-2 text-xs text-muted-foreground">{new Date(v.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// ─── Newsletter Tab ───
const NewsletterTab = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-newsletter"],
    queryFn: () => adminApi("newsletter_subscribers"),
  });

  const subscribers = data?.subscribers || [];

  return (
    <div className="space-y-4">
      <div className="glass-card rounded-xl p-5">
        <h3 className="font-heading font-semibold mb-1 flex items-center gap-2"><Mail className="w-4 h-4 text-primary" /> Newsletter Subscribers</h3>
        <p className="text-sm text-muted-foreground mb-4">Managed via Buttondown</p>

        {isLoading ? (
          <div className="text-center py-8"><RefreshCw className="w-6 h-6 text-primary/40 mx-auto animate-spin" /></div>
        ) : subscribers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No subscribers yet or unable to fetch from newsletter service.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border/50">
                  <th className="pb-2 pr-3">Email</th>
                  <th className="pb-2 pr-3">Status</th>
                  <th className="pb-2">Subscribed</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((s: { id?: string; email_address?: string; subscriber_type?: string; creation_date?: string }, i: number) => (
                  <tr key={s.id || i} className="border-b border-border/20">
                    <td className="py-2 pr-3">{s.email_address}</td>
                    <td className="py-2 pr-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${s.subscriber_type === "regular" ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                        {s.subscriber_type || "unknown"}
                      </span>
                    </td>
                    <td className="py-2 text-xs text-muted-foreground">{s.creation_date ? new Date(s.creation_date).toLocaleDateString() : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Content Tab ───
const ContentTab = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingContent, setEditingContent] = useState<ContentItem | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [body, setBody] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [contentType, setContentType] = useState("post");
  const [published, setPublished] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-content"],
    queryFn: () => adminApi("content_list"),
  });

  const content: ContentItem[] = data?.content || [];

  const createMutation = useMutation({
    mutationFn: (p: Record<string, unknown>) => adminApi("content_create", p),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-content"] }); resetForm(); toast.success("Created"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateMutation = useMutation({
    mutationFn: (p: Record<string, unknown>) => adminApi("content_update", p),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-content"] }); resetForm(); toast.success("Updated"); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi("content_delete", { id }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-content"] }); toast.success("Deleted"); },
  });

  const resetForm = () => {
    setShowForm(false);
    setEditingContent(null);
    setTitle(""); setSlug(""); setBody(""); setExcerpt(""); setContentType("post"); setPublished(false);
  };

  const startEdit = (item: ContentItem) => {
    setEditingContent(item);
    setTitle(item.title); setSlug(item.slug); setBody(item.body); setExcerpt(item.excerpt);
    setContentType(item.content_type); setPublished(item.published);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { title, slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), body, excerpt, content_type: contentType, published };
    if (editingContent) {
      updateMutation.mutate({ ...payload, id: editingContent.id });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-semibold">Content Management</h3>
        <Button size="sm" onClick={() => { resetForm(); setShowForm(true); }} className="gap-1"><Plus className="w-4 h-4" /> New Content</Button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Input placeholder="Title" value={title} onChange={(e) => { setTitle(e.target.value); if (!editingContent) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-")); }}
                className="bg-background/50 border-primary/20" required />
              <Input placeholder="Slug" value={slug} onChange={(e) => setSlug(e.target.value)} className="bg-background/50 border-primary/20 font-mono text-sm" />
            </div>
            <Input placeholder="Excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="bg-background/50 border-primary/20" />
            <Textarea placeholder="Body (markdown supported)" value={body} onChange={(e) => setBody(e.target.value)} className="bg-background/50 border-primary/20 min-h-[200px] font-mono text-sm" />
            <div className="flex items-center gap-4 flex-wrap">
              <Select value={contentType} onValueChange={setContentType}>
                <SelectTrigger className="w-[120px] bg-background/50 border-primary/20"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="post">Post</SelectItem>
                  <SelectItem value="page">Page</SelectItem>
                  <SelectItem value="snippet">Snippet</SelectItem>
                </SelectContent>
              </Select>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="rounded" />
                Published
              </label>
              <div className="ml-auto flex gap-2">
                <Button type="button" variant="ghost" onClick={resetForm}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingContent ? "Update" : "Create"}
                </Button>
              </div>
            </div>
          </form>
        </motion.div>
      )}

      {isLoading ? (
        <div className="text-center py-16"><RefreshCw className="w-6 h-6 text-primary/40 mx-auto animate-spin" /></div>
      ) : content.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl">
          <FileText className="w-12 h-12 text-primary/30 mx-auto mb-4" />
          <p className="text-muted-foreground">No content yet. Create your first post!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {content.map((item) => (
            <div key={item.id} className="glass-card rounded-xl p-4 flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${item.published ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                    {item.published ? "Published" : "Draft"}
                  </span>
                  <span className="text-xs text-muted-foreground capitalize">{item.content_type}</span>
                </div>
                <p className="font-heading font-medium">{item.title}</p>
                <p className="text-xs text-muted-foreground font-mono">/{item.slug}</p>
              </div>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => startEdit(item)}><Pencil className="w-3.5 h-3.5" /></Button>
                <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => deleteMutation.mutate(item.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Users Tab ───
const UsersTab = ({ isSuperAdmin }: { isSuperAdmin: boolean }) => {
  const [showForm, setShowForm] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [makeSuperAdmin, setMakeSuperAdmin] = useState(false);
  const [privs, setPrivs] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => adminApi("users_list"),
  });

  const users: AdminUser[] = data?.users || [];

  const createMutation = useMutation({
    mutationFn: (p: Record<string, unknown>) => adminApi("users_create", p),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setShowForm(false); setEmail(""); setPassword(""); setDisplayName(""); setMakeSuperAdmin(false); setPrivs({});
      toast.success("Admin user created");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi("users_delete", { target_user_id: id }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-users"] }); toast.success("User deleted"); },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const privileges = Object.entries(privs)
      .filter(([, v]) => v !== "none")
      .map(([section, permission]) => ({ section, permission }));
    createMutation.mutate({
      email, password, display_name: displayName,
      is_super_admin: makeSuperAdmin,
      privileges,
    });
  };

  const togglePriv = (section: string, perm: string) => {
    setPrivs((prev) => ({ ...prev, [section]: prev[section] === perm ? "none" : perm }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-semibold">Admin Users</h3>
        {isSuperAdmin && (
          <Button size="sm" onClick={() => setShowForm(true)} className="gap-1"><UserPlus className="w-4 h-4" /> Create User</Button>
        )}
      </div>

      {showForm && isSuperAdmin && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-5">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-background/50 border-primary/20" required />
              <Input type="password" placeholder="Password (min 8 chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="bg-background/50 border-primary/20" required minLength={8} />
              <Input placeholder="Display Name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="bg-background/50 border-primary/20" required />
            </div>

            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={makeSuperAdmin} onChange={(e) => setMakeSuperAdmin(e.target.checked)} className="rounded" />
              <Crown className="w-3 h-3 text-primary" /> Super Admin (full access to everything)
            </label>

            {!makeSuperAdmin && (
              <div>
                <p className="text-sm font-medium mb-2">Section Privileges</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {SECTIONS.map((section) => (
                    <div key={section} className="flex items-center gap-2 p-2 rounded-lg bg-background/50">
                      <span className="text-sm capitalize flex-1">{section}</span>
                      {PERMISSIONS.map((perm) => (
                        <button
                          key={perm}
                          type="button"
                          onClick={() => togglePriv(section, perm)}
                          className={`text-xs px-2 py-1 rounded-md transition-colors ${
                            privs[section] === perm
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground hover:bg-muted/80"
                          }`}
                        >
                          {perm}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending}>{createMutation.isPending ? "Creating..." : "Create User"}</Button>
            </div>
          </form>
        </motion.div>
      )}

      {isLoading ? (
        <div className="text-center py-16"><RefreshCw className="w-6 h-6 text-primary/40 mx-auto animate-spin" /></div>
      ) : users.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl">
          <Users className="w-12 h-12 text-primary/30 mx-auto mb-4" />
          <p className="text-muted-foreground">No admin users yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {users.map((user) => (
            <div key={user.id} className="glass-card rounded-xl p-4">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-heading font-medium">{user.display_name}</p>
                    {user.is_super_admin && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Crown className="w-3 h-3" /> Super
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  {user.privileges.length > 0 && (
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {user.privileges.map((p) => (
                        <span key={p.section} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full capitalize">
                          {p.section}: {p.permission}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {isSuperAdmin && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => setDeleteTarget(user.user_id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-destructive" /> Delete Admin User</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete this admin user and revoke their access. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (deleteTarget) { deleteMutation.mutate(deleteTarget); setDeleteTarget(null); } }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Admin;
