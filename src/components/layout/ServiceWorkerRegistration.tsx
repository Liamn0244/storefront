"use client";

import { useEffect } from "react";

export function clearCustomerRscCache(): void {
  if (!("serviceWorker" in navigator)) return;

  void navigator.serviceWorker.ready.then((registration) => {
    registration.active?.postMessage({
      type: "CLEAR_CUSTOMER_RSC_CACHE",
    });
  });
}

export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    void navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .catch((error) => {
        console.error(
          "Failed to register the storefront service worker:",
          error,
        );
      });
  }, []);

  return null;
}
