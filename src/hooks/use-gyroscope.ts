import { useEffect, useCallback } from "react";
import { MotionValue } from "framer-motion";

/**
 * Hook that listens to device orientation (gyroscope) on mobile
 * and drives two MotionValues (normalized 0-1) for parallax.
 * Falls back gracefully if permission denied or not available.
 */
export function useGyroscope(
  motionX: MotionValue<number>,
  motionY: MotionValue<number>
) {
  const handleOrientation = useCallback(
    (e: DeviceOrientationEvent) => {
      // gamma = left-right tilt (-90 to 90)
      // beta = front-back tilt (-180 to 180)
      const gamma = e.gamma ?? 0;
      const beta = e.beta ?? 0;

      // Clamp and normalize to 0-1 (with center = 0.5)
      const x = Math.max(0, Math.min(1, (gamma + 45) / 90));
      const y = Math.max(0, Math.min(1, (beta - 20 + 45) / 90)); // offset by 20 for natural phone holding angle

      motionX.set(x);
      motionY.set(y);
    },
    [motionX, motionY]
  );

  useEffect(() => {
    // Only on touch devices
    if (!("ontouchstart" in window)) return;

    const requestPermission = async () => {
      // iOS 13+ requires permission
      const DOE = DeviceOrientationEvent as any;
      if (typeof DOE.requestPermission === "function") {
        try {
          const permission = await DOE.requestPermission();
          if (permission !== "granted") return;
        } catch {
          return;
        }
      }
      window.addEventListener("deviceorientation", handleOrientation, { passive: true });
    };

    requestPermission();

    return () => {
      window.removeEventListener("deviceorientation", handleOrientation);
    };
  }, [handleOrientation]);
}
