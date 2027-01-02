/** Everything the site can record. The server refuses any other name. */
export const noteNames = [
  "page", "left_first_page",
  "game_started", "game_finished", "game_skipped", "game_left",
  "window_opened", "window_closed", "project_viewed", "meme_viewed", "post_loaded", "link_clicked",
] as const;
export type NoteName = (typeof noteNames)[number];
type Props = Record<string, string | number>;

/** Lives in memory only: no cookie, no storage. A reload makes a new visitor. */
let visit: string | undefined;

export function note(name: NoteName, props: Props = {}) {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.doNotTrack === "1" || nav.globalPrivacyControl) return;
  visit ??= crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const screen = window.innerWidth < 640 ? "phone" : window.innerWidth < 900 ? "tablet" : "desktop";
  void fetch("/api/note", {
    method: "POST",
    keepalive: true,
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name, visit, props: { ...props, path: window.location.pathname, screen } }),
  }).catch(() => {});
}
