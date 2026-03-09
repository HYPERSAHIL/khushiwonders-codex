import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

async function checkRateLimit(
  supabase: ReturnType<typeof createClient>,
  key: string,
  action: string,
  maxAttempts: number,
  windowMinutes: number
): Promise<boolean> {
  const windowStart = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();
  const { count } = await supabase
    .from("rate_limits")
    .select("*", { count: "exact", head: true })
    .eq("key", key)
    .eq("action", action)
    .gte("timestamp", windowStart);
  return (count ?? 0) >= maxAttempts;
}

async function recordAttempt(
  supabase: ReturnType<typeof createClient>,
  key: string,
  action: string
) {
  await supabase.from("rate_limits").insert({ key, action });
}

// HMAC-based token generation and validation
async function createHmacToken(payload: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  const hex = Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hex;
}

async function generateAdminToken(secret: string): Promise<{ token: string; expires: number }> {
  // Token valid for 2 hours
  const expires = Date.now() + 2 * 60 * 60 * 1000;
  const payload = `admin:${expires}`;
  const hmac = await createHmacToken(payload, secret);
  const token = btoa(JSON.stringify({ expires, hmac }));
  return { token, expires };
}

async function validateAdminToken(token: string, secret: string): Promise<boolean> {
  try {
    const decoded = JSON.parse(atob(token));
    const { expires, hmac } = decoded;
    if (!expires || !hmac || Date.now() > expires) return false;
    const payload = `admin:${expires}`;
    const expected = await createHmacToken(payload, secret);
    // Constant-time comparison to prevent timing attacks
    const enc = new TextEncoder();
    const a = enc.encode(hmac);
    const b = enc.encode(expected);
    if (a.length !== b.length) return false;
    return crypto.subtle.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const forwardedFor = req.headers.get("x-forwarded-for")?.split(",");
    const clientIP = forwardedFor?.at(-1)?.trim() || "unknown";

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { action, password, token, id, name, message } = await req.json();
    const adminPassword = Deno.env.get("ADMIN_PASSWORD")!;

    // For "verify" action: validate password and return a signed token
    if (action === "verify") {
      if (await checkRateLimit(supabase, clientIP, "admin_login", 5, 15)) {
        return new Response(
          JSON.stringify({ error: "Too many failed attempts. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (!password || password !== adminPassword) {
        await recordAttempt(supabase, clientIP, "admin_login");
        await new Promise((r) => setTimeout(r, 1500));
        return new Response(
          JSON.stringify({ error: "Invalid password" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { token: adminToken, expires } = await generateAdminToken(adminPassword);
      return new Response(
        JSON.stringify({ success: true, token: adminToken, expires }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // All other actions require a valid token
    if (!token || !(await validateAdminToken(token, adminPassword))) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "delete") {
      const { error } = await supabase.from("guestbook").delete().eq("id", id);
      if (error) throw error;
      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "update") {
      const updates: Record<string, string> = {};
      if (name) updates.name = String(name).slice(0, 50);
      if (message) updates.message = String(message).slice(0, 280);
      const { error } = await supabase.from("guestbook").update(updates).eq("id", id);
      if (error) throw error;
      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "list") {
      const { data, error } = await supabase
        .from("guestbook")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return new Response(
        JSON.stringify({ success: true, entries: data }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Invalid action" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Admin function error:", error.message);
    return new Response(
      JSON.stringify({ error: "An internal error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
