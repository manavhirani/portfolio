"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { note } from "@/lib/note";

/** Records pages and the links that people click. */
export function Notes() {
  const path = usePathname();
  useEffect(() => {
    let from = "";
    try { from = new URL(document.referrer).hostname; } catch {}
    note("page", from && from !== window.location.hostname ? { from } : {});
  }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a) return;
      const url = new URL(a.href);
      const to = url.protocol === "mailto:" ? "email" : url.host === window.location.host ? url.pathname : url.hostname + url.pathname;
      note("link_clicked", { to });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
