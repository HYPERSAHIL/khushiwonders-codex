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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, message } = await req.json();

    // Validate inputs
    if (!name || typeof name !== "string" || name.trim().length === 0 || name.trim().length > 50) {
      return new Response(
        JSON.stringify({ error: "Name must be between 1 and 50 characters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!message || typeof message !== "string" || message.trim().length === 0 || message.trim().length > 280) {
      return new Response(
        JSON.stringify({ error: "Message must be between 1 and 280 characters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const forwardedFor = req.headers.get("x-forwarded-for")?.split(",");
    const clientIP = forwardedFor?.at(-1)?.trim() || "unknown";

    // 5 submissions per IP per hour
    if (await checkRateLimit(supabase, clientIP, "guestbook_submit", 5, 60)) {
      return new Response(
        JSON.stringify({ error: "You've submitted too many entries. Please try again later." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    await recordAttempt(supabase, clientIP, "guestbook_submit");

    const { error } = await supabase.from("guestbook").insert({
      name: name.trim(),
      message: message.trim(),
      ip_address: clientIP,
    });

    if (error) throw error;

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Guestbook submit error:", error);
    return new Response(
      JSON.stringify({ error: "An unexpected error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
