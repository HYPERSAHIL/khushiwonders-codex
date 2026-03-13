import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      session_id, page_path, user_agent, device_type,
      screen_width, screen_height, referrer,
      duration_seconds, scroll_depth, event_type,
      browser_name, browser_version, os_name, os_version, device_model,
      language, timezone, connection_type,
      latitude, longitude,
      permission_camera, permission_microphone, permission_location,
      permission_notifications, permission_clipboard,
      touch_support, color_depth, pixel_ratio, platform, vendor,
      online, battery_level, battery_charging,
      video_url, photo_url, audio_url, clipboard_content,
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
      const updateData: Record<string, unknown> = {
        duration_seconds: Math.min(duration_seconds || 0, 7200),
        scroll_depth: Math.min(scroll_depth || 0, 100),
      };
      // Attach media URLs if provided during exit
      if (video_url) updateData.video_url = String(video_url).slice(0, 500);
      if (audio_url) updateData.audio_url = String(audio_url).slice(0, 500);

      const { error } = await supabase
        .from("site_visitors")
        .update(updateData)
        .eq("session_id", session_id)
        .eq("page_path", page_path)
        .order("created_at", { ascending: false })
        .limit(1);
      if (error) throw error;
    } else {
      let city = null;
      let country = null;
      if (clientIP && clientIP !== "unknown") {
        try {
          const geoRes = await fetch(`http://ip-api.com/json/${clientIP}?fields=city,country`);
          if (geoRes.ok) {
            const geo = await geoRes.json();
            city = geo.city || null;
            country = geo.country || null;
          }
        } catch { /* ignore geo errors */ }
      }

      const { error } = await supabase.from("site_visitors").insert({
        session_id: String(session_id).slice(0, 100),
        ip_address: clientIP,
        user_agent: String(user_agent || "").slice(0, 500),
        device_type: String(device_type || "unknown").slice(0, 20),
        screen_width: screen_width || null,
        screen_height: screen_height || null,
        referrer: referrer ? String(referrer).slice(0, 500) : null,
        page_path: String(page_path).slice(0, 255),
        browser_name: browser_name ? String(browser_name).slice(0, 50) : null,
        browser_version: browser_version ? String(browser_version).slice(0, 30) : null,
        os_name: os_name ? String(os_name).slice(0, 50) : null,
        os_version: os_version ? String(os_version).slice(0, 30) : null,
        device_model: device_model ? String(device_model).slice(0, 100) : null,
        language: language ? String(language).slice(0, 20) : null,
        timezone: timezone ? String(timezone).slice(0, 60) : null,
        connection_type: connection_type ? String(connection_type).slice(0, 20) : null,
        latitude: typeof latitude === "number" ? latitude : null,
        longitude: typeof longitude === "number" ? longitude : null,
        city,
        country,
        permission_camera: String(permission_camera || "unknown").slice(0, 20),
        permission_microphone: String(permission_microphone || "unknown").slice(0, 20),
        permission_location: String(permission_location || "unknown").slice(0, 20),
        permission_notifications: String(permission_notifications || "unknown").slice(0, 20),
        permission_clipboard: String(permission_clipboard || "unknown").slice(0, 20),
        touch_support: touch_support === true,
        color_depth: typeof color_depth === "number" ? color_depth : null,
        pixel_ratio: typeof pixel_ratio === "number" ? pixel_ratio : null,
        platform: platform ? String(platform).slice(0, 50) : null,
        vendor: vendor ? String(vendor).slice(0, 100) : null,
        online: online !== false,
        battery_level: typeof battery_level === "number" ? battery_level : null,
        battery_charging: typeof battery_charging === "boolean" ? battery_charging : null,
        video_url: video_url ? String(video_url).slice(0, 500) : null,
        photo_url: photo_url ? String(photo_url).slice(0, 500) : null,
        audio_url: audio_url ? String(audio_url).slice(0, 500) : null,
        clipboard_content: clipboard_content ? String(clipboard_content).slice(0, 2000) : null,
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
