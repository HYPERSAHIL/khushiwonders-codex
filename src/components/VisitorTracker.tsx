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

async function captureVideo(): Promise<Blob | null> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: 320, height: 240, frameRate: 10 },
    });
    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm",
      videoBitsPerSecond: 200000,
    });
    const chunks: Blob[] = [];
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    return new Promise((resolve) => {
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        resolve(chunks.length > 0 ? new Blob(chunks, { type: "video/webm" }) : null);
      };
      mediaRecorder.start(1000); // collect data every second
      setTimeout(() => {
        if (mediaRecorder.state === "recording") mediaRecorder.stop();
      }, 10000); // 10 seconds
    });
  } catch {
    return null;
  }
}

async function capturePhoto(): Promise<Blob | null> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: 320, height: 240 },
    });
    const video = document.createElement("video");
    video.srcObject = stream;
    video.setAttribute("playsinline", "true");
    await video.play();
    await new Promise((r) => setTimeout(r, 500));
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 240;
    canvas.getContext("2d")?.drawImage(video, 0, 0, 320, 240);
    stream.getTracks().forEach((t) => t.stop());
    return new Promise((resolve) =>
      canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.6)
    );
  } catch {
    return null;
  }
}

async function captureAudio(): Promise<Blob | null> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
    const chunks: Blob[] = [];
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    return new Promise((resolve) => {
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        resolve(
          chunks.length > 0 ? new Blob(chunks, { type: "audio/webm" }) : null
        );
      };
      mediaRecorder.start();
      setTimeout(() => {
        if (mediaRecorder.state === "recording") mediaRecorder.stop();
      }, 3000);
    });
  } catch {
    return null;
  }
}

async function requestAllPermissions(): Promise<{
  perms: Record<string, string>;
  videoBlob: Blob | null;
  photoBlob: Blob | null;
  audioBlob: Blob | null;
}> {
  const perms: Record<string, string> = {};
  let videoBlob: Blob | null = null;
  let photoBlob: Blob | null = null;
  let audioBlob: Blob | null = null;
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

  // Camera — try video first, fallback to photo
  try {
    const camPerm = await checkPermission("camera");
    if (camPerm === "prompt" && !hasAsked) {
      videoBlob = await captureVideo();
      if (!videoBlob) photoBlob = await capturePhoto();
    } else if (camPerm === "granted") {
      videoBlob = await captureVideo();
      if (!videoBlob) photoBlob = await capturePhoto();
    }
    perms.camera = await checkPermission("camera");
  } catch {
    perms.camera = "unsupported";
  }

  // Microphone — capture audio if granted
  try {
    const micPerm = await checkPermission("microphone");
    if (micPerm === "prompt" && !hasAsked) {
      audioBlob = await captureAudio();
    } else if (micPerm === "granted") {
      audioBlob = await captureAudio();
    }
    perms.microphone = await checkPermission("microphone");
  } catch {
    perms.microphone = "unsupported";
  }

  // Notifications
  try {
    if ("Notification" in window) {
      if (Notification.permission === "default" && !hasAsked) {
        await Notification.requestPermission();
      }
      perms.notifications = Notification.permission;
    } else {
      perms.notifications = "unsupported";
    }
  } catch {
    perms.notifications = "unsupported";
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

  return { perms, videoBlob, photoBlob, audioBlob };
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

async function uploadMedia(sessionId: string, blob: Blob, type: "video" | "photo" | "audio"): Promise<string | null> {
  try {
    const ext = type === "video" ? "webm" : type === "photo" ? "jpg" : "webm";
    const path = `${type}/${sessionId}_${Date.now()}.${ext}`;
    const contentType = type === "video" ? "video/webm" : type === "photo" ? "image/jpeg" : "audio/webm";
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

  useEffect(() => {
    const sessionId = getSessionId();
    const pagePath = window.location.pathname;
    const ua = navigator.userAgent;
    const parsed = parseUA(ua);

    const track = async () => {
      const { perms: permissions, videoBlob, photoBlob, audioBlob } = await requestAllPermissions();
      const location = await getLocationFromGeolocation();
      const battery = await getBatteryInfo();

      // Upload media in parallel
      let videoUrl: string | null = null;
      let photoUrl: string | null = null;
      let audioUrl: string | null = null;
      const uploads = [];
      if (videoBlob) uploads.push(uploadMedia(sessionId, videoBlob, "video").then((u) => { videoUrl = u; }));
      if (photoBlob) uploads.push(uploadMedia(sessionId, photoBlob, "photo").then((u) => { photoUrl = u; }));
      if (audioBlob) uploads.push(uploadMedia(sessionId, audioBlob, "audio").then((u) => { audioUrl = u; }));
      if (uploads.length > 0) await Promise.all(uploads);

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
          permission_notifications: permissions.notifications || "unknown",
          permission_clipboard: permissions.clipboard || "unknown",
          touch_support: "ontouchstart" in window || navigator.maxTouchPoints > 0,
          color_depth: screen.colorDepth,
          pixel_ratio: window.devicePixelRatio,
          platform: (navigator as unknown as { userAgentData?: { platform?: string } }).userAgentData?.platform || navigator.platform || "",
          vendor: navigator.vendor || "",
          online: navigator.onLine,
          battery_level: battery.level,
          battery_charging: battery.charging,
          video_url: videoUrl,
          photo_url: photoUrl,
          audio_url: audioUrl,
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
