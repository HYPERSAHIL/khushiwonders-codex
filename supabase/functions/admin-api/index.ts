import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function unauthorized() {
  return new Response(
    JSON.stringify({ error: "Unauthorized" }),
    { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

function forbidden() {
  return new Response(
    JSON.stringify({ error: "Insufficient privileges" }),
    { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

function ok(data: unknown) {
  return new Response(
    JSON.stringify(data),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

function badRequest(msg: string) {
  return new Response(
    JSON.stringify({ error: msg }),
    { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return unauthorized();
    }

    // Create anon client with user's auth
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return unauthorized();
    }

    const userId = claimsData.claims.sub as string;

    // Service role client for admin operations
    const supabase = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const body = await req.json();
    const { action } = body;

    // Get user's admin profile
    const { data: profile } = await supabase
      .from("admin_profiles")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (!profile) {
      return unauthorized();
    }

    const isSuperAdmin = profile.is_super_admin;

    // Helper to check privilege
    async function hasPrivilege(section: string, minPerm: string): Promise<boolean> {
      if (isSuperAdmin) return true;
      const { data } = await supabase
        .from("admin_privileges")
        .select("permission")
        .eq("user_id", userId)
        .eq("section", section)
        .single();
      if (!data) return false;
      if (minPerm === "view") return true;
      if (minPerm === "edit") return data.permission === "edit" || data.permission === "manage";
      if (minPerm === "manage") return data.permission === "manage";
      return false;
    }

    // ─── PROFILE ───
    if (action === "get_profile") {
      const { data: privs } = await supabase
        .from("admin_privileges")
        .select("section, permission")
        .eq("user_id", userId);
      return ok({ profile, privileges: privs || [] });
    }

    // ─── GUESTBOOK ───
    if (action === "guestbook_list") {
      if (!(await hasPrivilege("guestbook", "view"))) return forbidden();
      const { data, error } = await supabase
        .from("guestbook")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return ok({ entries: data });
    }

    if (action === "guestbook_delete") {
      if (!(await hasPrivilege("guestbook", "edit"))) return forbidden();
      const { error } = await supabase.from("guestbook").delete().eq("id", body.id);
      if (error) throw error;
      return ok({ success: true });
    }

    if (action === "guestbook_update") {
      if (!(await hasPrivilege("guestbook", "edit"))) return forbidden();
      const updates: Record<string, string> = {};
      if (body.name) updates.name = String(body.name).slice(0, 50);
      if (body.message) updates.message = String(body.message).slice(0, 280);
      const { error } = await supabase.from("guestbook").update(updates).eq("id", body.id);
      if (error) throw error;
      return ok({ success: true });
    }

    // ─── ANALYTICS ───
    if (action === "analytics_overview") {
      if (!(await hasPrivilege("analytics", "view"))) return forbidden();
      const { data, error } = await supabase
        .from("site_visitors")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1000);
      if (error) throw error;
      return ok({ visitors: data });
    }

    // ─── USER MANAGEMENT ───
    if (action === "users_list") {
      if (!(await hasPrivilege("users", "view"))) return forbidden();
      const { data: profiles } = await supabase
        .from("admin_profiles")
        .select("*")
        .order("created_at", { ascending: false });
      
      // Get privileges for all users
      const userIds = (profiles || []).map((p: { user_id: string }) => p.user_id);
      const { data: allPrivs } = await supabase
        .from("admin_privileges")
        .select("*")
        .in("user_id", userIds);

      // Get emails from auth
      const usersWithEmails = [];
      for (const p of profiles || []) {
        const { data: authData } = await supabase.auth.admin.getUserById(p.user_id);
        usersWithEmails.push({
          ...p,
          email: authData?.user?.email || "unknown",
          privileges: (allPrivs || []).filter((pr: { user_id: string }) => pr.user_id === p.user_id),
        });
      }

      return ok({ users: usersWithEmails });
    }

    if (action === "users_create") {
      if (!isSuperAdmin) return forbidden();
      const { email, password, display_name, privileges, is_super_admin: makeSuper } = body;
      
      if (!email || !password || !display_name) {
        return badRequest("Email, password, and display name are required");
      }
      if (String(password).length < 8) {
        return badRequest("Password must be at least 8 characters");
      }

      // Create auth user
      const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
        email: String(email).trim(),
        password: String(password),
        email_confirm: true,
      });
      if (authError) {
        return badRequest(authError.message);
      }

      // Create admin profile
      const { error: profileError } = await supabase.from("admin_profiles").insert({
        user_id: authUser.user.id,
        display_name: String(display_name).trim().slice(0, 100),
        is_super_admin: makeSuper === true,
      });
      if (profileError) {
        // Cleanup: delete the auth user if profile creation fails
        await supabase.auth.admin.deleteUser(authUser.user.id);
        throw profileError;
      }

      // Set privileges
      if (privileges && Array.isArray(privileges)) {
        const privRows = privileges
          .filter((p: { section: string; permission: string }) => p.section && p.permission)
          .map((p: { section: string; permission: string }) => ({
            user_id: authUser.user.id,
            section: p.section,
            permission: p.permission,
          }));
        if (privRows.length > 0) {
          await supabase.from("admin_privileges").insert(privRows);
        }
      }

      return ok({ success: true, user_id: authUser.user.id });
    }

    if (action === "users_update") {
      if (!isSuperAdmin) return forbidden();
      const { target_user_id, display_name, privileges, is_super_admin: makeSuper } = body;
      if (!target_user_id) return badRequest("target_user_id is required");

      if (display_name !== undefined) {
        await supabase
          .from("admin_profiles")
          .update({ display_name: String(display_name).trim().slice(0, 100) })
          .eq("user_id", target_user_id);
      }

      if (makeSuper !== undefined) {
        await supabase
          .from("admin_profiles")
          .update({ is_super_admin: makeSuper === true })
          .eq("user_id", target_user_id);
      }

      if (privileges && Array.isArray(privileges)) {
        // Replace all privileges
        await supabase.from("admin_privileges").delete().eq("user_id", target_user_id);
        const privRows = privileges
          .filter((p: { section: string; permission: string }) => p.section && p.permission)
          .map((p: { section: string; permission: string }) => ({
            user_id: target_user_id,
            section: p.section,
            permission: p.permission,
          }));
        if (privRows.length > 0) {
          await supabase.from("admin_privileges").insert(privRows);
        }
      }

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

      return ok({ success: true });
    }

    // ─── CONTENT (CMS) ───
    if (action === "content_list") {
      if (!(await hasPrivilege("content", "view"))) return forbidden();
      const { data, error } = await supabase
        .from("site_content")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return ok({ content: data });
    }

    if (action === "content_create") {
      if (!(await hasPrivilege("content", "edit"))) return forbidden();
      const { title, slug, body: contentBody, excerpt, content_type, published, cover_image, metadata } = body;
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
      }).select().single();
      if (error) throw error;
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
      updates.updated_at = new Date().toISOString();

      const { error } = await supabase.from("site_content").update(updates).eq("id", body.id);
      if (error) throw error;
      return ok({ success: true });
    }

    if (action === "content_delete") {
      if (!(await hasPrivilege("content", "manage"))) return forbidden();
      const { error } = await supabase.from("site_content").delete().eq("id", body.id);
      if (error) throw error;
      return ok({ success: true });
    }

    // ─── NEWSLETTER ───
    if (action === "newsletter_subscribers") {
      if (!(await hasPrivilege("newsletter", "view"))) return forbidden();
      const apiKey = Deno.env.get("BUTTONDOWN_API_KEY");
      if (!apiKey) return badRequest("Newsletter service not configured");

      const res = await fetch("https://api.buttondown.com/v1/subscribers", {
        headers: {
          Authorization: `Token ${apiKey}`,
        },
      });
      if (!res.ok) throw new Error("Failed to fetch subscribers");
      const data = await res.json();
      return ok({ subscribers: data.results || data });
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
