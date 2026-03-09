import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, password, display_name, admin_secret } = await req.json();

    // Require the ADMIN_PASSWORD as a bootstrap secret
    const expectedSecret = Deno.env.get("ADMIN_PASSWORD");
    if (!admin_secret || admin_secret !== expectedSecret) {
      return new Response(
        JSON.stringify({ error: "Invalid setup secret" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!email || !password || !display_name) {
      return new Response(
        JSON.stringify({ error: "Email, password, and display_name are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Check if any super admin exists
    const { data: existing } = await supabase
      .from("admin_profiles")
      .select("id")
      .eq("is_super_admin", true)
      .limit(1);

    if (existing && existing.length > 0) {
      return new Response(
        JSON.stringify({ error: "A super admin already exists. Use the admin dashboard to create more users." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create auth user
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: String(email).trim(),
      password: String(password),
      email_confirm: true,
    });

    if (authError) {
      return new Response(
        JSON.stringify({ error: authError.message }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create super admin profile
    const { error: profileError } = await supabase.from("admin_profiles").insert({
      user_id: authUser.user.id,
      display_name: String(display_name).trim(),
      is_super_admin: true,
    });

    if (profileError) {
      await supabase.auth.admin.deleteUser(authUser.user.id);
      throw profileError;
    }

    // Grant all privileges
    const sections = ["guestbook", "analytics", "users", "newsletter", "content"];
    await supabase.from("admin_privileges").insert(
      sections.map((section) => ({
        user_id: authUser.user.id,
        section,
        permission: "manage",
      }))
    );

    return new Response(
      JSON.stringify({ success: true, message: "Super admin created! You can now sign in at /admin" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Setup error:", error);
    return new Response(
      JSON.stringify({ error: "An internal error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
