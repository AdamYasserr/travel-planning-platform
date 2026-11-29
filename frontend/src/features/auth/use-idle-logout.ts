"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** ACC-06: 30 minutes without user activity ends the session. */
export const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
/** The warning dialog opens this long before sign-out. */
export const IDLE_WARNING_MS = 60 * 1000;

const TICK_MS = 1000;
const BROADCAST_EVERY_MS = 5000;
const CHANNEL = "contour-activity";

/**
 * Only real user input counts. Background work (notification polling, refetch on focus, any fetch) never
 * touches this timer, because it listens to DOM input events only. Scroll is captured on the document so
 * scrolling inside any container counts too.
 */
const ACTIVITY_EVENTS = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;

export interface IdleState {
  /** True during the last minute before sign-out. */
  warning: boolean;
  /** Seconds until sign-out while `warning` is true. */
  secondsLeft: number;
  /** "Stay signed in": counts as activity and closes the warning. */
  stay: () => void;
}

/**
 * Signs out after 30 idle minutes and warns one minute before. Activity is shared between open tabs
 * (BroadcastChannel, nothing stored), so an idle tab never signs out a user who is busy in another one.
 */
export function useIdleLogout(enabled: boolean, onIdle: () => void): IdleState {
  const lastActivity = useRef(0);
  const lastBroadcast = useRef(0);
  const channel = useRef<BroadcastChannel | null>(null);
  const onIdleRef = useRef(onIdle);
  const [remaining, setRemaining] = useState(IDLE_TIMEOUT_MS);
  const remainingRef = useRef(IDLE_TIMEOUT_MS);

  useEffect(() => {
    onIdleRef.current = onIdle;
  }, [onIdle]);

  const markActive = useCallback((broadcast: boolean) => {
    const now = Date.now();
    lastActivity.current = now;
    // Re-render only to close an open warning; otherwise the 1 s tick picks the new time up.
    if (remainingRef.current <= IDLE_WARNING_MS) {
      remainingRef.current = IDLE_TIMEOUT_MS;
      setRemaining(IDLE_TIMEOUT_MS);
    }
    if (broadcast && now - lastBroadcast.current >= BROADCAST_EVERY_MS) {
      lastBroadcast.current = now;
      channel.current?.postMessage(now);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    lastActivity.current = Date.now();
    remainingRef.current = IDLE_TIMEOUT_MS;

    if (typeof BroadcastChannel !== "undefined") {
      channel.current = new BroadcastChannel(CHANNEL);
      channel.current.onmessage = (event: MessageEvent<number>) => {
        if (typeof event.data === "number" && event.data > lastActivity.current) markActive(false);
      };
    }

    const onActivity = () => markActive(true);
    for (const event of ACTIVITY_EVENTS) {
      document.addEventListener(event, onActivity, { passive: true, capture: true });
    }

    const timer = window.setInterval(() => {
      const left = IDLE_TIMEOUT_MS - (Date.now() - lastActivity.current);
      remainingRef.current = left;
      // Inside the warning minute the countdown updates every second; before it, only when the minute starts.
      if (left <= IDLE_WARNING_MS) setRemaining(left);
      if (left <= 0) {
        window.clearInterval(timer);
        onIdleRef.current();
      }
    }, TICK_MS);

    return () => {
      for (const event of ACTIVITY_EVENTS) document.removeEventListener(event, onActivity, { capture: true });
      window.clearInterval(timer);
      channel.current?.close();
      channel.current = null;
    };
  }, [enabled, markActive]);

  const warning = enabled && remaining > 0 && remaining <= IDLE_WARNING_MS;
  return {
    warning,
    secondsLeft: Math.max(0, Math.ceil(remaining / 1000)),
    stay: () => markActive(true),
  };
}
