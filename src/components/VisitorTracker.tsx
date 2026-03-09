import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

function getSessionId(): string {
  let id = sessionStorage.getItem("visitor_session_id");
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem("visitor_session_id", id);
  }
  return id;
}

function getDeviceType(): string {
  const ua = navigator.userAgent;
  if (/tablet|ipad/i.test(ua)) return "tablet";
  if (/mobile|iphone|android.*mobile/i.test(ua)) return "mobile";
  return "desktop";
}

export const VisitorTracker = () => {
  const startTime = useRef(Date.now());
  const maxScroll = useRef(0);

  useEffect(() => {
    const sessionId = getSessionId();
    const pagePath = window.location.pathname;

    // Track page view
    supabase.functions.invoke("track-visitor", {
      body: {
        session_id: sessionId,
        page_path: pagePath,
        user_agent: navigator.userAgent,
        device_type: getDeviceType(),
        screen_width: window.screen.width,
        screen_height: window.screen.height,
        referrer: document.referrer || null,
        event_type: "pageview",
      },
    }).catch(() => {});

    // Track scroll depth
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        const percent = Math.round((scrollTop / docHeight) * 100);
        if (percent > maxScroll.current) maxScroll.current = percent;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    // Send duration + scroll on unload
    const sendUpdate = () => {
      const duration = Math.round((Date.now() - startTime.current) / 1000);
      const body = JSON.stringify({
        session_id: sessionId,
        page_path: pagePath,
        duration_seconds: duration,
        scroll_depth: maxScroll.current,
        event_type: "update",
      });
      
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/track-visitor`;
      navigator.sendBeacon(url, body);
    };

    window.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") sendUpdate();
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      sendUpdate();
    };
  }, []);

  return null;
};
