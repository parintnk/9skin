"use client";

import { useEffect } from "react";

const GTM_ID = "GTM-WP39DXVH";
const GA_ID = "G-6FL7Q6B68M";
const META_PIXEL_ID = "2062313540985989";

type FbqFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: unknown;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    fbq?: FbqFn;
    _fbq?: FbqFn;
  }
}

let injected = false;

function inject() {
  if (injected || typeof document === "undefined") return;
  injected = true;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

  const gtm = document.createElement("script");
  gtm.async = true;
  gtm.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(gtm);

  const ga = document.createElement("script");
  ga.async = true;
  ga.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(ga);

  ga.addEventListener("load", () => {
    const init = document.createElement("script");
    init.text = `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${GA_ID}');`;
    document.head.appendChild(init);
  });

  injectMetaPixel();
}

function injectMetaPixel() {
  if (window.fbq) return;

  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as FbqFn;

  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  window.fbq = fbq;
  if (!window._fbq) window._fbq = fbq;

  const t = document.createElement("script");
  t.async = true;
  t.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(t);

  fbq("init", META_PIXEL_ID);
  fbq("track", "PageView");
}

/**
 * Force GTM / GA / Meta Pixel to load now instead of waiting for idle.
 * Used by CTA click handlers so a conversion event has a pixel to fire into,
 * even when the click is the visitor's first interaction. Idempotent.
 */
export function ensureAnalytics() {
  inject();
}

export default function Analytics() {
  useEffect(() => {
    if (injected) return;

    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (h: number) => void;
    };

    const onInteract = () => inject();
    const opts: AddEventListenerOptions = { once: true, passive: true };
    window.addEventListener("pointerdown", onInteract, opts);
    window.addEventListener("keydown", onInteract, opts);
    window.addEventListener("scroll", onInteract, opts);
    window.addEventListener("touchstart", onInteract, opts);

    const usingIdle = typeof idleWin.requestIdleCallback === "function";
    const handle = usingIdle
      ? idleWin.requestIdleCallback!(inject, { timeout: 8000 })
      : window.setTimeout(inject, 6000);

    return () => {
      window.removeEventListener("pointerdown", onInteract);
      window.removeEventListener("keydown", onInteract);
      window.removeEventListener("scroll", onInteract);
      window.removeEventListener("touchstart", onInteract);
      if (usingIdle && typeof idleWin.cancelIdleCallback === "function") {
        idleWin.cancelIdleCallback(handle as number);
      } else {
        window.clearTimeout(handle as number);
      }
    };
  }, []);

  return null;
}
