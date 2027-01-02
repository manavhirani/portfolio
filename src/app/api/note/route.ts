import { noteNames } from "@/lib/note";

const host = process.env.POSTHOG_HOST ?? "https://us.i.posthog.com";
const done = () => new Response(null, { status: 204 });

/** Passes a note to PostHog without the visitor's IP address. Without POSTHOG_KEY it does nothing. */
export async function POST(req: Request) {
  const key = process.env.POSTHOG_KEY;
  if (!key) return done();
  if (req.headers.get("sec-fetch-site") !== "same-origin") return new Response(null, { status: 403 });

  const raw = await req.text();
  if (raw.length > 2000) return new Response(null, { status: 413 });
  let body: { name?: unknown; visit?: unknown; props?: unknown } | null;
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }
  const name = noteNames.find((n) => n === body?.name);
  if (!name || typeof body?.visit !== "string" || body.visit.length > 64) return new Response(null, { status: 400 });

  const props = Object.fromEntries(
    Object.entries(body.props && typeof body.props === "object" ? body.props : {})
      .filter(([k, v]) => /^[a-z_]{1,24}$/.test(k) && (typeof v === "number" || typeof v === "string"))
      .slice(0, 12)
      .map(([k, v]) => [k, typeof v === "string" ? v.slice(0, 120) : v])
  );
  try {
    await fetch(`${host}/i/v0/e/`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: AbortSignal.timeout(4000),
      body: JSON.stringify({
        api_key: key,
        event: name,
        distinct_id: body.visit,
        properties: {
          ...props,
          country: req.headers.get("x-vercel-ip-country") ?? "unknown",
          site: process.env.VERCEL_ENV ?? "local",
          $process_person_profile: false,
          $geoip_disable: true,
        },
      }),
    });
  } catch {
    // A lost note is not worth an error.
  }
  return done();
}
