import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

const http = httpRouter();

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  return text === "" ? undefined : text.slice(0, max);
}

/**
 * Anonymous page-view intake. The Vercel /api/track function calls this with
 * page, referrer, and coarse geo/browser/device data. No IP address is sent.
 */
http.route({
  path: "/track",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const body = await request.json();
      const path = clean(body?.path, 200);
      if (path === undefined) {
        return new Response(JSON.stringify({ ok: false }), {
          status: 400,
          headers: JSON_HEADERS,
        });
      }

      await ctx.runMutation(internal.visits.record, {
        path,
        referrer: clean(body?.referrer, 300),
        country: clean(body?.country, 80),
        city: clean(body?.city, 80),
        browser: clean(body?.browser, 40),
        device: clean(body?.device, 40),
      });

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    } catch {
      return new Response(JSON.stringify({ ok: false }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }
  }),
});

export default http;
