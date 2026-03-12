import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, RefreshCw, Globe, Monitor, Smartphone, Tablet,
  MapPin, Clock, Camera, Mic, MessageCircle, Eye,
  Users, Video, Image, Play, ChevronDown, ChevronUp,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

async function adminApi(action: string, body: Record<string, unknown> = {}) {
  const { supabase } = await import("@/integrations/supabase/client");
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

interface VisitorVisit {
  id: string;
  session_id: string;
  ip_address: string;
  device_type: string;
  browser_name?: string;
  os_name?: string;
  city?: string;
  country?: string;
  page_path: string;
  duration_seconds?: number;
  scroll_depth?: number;
  created_at: string;
  video_url?: string;
  photo_url?: string;
  audio_url?: string;
  video_signed_url?: string;
  photo_signed_url?: string;
  audio_signed_url?: string;
  language?: string;
  timezone?: string;
  device_model?: string;
  screen_width?: number;
  screen_height?: number;
  battery_level?: number;
  battery_charging?: boolean;
  connection_type?: string;
  permission_camera?: string;
  permission_microphone?: string;
  permission_location?: string;
}

interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  created_at: string;
}

interface VisitorProfile {
  ip: string;
  visits: VisitorVisit[];
  guestbook_entries: GuestbookEntry[];
  latest_visit: string;
  total_visits: number;
  has_media: boolean;
}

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

const DeviceIcon = ({ type }: { type: string }) => {
  if (type === "mobile") return <Smartphone className="w-4 h-4" />;
  if (type === "tablet") return <Tablet className="w-4 h-4" />;
  return <Monitor className="w-4 h-4" />;
};

export const VisitorProfilesTab = () => {
  const [search, setSearch] = useState("");
  const [expandedIp, setExpandedIp] = useState<string | null>(null);
  const [mediaFilter, setMediaFilter] = useState<"all" | "media" | "guestbook">("all");
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["admin-visitor-profiles"],
    queryFn: () => adminApi("visitor_profiles"),
  });

  const profiles: VisitorProfile[] = data?.profiles || [];

  const filtered = profiles.filter((p) => {
    if (mediaFilter === "media" && !p.has_media) return false;
    if (mediaFilter === "guestbook" && p.guestbook_entries.length === 0) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchIp = p.ip.toLowerCase().includes(q);
      const matchCity = p.visits.some((v) => v.city?.toLowerCase().includes(q) || v.country?.toLowerCase().includes(q));
      const matchName = p.guestbook_entries.some((e) => e.name.toLowerCase().includes(q));
      return matchIp || matchCity || matchName;
    }
    return true;
  });

  const withMedia = profiles.filter((p) => p.has_media).length;
  const withGuestbook = profiles.filter((p) => p.guestbook_entries.length > 0).length;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Unique Visitors", value: profiles.length, icon: Users },
          { label: "With Media", value: withMedia, icon: Video },
          { label: "With Guestbook", value: withGuestbook, icon: MessageCircle },
          { label: "Total Visits", value: profiles.reduce((s, p) => s + p.total_visits, 0), icon: Eye },
        ].map((s) => (
          <div key={s.label} className="glass-card rounded-xl p-4 text-center">
            <s.icon className="w-5 h-5 mx-auto mb-2 text-primary" />
            <p className="font-heading text-2xl font-semibold">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2">
          {(["all", "media", "guestbook"] as const).map((f) => (
            <button key={f} onClick={() => setMediaFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                mediaFilter === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}>
              {f === "all" ? "All" : f === "media" ? "📹 Has Media" : "💬 Has Guestbook"}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-center">
          <Input placeholder="Search IP, city, name..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-48 bg-background/50 border-primary/20 text-sm" />
          <Button variant="ghost" size="sm" onClick={() => queryClient.invalidateQueries({ queryKey: ["admin-visitor-profiles"] })} disabled={isFetching}>
            <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">{filtered.length} visitor profiles</p>

      {/* Profiles List */}
      {isLoading ? (
        <div className="text-center py-16"><RefreshCw className="w-8 h-8 text-primary/40 mx-auto animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl">
          <Users className="w-12 h-12 text-primary/30 mx-auto mb-4" />
          <p className="text-muted-foreground">No visitor profiles match your filters.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.slice(0, 50).map((profile) => {
              const latestVisit = profile.visits[0];
              const isExpanded = expandedIp === profile.ip;
              const name = profile.guestbook_entries[0]?.name;

              return (
                <motion.div key={profile.ip} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="glass-card rounded-xl overflow-hidden">
                  {/* Card Header */}
                  <button onClick={() => setExpandedIp(isExpanded ? null : profile.ip)}
                    className="w-full p-4 text-left flex items-center gap-3 hover:bg-primary/5 transition-colors">
                    {/* Avatar / Name */}
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      {name ? (
                        <span className="text-primary font-semibold text-sm">{name[0].toUpperCase()}</span>
                      ) : (
                        <Users className="w-5 h-5 text-primary/60" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {name && <span className="font-heading font-semibold text-sm text-primary">{name}</span>}
                        <span className="font-mono text-xs text-muted-foreground">{profile.ip}</span>
                        {profile.has_media && <span className="text-xs bg-accent/20 text-accent-foreground px-1.5 py-0.5 rounded">📹 Media</span>}
                        {profile.guestbook_entries.length > 0 && <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded">💬 {profile.guestbook_entries.length}</span>}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                        <span className="flex items-center gap-1">
                          <DeviceIcon type={latestVisit?.device_type || ""} />
                          {latestVisit?.browser_name} / {latestVisit?.os_name}
                        </span>
                        {(latestVisit?.city || latestVisit?.country) && (
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{latestVisit.city}{latestVisit.city && latestVisit.country ? ", " : ""}{latestVisit.country}</span>
                        )}
                        <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{profile.total_visits} visits</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{timeAgo(profile.latest_visit)}</span>
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </button>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="border-t border-border/30 p-4 space-y-4">

                      {/* Guestbook Entries */}
                      {profile.guestbook_entries.length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                            <MessageCircle className="w-3 h-3" /> Guestbook Entries
                          </h4>
                          <div className="space-y-2">
                            {profile.guestbook_entries.map((e) => (
                              <div key={e.id} className="bg-muted/30 rounded-lg p-3 text-sm">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium text-primary">{e.name}</span>
                                  <span className="text-xs text-muted-foreground">{timeAgo(e.created_at)}</span>
                                </div>
                                <p className="text-foreground">{e.message}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Media */}
                      {profile.has_media && (
                        <div>
                          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                            <Camera className="w-3 h-3" /> Captured Media
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                            {profile.visits.filter((v) => v.video_signed_url || v.photo_signed_url || v.audio_signed_url).map((v) => (
                              <div key={v.id} className="bg-muted/30 rounded-lg p-3 space-y-2">
                                <div className="text-xs text-muted-foreground">{timeAgo(v.created_at)}</div>
                                {v.video_signed_url && (
                                  <div>
                                    <div className="flex items-center gap-1 text-xs font-medium mb-1"><Video className="w-3 h-3" /> Video</div>
                                    <video controls className="w-full rounded-md bg-black" preload="metadata" style={{ maxHeight: 200 }}>
                                      <source src={v.video_signed_url} type="video/webm" />
                                    </video>
                                  </div>
                                )}
                                {v.photo_signed_url && (
                                  <div>
                                    <div className="flex items-center gap-1 text-xs font-medium mb-1"><Image className="w-3 h-3" /> Photo</div>
                                    <img src={v.photo_signed_url} alt="Visitor capture" className="w-full rounded-md object-cover" style={{ maxHeight: 200 }} />
                                  </div>
                                )}
                                {v.audio_signed_url && (
                                  <div>
                                    <div className="flex items-center gap-1 text-xs font-medium mb-1"><Mic className="w-3 h-3" /> Audio</div>
                                    <audio controls className="w-full" preload="metadata">
                                      <source src={v.audio_signed_url} type="audio/webm" />
                                    </audio>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Visit History */}
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                          <Eye className="w-3 h-3" /> Visit History ({profile.total_visits})
                        </h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="text-left text-muted-foreground border-b border-border/30">
                                <th className="pb-1.5 pr-3">Page</th>
                                <th className="pb-1.5 pr-3">Device</th>
                                <th className="pb-1.5 pr-3">Duration</th>
                                <th className="pb-1.5 pr-3">Scroll</th>
                                <th className="pb-1.5">When</th>
                              </tr>
                            </thead>
                            <tbody>
                              {profile.visits.slice(0, 20).map((v) => (
                                <tr key={v.id} className="border-b border-border/10">
                                  <td className="py-1.5 pr-3 font-mono">{v.page_path}</td>
                                  <td className="py-1.5 pr-3 capitalize flex items-center gap-1"><DeviceIcon type={v.device_type || ""} />{v.device_type}</td>
                                  <td className="py-1.5 pr-3">{v.duration_seconds || 0}s</td>
                                  <td className="py-1.5 pr-3">{v.scroll_depth || 0}%</td>
                                  <td className="py-1.5 text-muted-foreground">{timeAgo(v.created_at)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
