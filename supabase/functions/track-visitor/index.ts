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
    const body = await req.json();
    const {
      session_id,
      page_path,
      user_agent,
      device_type,
      screen_width,
      screen_height,
      referrer,
      duration_seconds,
      scroll_depth,
      event_type,
    } = body;

    if (!session_id || !page_path) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const forwardedFor = req.headers.get("x-forwarded-for")?.split(",");
    const clientIP = forwardedFor?.at(-1)?.trim() || "unknown";

    if (event_type === "update") {
      // Update duration/scroll for existing page view
      const { error } = await supabase
        .from("site_visitors")
        .update({
          duration_seconds: Math.min(duration_seconds || 0, 7200),
          scroll_depth: Math.min(scroll_depth || 0, 100),
        })
        .eq("session_id", session_id)
        .eq("page_path", page_path)
        .order("created_at", { ascending: false })
        .limit(1);
      if (error) throw error;
    } else {
      // Insert new page view
      const { error } = await supabase.from("site_visitors").insert({
        session_id: String(session_id).slice(0, 100),
        ip_address: clientIP,
        user_agent: String(user_agent || "").slice(0, 500),
        device_type: String(device_type || "unknown").slice(0, 20),
        screen_width: screen_width || null,
        screen_height: screen_height || null,
        referrer: referrer ? String(referrer).slice(0, 500) : null,
        page_path: String(page_path).slice(0, 255),
      });
      if (error) throw error;
    }

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Track visitor error:", error);
    return new Response(
      JSON.stringify({ error: "Internal error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
