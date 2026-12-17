import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { requireAdmin } from "./lib";

const MAX_ROWS = 5000;
const UNKNOWN = "unknown";

/** Store one anonymous page view. Called from the HTTP /track route only. */
export const record = internalMutation({
  args: {
    path: v.string(),
    referrer: v.optional(v.string()),
    country: v.optional(v.string()),
    city: v.optional(v.string()),
    browser: v.optional(v.string()),
    device: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("visits", {
      path: args.path.slice(0, 200),
      referrer: args.referrer?.slice(0, 300),
      country: args.country?.slice(0, 80),
      city: args.city?.slice(0, 80),
      browser: args.browser?.slice(0, 40),
      device: args.device?.slice(0, 40),
      createdAt: Date.now(),
    });
  },
});

function countBy(
  visits: Array<Record<string, unknown>>,
  key: string,
  fallback: string,
) {
  const counts = new Map<string, number>();

  for (const visit of visits) {
    const raw = visit[key];
    const label =
      typeof raw === "string" && raw.trim() !== "" ? raw.trim() : fallback;
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Group referrers by hostname so one site does not split into many rows. */
function referrerHost(value: unknown) {
  if (typeof value !== "string" || value.trim() === "") return "direct";
  try {
    return new URL(value.trim()).hostname.replace(/^www\./, "");
  } catch {
    return value.trim();
  }
}

/** Anonymous visitor stats for the admin dashboard. Admin only. */
export const stats = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const visits = await ctx.db
      .query("visits")
      .withIndex("by_createdAt", (q) => q)
      .order("desc")
      .take(MAX_ROWS);

    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const last7 = visits.filter((visit) => visit.createdAt >= now - 7 * day).length;
    const last24h = visits.filter((visit) => visit.createdAt >= now - day).length;

    const withHosts = visits.map((visit) => ({
      ...visit,
      referrer: referrerHost(visit.referrer),
    }));

    return {
      total: visits.length,
      capped: visits.length === MAX_ROWS,
      last7,
      last24h,
      pages: countBy(visits, "path", UNKNOWN),
      countries: countBy(visits, "country", UNKNOWN),
      cities: countBy(visits, "city", UNKNOWN),
      referrers: countBy(withHosts, "referrer", "direct"),
      browsers: countBy(visits, "browser", UNKNOWN),
      devices: countBy(visits, "device", UNKNOWN),
      recent: visits.slice(0, 50).map((visit) => ({
        path: visit.path,
        referrer: visit.referrer ?? "",
        country: visit.country ?? "",
        city: visit.city ?? "",
        browser: visit.browser ?? "",
        device: visit.device ?? "",
        createdAt: visit.createdAt,
      })),
    };
  },
});
