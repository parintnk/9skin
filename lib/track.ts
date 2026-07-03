import { ensureAnalytics } from "@/app/components/Analytics";

/**
 * Fire the "booking" conversion when a visitor clicks a LINE / Book Now CTA:
 *   - Meta Pixel `Purchase` (used as the campaign optimization event)
 *   - a GTM/GA4 dataLayer event for the same click
 *
 * Does not block navigation — `fbq` queues calls until fbevents.js loads, and
 * the dataLayer push is synchronous, so the LINE link opens normally.
 *
 * `window.fbq` / `window.dataLayer` are declared globally in
 * app/components/Analytics.tsx.
 */
export function trackBookNow(location: string) {
  if (typeof window === "undefined") return;
  ensureAnalytics();
  window.fbq?.("track", "Purchase", { value: 0.0, currency: "USD" });
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "book_now_click", cta_location: location });
  trackClick(`book_now:${location}`);
}

/** Stable per-browser id so admin analytics can count people, not just clicks. */
function visitorId(): string {
  const KEY = "9skin_vid";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

/**
 * Record a button click to our own DB for the admin analytics dashboard.
 * `keepalive` lets the request finish even though the click navigates away.
 */
export function trackClick(label: string) {
  if (typeof window === "undefined") return;
  try {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label, visitor: visitorId() }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}
