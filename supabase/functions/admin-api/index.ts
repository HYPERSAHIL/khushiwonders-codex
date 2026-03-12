import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function unauthorized() {
  return new Response(JSON.stringify({ error: "Unauthorized" }),
    { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
function forbidden() {
  return new Response(JSON.stringify({ error: "Insufficient privileges" }),
    { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
function ok(data: unknown) {
  return new Response(JSON.stringify(data),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
function badRequest(msg: string) {
  return new Response(JSON.stringify({ error: msg }),
    { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return unauthorized();

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) return unauthorized();

    const userId = claimsData.claims.sub as string;

    const supabase = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const body = await req.json();
    const { action } = body;

    const { data: profile } = await supabase
      .from("admin_profiles").select("*").eq("user_id", userId).single();
    if (!profile) return unauthorized();

    const isSuperAdmin = profile.is_super_admin;

    async function hasPrivilege(section: string, minPerm: string): Promise<boolean> {
      if (isSuperAdmin) return true;
      const { data } = await supabase.from("admin_privileges")
        .select("permission").eq("user_id", userId).eq("section", section).single();
      if (!data) return false;
      if (minPerm === "view") return true;
      if (minPerm === "edit") return data.permission === "edit" || data.permission === "manage";
      if (minPerm === "manage") return data.permission === "manage";
      return false;
    }

    async function logActivity(act: string, section?: string, targetId?: string, targetLabel?: string, details?: Record<string, unknown>) {
      const forwardedFor = req.headers.get("x-forwarded-for")?.split(",");
      const ip = forwardedFor?.at(-1)?.trim() || "unknown";
      try {
        await supabase.from("activity_log").insert({
          user_id: userId, action: act, section, target_id: targetId,
          target_label: targetLabel, details: details || {}, ip_address: ip,
        });
      } catch (_) { /* ignore logging errors */ }
    }

    // ─── PROFILE ───
    if (action === "get_profile") {
      const { data: privs } = await supabase.from("admin_privileges")
        .select("section, permission").eq("user_id", userId);
      await logActivity("login", undefined, undefined, profile.display_name);
      return ok({ profile, privileges: privs || [] });
    }

    // ─── GUESTBOOK ───
    if (action === "guestbook_list") {
      if (!(await hasPrivilege("guestbook", "view"))) return forbidden();
      const { data, error } = await supabase.from("guestbook")
        .select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return ok({ entries: data });
    }
    if (action === "guestbook_delete") {
      if (!(await hasPrivilege("guestbook", "edit"))) return forbidden();
      const { error } = await supabase.from("guestbook").delete().eq("id", body.id);
      if (error) throw error;
      await logActivity("delete", "guestbook", body.id);
      return ok({ success: true });
    }
    if (action === "guestbook_update") {
      if (!(await hasPrivilege("guestbook", "edit"))) return forbidden();
      const updates: Record<string, string> = {};
      if (body.name) updates.name = String(body.name).slice(0, 50);
      if (body.message) updates.message = String(body.message).slice(0, 280);
      const { error } = await supabase.from("guestbook").update(updates).eq("id", body.id);
      if (error) throw error;
      await logActivity("update", "guestbook", body.id);
      return ok({ success: true });
    }

    // ─── ANALYTICS ───
    if (action === "analytics_overview") {
      if (!(await hasPrivilege("analytics", "view"))) return forbidden();
      const { data, error } = await supabase.from("site_visitors")
        .select("*").order("created_at", { ascending: false }).limit(1000);
      if (error) throw error;
      return ok({ visitors: data });
    }

    // ─── USER MANAGEMENT ───
    if (action === "users_list") {
      if (!(await hasPrivilege("users", "view"))) return forbidden();
      const { data: profiles } = await supabase.from("admin_profiles")
        .select("*").order("created_at", { ascending: false });
      const userIds = (profiles || []).map((p: { user_id: string }) => p.user_id);
      const { data: allPrivs } = await supabase.from("admin_privileges")
        .select("*").in("user_id", userIds);
      const usersWithEmails = [];
      for (const p of profiles || []) {
        const { data: authData } = await supabase.auth.admin.getUserById(p.user_id);
        usersWithEmails.push({
          ...p, email: authData?.user?.email || "unknown",
          privileges: (allPrivs || []).filter((pr: { user_id: string }) => pr.user_id === p.user_id),
        });
      }
      return ok({ users: usersWithEmails });
    }
    if (action === "users_create") {
      if (!isSuperAdmin) return forbidden();
      const { email, password, display_name, privileges, is_super_admin: makeSuper } = body;
      if (!email || !password || !display_name) return badRequest("Email, password, and display name are required");
      if (String(password).length < 8) return badRequest("Password must be at least 8 characters");
      const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
        email: String(email).trim(), password: String(password), email_confirm: true,
      });
      if (authError) return badRequest(authError.message);
      const { error: profileError } = await supabase.from("admin_profiles").insert({
        user_id: authUser.user.id, display_name: String(display_name).trim().slice(0, 100), is_super_admin: makeSuper === true,
      });
      if (profileError) { await supabase.auth.admin.deleteUser(authUser.user.id); throw profileError; }
      if (privileges && Array.isArray(privileges)) {
        const privRows = privileges.filter((p: { section: string; permission: string }) => p.section && p.permission)
          .map((p: { section: string; permission: string }) => ({ user_id: authUser.user.id, section: p.section, permission: p.permission }));
        if (privRows.length > 0) await supabase.from("admin_privileges").insert(privRows);
      }
      await logActivity("create_user", "users", authUser.user.id, email);
      return ok({ success: true, user_id: authUser.user.id });
    }
    if (action === "users_update") {
      if (!isSuperAdmin) return forbidden();
      const { target_user_id, display_name, privileges, is_super_admin: makeSuper } = body;
      if (!target_user_id) return badRequest("target_user_id is required");
      if (display_name !== undefined) await supabase.from("admin_profiles").update({ display_name: String(display_name).trim().slice(0, 100) }).eq("user_id", target_user_id);
      if (makeSuper !== undefined) await supabase.from("admin_profiles").update({ is_super_admin: makeSuper === true }).eq("user_id", target_user_id);
      if (privileges && Array.isArray(privileges)) {
        await supabase.from("admin_privileges").delete().eq("user_id", target_user_id);
        const privRows = privileges.filter((p: { section: string; permission: string }) => p.section && p.permission)
          .map((p: { section: string; permission: string }) => ({ user_id: target_user_id, section: p.section, permission: p.permission }));
        if (privRows.length > 0) await supabase.from("admin_privileges").insert(privRows);
      }
      await logActivity("update_user", "users", target_user_id, display_name);
      return ok({ success: true });
    }
    if (action === "users_delete") {
      if (!isSuperAdmin) return forbidden();
      const { target_user_id } = body;
      if (!target_user_id) return badRequest("target_user_id is required");
      if (target_user_id === userId) return badRequest("Cannot delete yourself");
      await supabase.from("admin_privileges").delete().eq("user_id", target_user_id);
      await supabase.from("admin_profiles").delete().eq("user_id", target_user_id);
      await supabase.auth.admin.deleteUser(target_user_id);
      await logActivity("delete_user", "users", target_user_id);
      return ok({ success: true });
    }

    // ─── CONTENT (CMS) ───
    if (action === "content_list") {
      if (!(await hasPrivilege("content", "view"))) return forbidden();
      const { data, error } = await supabase.from("site_content")
        .select("*").order("created_at", { ascending: false });
      if (error) throw error;
      // Get tags for all content
      const contentIds = (data || []).map((c: { id: string }) => c.id);
      const { data: tagRelations } = await supabase.from("content_tag_relations")
        .select("content_id, tag_id, content_tags(id, name, slug, color)").in("content_id", contentIds);
      return ok({ content: data, tagRelations: tagRelations || [] });
    }
    if (action === "content_create") {
      if (!(await hasPrivilege("content", "edit"))) return forbidden();
      const { title, slug, body: contentBody, excerpt, content_type, published, cover_image, metadata, meta_title, meta_description, og_image, scheduled_at, tags } = body;
      if (!title || !slug) return badRequest("Title and slug are required");
      const { data, error } = await supabase.from("site_content").insert({
        title: String(title).trim().slice(0, 255),
        slug: String(slug).trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 255),
        body: String(contentBody || ""),
        excerpt: String(excerpt || "").slice(0, 500),
        content_type: String(content_type || "post").slice(0, 50),
        published: published === true,
        cover_image: String(cover_image || "").slice(0, 500),
        metadata: metadata || {},
        author_id: userId,
        meta_title: String(meta_title || "").slice(0, 255),
        meta_description: String(meta_description || "").slice(0, 500),
        og_image: String(og_image || "").slice(0, 500),
        scheduled_at: scheduled_at || null,
      }).select().single();
      if (error) throw error;
      // Save version
      await supabase.from("content_versions").insert({
        content_id: data.id, version: 1, title: data.title, body: data.body, excerpt: data.excerpt, changed_by: userId,
      });
      // Save tags
      if (tags && Array.isArray(tags) && tags.length > 0) {
        const tagRows = tags.map((tagId: string) => ({ content_id: data.id, tag_id: tagId }));
        await supabase.from("content_tag_relations").insert(tagRows);
      }
      await logActivity("create_content", "content", data.id, title);
      return ok({ success: true, content: data });
    }
    if (action === "content_update") {
      if (!(await hasPrivilege("content", "edit"))) return forbidden();
      const updates: Record<string, unknown> = {};
      if (body.title !== undefined) updates.title = String(body.title).trim().slice(0, 255);
      if (body.slug !== undefined) updates.slug = String(body.slug).trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 255);
      if (body.body !== undefined) updates.body = String(body.body);
      if (body.excerpt !== undefined) updates.excerpt = String(body.excerpt).slice(0, 500);
      if (body.published !== undefined) updates.published = body.published === true;
      if (body.cover_image !== undefined) updates.cover_image = String(body.cover_image).slice(0, 500);
      if (body.metadata !== undefined) updates.metadata = body.metadata;
      if (body.meta_title !== undefined) updates.meta_title = String(body.meta_title).slice(0, 255);
      if (body.meta_description !== undefined) updates.meta_description = String(body.meta_description).slice(0, 500);
      if (body.og_image !== undefined) updates.og_image = String(body.og_image).slice(0, 500);
      if (body.scheduled_at !== undefined) updates.scheduled_at = body.scheduled_at || null;
      updates.updated_at = new Date().toISOString();
      // Increment version
      const { data: current } = await supabase.from("site_content").select("version").eq("id", body.id).single();
      const newVersion = (current?.version || 0) + 1;
      updates.version = newVersion;
      const { error } = await supabase.from("site_content").update(updates).eq("id", body.id);
      if (error) throw error;
      // Save version history
      await supabase.from("content_versions").insert({
        content_id: body.id, version: newVersion, title: body.title || "", body: body.body || "", excerpt: body.excerpt || "", changed_by: userId,
      });
      // Update tags
      if (body.tags !== undefined && Array.isArray(body.tags)) {
        await supabase.from("content_tag_relations").delete().eq("content_id", body.id);
        if (body.tags.length > 0) {
          const tagRows = body.tags.map((tagId: string) => ({ content_id: body.id, tag_id: tagId }));
          await supabase.from("content_tag_relations").insert(tagRows);
        }
      }
      await logActivity("update_content", "content", body.id, body.title);
      return ok({ success: true });
    }
    if (action === "content_delete") {
      if (!(await hasPrivilege("content", "manage"))) return forbidden();
      const { error } = await supabase.from("site_content").delete().eq("id", body.id);
      if (error) throw error;
      await logActivity("delete_content", "content", body.id);
      return ok({ success: true });
    }

    // ─── TAGS ───
    if (action === "tags_list") {
      if (!(await hasPrivilege("content", "view"))) return forbidden();
      const { data, error } = await supabase.from("content_tags").select("*").order("name");
      if (error) throw error;
      return ok({ tags: data });
    }
    if (action === "tags_create") {
      if (!(await hasPrivilege("content", "edit"))) return forbidden();
      const { name, color } = body;
      if (!name) return badRequest("Name is required");
      const slug = String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const { data, error } = await supabase.from("content_tags").insert({
        name: String(name).trim().slice(0, 50), slug: slug.slice(0, 50), color: String(color || "#666666").slice(0, 20),
      }).select().single();
      if (error) throw error;
      await logActivity("create_tag", "content", data.id, name);
      return ok({ success: true, tag: data });
    }
    if (action === "tags_delete") {
      if (!(await hasPrivilege("content", "manage"))) return forbidden();
      const { error } = await supabase.from("content_tags").delete().eq("id", body.id);
      if (error) throw error;
      await logActivity("delete_tag", "content", body.id);
      return ok({ success: true });
    }

    // ─── ACTIVITY LOG ───
    if (action === "activity_log") {
      if (!(await hasPrivilege("analytics", "view"))) return forbidden();
      const { data, error } = await supabase.from("activity_log")
        .select("*").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      // Enrich with user names
      const userIds = [...new Set((data || []).map((a: { user_id: string }) => a.user_id))];
      const { data: profiles } = await supabase.from("admin_profiles").select("user_id, display_name").in("user_id", userIds);
      const nameMap: Record<string, string> = {};
      (profiles || []).forEach((p: { user_id: string; display_name: string }) => { nameMap[p.user_id] = p.display_name; });
      const enriched = (data || []).map((a: { user_id: string }) => ({ ...a, user_name: nameMap[a.user_id] || "Unknown" }));
      return ok({ activities: enriched });
    }

    // ─── SITE SETTINGS ───
    if (action === "settings_list") {
      if (!isSuperAdmin) return forbidden();
      const { data, error } = await supabase.from("site_settings").select("*").order("key");
      if (error) throw error;
      return ok({ settings: data });
    }
    if (action === "settings_upsert") {
      if (!isSuperAdmin) return forbidden();
      const { key, value } = body;
      if (!key) return badRequest("Key is required");
      const { error } = await supabase.from("site_settings").upsert({
        key: String(key).trim(), value: value ?? {}, updated_by: userId, updated_at: new Date().toISOString(),
      }, { onConflict: "key" });
      if (error) throw error;
      await logActivity("update_setting", "settings", key, key);
      return ok({ success: true });
    }

    // ─── NEWSLETTER ───
    if (action === "newsletter_subscribers") {
      if (!(await hasPrivilege("newsletter", "view"))) return forbidden();
      const apiKey = Deno.env.get("BUTTONDOWN_API_KEY");
      if (!apiKey) return badRequest("Newsletter service not configured");
      const res = await fetch("https://api.buttondown.com/v1/subscribers", {
        headers: { Authorization: `Token ${apiKey}` },
      });
      if (!res.ok) throw new Error("Failed to fetch subscribers");
      const data = await res.json();
      return ok({ subscribers: data.results || data });
    }

    // ─── MEDIA LIBRARY ───
    if (action === "media_list") {
      if (!(await hasPrivilege("content", "view"))) return forbidden();
      const { data, error } = await supabase.storage.from("media").list("", { limit: 500, sortBy: { column: "created_at", order: "desc" } });
      if (error) throw error;
      const files = (data || []).filter(f => f.name !== ".emptyFolderPlaceholder").map(f => ({
        ...f,
        url: `${supabaseUrl}/storage/v1/object/public/media/${f.name}`,
      }));
      return ok({ files });
    }
    if (action === "media_delete") {
      if (!(await hasPrivilege("content", "manage"))) return forbidden();
      const { path } = body;
      if (!path) return badRequest("Path is required");
      const { error } = await supabase.storage.from("media").remove([path]);
      if (error) throw error;
      await logActivity("delete_media", "content", path);
      return ok({ success: true });
    }

    // ─── CONTENT VERSIONS ───
    if (action === "content_versions") {
      if (!(await hasPrivilege("content", "view"))) return forbidden();
      const { content_id } = body;
      if (!content_id) return badRequest("content_id is required");
      const { data, error } = await supabase.from("content_versions")
        .select("*").eq("content_id", content_id).order("version", { ascending: false });
      if (error) throw error;
      return ok({ versions: data });
    }

    // ─── VISITOR PROFILES ───
    if (action === "visitor_profiles") {
      if (!(await hasPrivilege("analytics", "view"))) return forbidden();
      
      // Get all visitors with media
      const { data: visitors, error: vErr } = await supabase.from("site_visitors")
        .select("*").order("created_at", { ascending: false }).limit(1000);
      if (vErr) throw vErr;

      // Get guestbook entries with IPs
      const { data: guestbookEntries } = await supabase.from("guestbook")
        .select("*").order("created_at", { ascending: false });

      // Group visitors by IP
      const ipMap: Record<string, {
        ip: string;
        visits: typeof visitors;
        guestbook_entries: typeof guestbookEntries;
        latest_visit: string;
        total_visits: number;
        has_media: boolean;
      }> = {};

      for (const v of visitors || []) {
        const ip = v.ip_address || "unknown";
        if (!ipMap[ip]) {
          ipMap[ip] = { ip, visits: [], guestbook_entries: [], latest_visit: v.created_at, total_visits: 0, has_media: false };
        }
        ipMap[ip].visits.push(v);
        ipMap[ip].total_visits++;
        if (v.video_url || v.photo_url || v.audio_url) ipMap[ip].has_media = true;
      }

      // Link guestbook entries by IP
      for (const entry of guestbookEntries || []) {
        const ip = (entry as unknown as { ip_address?: string }).ip_address || "";
        if (ip && ipMap[ip]) {
          ipMap[ip].guestbook_entries.push(entry);
        }
      }

      // Generate signed URLs for media files
      const profiles = Object.values(ipMap).sort((a, b) => 
        new Date(b.latest_visit).getTime() - new Date(a.latest_visit).getTime()
      );

      // Get signed URLs for media (for the first 50 profiles that have media)
      const mediaProfiles = profiles.filter(p => p.has_media).slice(0, 50);
      for (const profile of mediaProfiles) {
        for (const visit of profile.visits) {
          const v = visit as unknown as Record<string, unknown>;
          if (v.video_url && typeof v.video_url === "string") {
            const { data: signed } = await supabase.storage.from("visitor-media")
              .createSignedUrl(v.video_url as string, 3600);
            v.video_signed_url = signed?.signedUrl || null;
          }
          if (v.photo_url && typeof v.photo_url === "string") {
            const { data: signed } = await supabase.storage.from("visitor-media")
              .createSignedUrl(v.photo_url as string, 3600);
            v.photo_signed_url = signed?.signedUrl || null;
          }
          if (v.audio_url && typeof v.audio_url === "string") {
            const { data: signed } = await supabase.storage.from("visitor-media")
              .createSignedUrl(v.audio_url as string, 3600);
            v.audio_signed_url = signed?.signedUrl || null;
          }
        }
      }

      return ok({ profiles });
    }

    return badRequest("Invalid action");
  } catch (error) {
    console.error("Admin API error:", error);
    return new Response(
      JSON.stringify({ error: "An internal error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
