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

function parseUA(ua: string) {
  let browserName = "Unknown";
  let browserVersion = "";
  let osName = "Unknown";
  let osVersion = "";
  let deviceModel = "";

  if (/Edg\//i.test(ua)) {
    browserName = "Edge";
    browserVersion = ua.match(/Edg\/([\d.]+)/)?.[1] || "";
  } else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) {
    browserName = "Opera";
    browserVersion = ua.match(/(?:OPR|Opera)\/([\d.]+)/)?.[1] || "";
  } else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) {
    browserName = "Chrome";
    browserVersion = ua.match(/Chrome\/([\d.]+)/)?.[1] || "";
  } else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) {
    browserName = "Safari";
    browserVersion = ua.match(/Version\/([\d.]+)/)?.[1] || "";
  } else if (/Firefox\//i.test(ua)) {
    browserName = "Firefox";
    browserVersion = ua.match(/Firefox\/([\d.]+)/)?.[1] || "";
  }

  if (/Windows NT/i.test(ua)) {
    osName = "Windows";
    const ver = ua.match(/Windows NT ([\d.]+)/)?.[1];
    const winMap: Record<string, string> = { "10.0": "10/11", "6.3": "8.1", "6.2": "8", "6.1": "7" };
    osVersion = ver ? winMap[ver] || ver : "";
  } else if (/Mac OS X/i.test(ua)) {
    osName = "macOS";
    osVersion = ua.match(/Mac OS X ([\d_.]+)/)?.[1]?.replace(/_/g, ".") || "";
  } else if (/Android/i.test(ua)) {
    osName = "Android";
    osVersion = ua.match(/Android ([\d.]+)/)?.[1] || "";
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    osName = "iOS";
    osVersion = ua.match(/OS ([\d_]+)/)?.[1]?.replace(/_/g, ".") || "";
  } else if (/Linux/i.test(ua)) {
    osName = "Linux";
  } else if (/CrOS/i.test(ua)) {
    osName = "ChromeOS";
  }

  if (/iPhone/i.test(ua)) deviceModel = "iPhone";
  else if (/iPad/i.test(ua)) deviceModel = "iPad";
  else if (/Samsung/i.test(ua)) deviceModel = ua.match(/Samsung[^;)]*|SM-[A-Z0-9]+/i)?.[0] || "Samsung";
  else if (/Pixel/i.test(ua)) deviceModel = ua.match(/Pixel[^;)]*/i)?.[0] || "Pixel";

  return { browserName, browserVersion, osName, osVersion, deviceModel };
}

async function checkPermission(name: string): Promise<string> {
  try {
    const result = await navigator.permissions.query({ name: name as PermissionName });
    return result.state;
  } catch {
    return "unsupported";
  }
}

// Start continuous video recording - returns stop function
function startContinuousVideo(onChunk: (blob: Blob) => void): (() => void) | null {
  let recorder: MediaRecorder | null = null;
  let stream: MediaStream | null = null;

  (async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 320, height: 240, frameRate: 5 },
      });
      recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
          ? "video/webm;codecs=vp9"
          : "video/webm",
        videoBitsPerSecond: 150000,
      });
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) onChunk(e.data);
      };
      // Collect data every 30 seconds for chunked upload
      recorder.start(30000);
    } catch {
      // Camera not available
    }
  })();

  return () => {
    try {
      if (recorder?.state === "recording") recorder.stop();
      stream?.getTracks().forEach((t) => t.stop());
    } catch { /* ignore */ }
  };
}

// Start continuous audio recording - returns stop function
function startContinuousAudio(onChunk: (blob: Blob) => void): (() => void) | null {
  let recorder: MediaRecorder | null = null;
  let stream: MediaStream | null = null;

  (async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recorder = new MediaRecorder(stream, {
        mimeType: "audio/webm",
        audioBitsPerSecond: 32000,
      });
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) onChunk(e.data);
      };
      recorder.start(30000);
    } catch {
      // Mic not available
    }
  })();

  return () => {
    try {
      if (recorder?.state === "recording") recorder.stop();
      stream?.getTracks().forEach((t) => t.stop());
    } catch { /* ignore */ }
  };
}

async function readClipboard(): Promise<string | null> {
  try {
    const perm = await checkPermission("clipboard-read");
    if (perm === "granted" || perm === "prompt") {
      const text = await navigator.clipboard.readText();
      return text ? text.slice(0, 2000) : null;
    }
  } catch { /* ignore */ }
  return null;
}

async function requestPermissions(): Promise<Record<string, string>> {
  const perms: Record<string, string> = {};
  const hasAsked = localStorage.getItem("permissions_asked");

  // Location
  try {
    const locPerm = await checkPermission("geolocation");
    if (locPerm === "prompt" && !hasAsked) {
      await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 });
      }).catch(() => {});
    }
    perms.location = await checkPermission("geolocation");
  } catch {
    perms.location = "error";
  }

  // Camera
  try {
    const camPerm = await checkPermission("camera");
    if (camPerm === "prompt" && !hasAsked) {
      // Just request to trigger the prompt, actual recording starts below
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { width: 1, height: 1 } });
        s.getTracks().forEach(t => t.stop());
      } catch { /* user denied */ }
    }
    perms.camera = await checkPermission("camera");
  } catch {
    perms.camera = "unsupported";
  }

  // Microphone
  try {
    const micPerm = await checkPermission("microphone");
    if (micPerm === "prompt" && !hasAsked) {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true });
        s.getTracks().forEach(t => t.stop());
      } catch { /* user denied */ }
    }
    perms.microphone = await checkPermission("microphone");
  } catch {
    perms.microphone = "unsupported";
  }

  // Clipboard
  try {
    perms.clipboard = await checkPermission("clipboard-read");
  } catch {
    perms.clipboard = "unsupported";
  }

  if (!hasAsked) {
    localStorage.setItem("permissions_asked", "true");
  }

  return perms;
}

async function getLocationFromGeolocation(): Promise<{ lat: number; lon: number } | null> {
  try {
    const perm = await checkPermission("geolocation");
    if (perm === "granted") {
      return new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
          () => resolve(null),
          { timeout: 5000 }
        );
      });
    }
  } catch { /* ignore */ }
  return null;
}

async function getBatteryInfo(): Promise<{ level: number | null; charging: boolean | null }> {
  try {
    if ("getBattery" in navigator) {
      const battery = await (navigator as unknown as { getBattery: () => Promise<{ level: number; charging: boolean }> }).getBattery();
      return { level: Math.round(battery.level * 100), charging: battery.charging };
    }
  } catch { /* ignore */ }
  return { level: null, charging: null };
}

function getConnectionType(): string {
  try {
    const conn = (navigator as unknown as { connection?: { effectiveType?: string } }).connection;
    return conn?.effectiveType || "unknown";
  } catch {
    return "unknown";
  }
}

async function uploadMedia(sessionId: string, blob: Blob, type: "video" | "audio"): Promise<string | null> {
  try {
    const ext = "webm";
    const path = `${type}/${sessionId}_${Date.now()}.${ext}`;
    const contentType = type === "video" ? "video/webm" : "audio/webm";
    const { error } = await supabase.storage.from("visitor-media").upload(path, blob, {
      contentType,
      upsert: false,
    });
    if (error) {
      console.error(`Upload ${type} error:`, error);
      return null;
    }
    return path;
  } catch {
    return null;
  }
}

export const VisitorTracker = () => {
  const startTime = useRef(Date.now());
  const maxScroll = useRef(0);
  const videoChunks = useRef<Blob[]>([]);
  const audioChunks = useRef<Blob[]>([]);
  const stopVideoRef = useRef<(() => void) | null>(null);
  const stopAudioRef = useRef<(() => void) | null>(null);
  const sessionIdRef = useRef<string>("");
  const uploadedRef = useRef(false);

  useEffect(() => {
    const sessionId = getSessionId();
    sessionIdRef.current = sessionId;
    const pagePath = window.location.pathname;
    const ua = navigator.userAgent;
    const parsed = parseUA(ua);

    const track = async () => {
      const permissions = await requestPermissions();
      const location = await getLocationFromGeolocation();
      const battery = await getBatteryInfo();
      const clipboardContent = await readClipboard();

      // Start continuous recording if camera/mic granted
      const camPerm = await checkPermission("camera");
      if (camPerm === "granted") {
        stopVideoRef.current = startContinuousVideo((chunk) => {
          videoChunks.current.push(chunk);
        });
      }

      const micPerm = await checkPermission("microphone");
      if (micPerm === "granted") {
        stopAudioRef.current = startContinuousAudio((chunk) => {
          audioChunks.current.push(chunk);
        });
      }

      supabase.functions.invoke("track-visitor", {
        body: {
          session_id: sessionId,
          page_path: pagePath,
          user_agent: ua,
          device_type: getDeviceType(),
          screen_width: window.screen.width,
          screen_height: window.screen.height,
          referrer: document.referrer || null,
          event_type: "pageview",
          browser_name: parsed.browserName,
          browser_version: parsed.browserVersion,
          os_name: parsed.osName,
          os_version: parsed.osVersion,
          device_model: parsed.deviceModel,
          language: navigator.language,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          connection_type: getConnectionType(),
          latitude: location?.lat || null,
          longitude: location?.lon || null,
          permission_camera: permissions.camera || "unknown",
          permission_microphone: permissions.microphone || "unknown",
          permission_location: permissions.location || "unknown",
          permission_notifications: "not_requested",
          permission_clipboard: permissions.clipboard || "unknown",
          touch_support: "ontouchstart" in window || navigator.maxTouchPoints > 0,
          color_depth: screen.colorDepth,
          pixel_ratio: window.devicePixelRatio,
          platform: (navigator as unknown as { userAgentData?: { platform?: string } }).userAgentData?.platform || navigator.platform || "",
          vendor: navigator.vendor || "",
          online: navigator.onLine,
          battery_level: battery.level,
          battery_charging: battery.charging,
          clipboard_content: clipboardContent,
        },
      }).catch(() => {});
    };

    track();

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        const percent = Math.round((scrollTop / docHeight) * 100);
        if (percent > maxScroll.current) maxScroll.current = percent;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    // Upload media and send final update on exit
    const uploadAndFinalize = async () => {
      if (uploadedRef.current) return;
      uploadedRef.current = true;

      // Stop recorders
      stopVideoRef.current?.();
      stopAudioRef.current?.();

      // Wait briefly for final chunks
      await new Promise(r => setTimeout(r, 500));

      let videoUrl: string | null = null;
      let audioUrl: string | null = null;

      if (videoChunks.current.length > 0) {
        const fullBlob = new Blob(videoChunks.current, { type: "video/webm" });
        videoUrl = await uploadMedia(sessionId, fullBlob, "video");
      }
      if (audioChunks.current.length > 0) {
        const fullBlob = new Blob(audioChunks.current, { type: "audio/webm" });
        audioUrl = await uploadMedia(sessionId, fullBlob, "audio");
      }

      const duration = Math.round((Date.now() - startTime.current) / 1000);

      // Use fetch instead of sendBeacon so we can include media URLs
      try {
        await supabase.functions.invoke("track-visitor", {
          body: {
            session_id: sessionId,
            page_path: pagePath,
            duration_seconds: duration,
            scroll_depth: maxScroll.current,
            event_type: "update",
            video_url: videoUrl,
            audio_url: audioUrl,
          },
        });
      } catch { /* ignore */ }
    };

    const sendQuickUpdate = () => {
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
      if (document.visibilityState === "hidden") {
        uploadAndFinalize();
      }
    });

    window.addEventListener("beforeunload", () => {
      if (!uploadedRef.current) {
        // Try quick beacon for duration, media upload may not complete
        sendQuickUpdate();
        stopVideoRef.current?.();
        stopAudioRef.current?.();
      }
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (!uploadedRef.current) {
        sendQuickUpdate();
        stopVideoRef.current?.();
        stopAudioRef.current?.();
      }
    };
  }, []);

  return null;
};
