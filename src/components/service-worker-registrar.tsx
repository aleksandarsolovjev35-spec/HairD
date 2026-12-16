"use client";

import { useEffect } from "react";

/** Регистрирует service worker (нужен для офлайн-режима и установки на устройства). */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Без service worker приложение всё равно работает, просто без офлайн-режима.
    });
  }, []);
  return null;
}
