import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib";

const SITE_KEY = "site";
const MAX_BYTES = 400_000;

function cleanUrl(value: unknown) {
  if (typeof value !== "string") return undefined;
  const url = value.trim();
  return /^https:\/\/\S+$/i.test(url) ? url : undefined;
}

/** Remove project links that are not full https URLs. */
function sanitizeContent(data: Record<string, unknown>) {
  // JSON clone keeps the V8 isolate free of browser-only helpers.
  const copy = JSON.parse(JSON.stringify(data)) as Record<string, unknown>;

  if (Array.isArray(copy.projects)) {
    copy.projects = copy.projects.map((project: Record<string, unknown>) => ({
      ...project,
      live: cleanUrl(project.live),
      repo: cleanUrl(project.repo),
    }));
  }

  return copy;
}

/** Public site content, or null before the first save from the admin. */
export const get = query({
  args: {},
  handler: async (ctx) => {
    const doc = await ctx.db
      .query("siteContent")
      .withIndex("by_key", (q) => q.eq("key", SITE_KEY))
      .unique();

    if (doc === null) return null;
    return { content: doc.data, updatedAt: doc.updatedAt };
  },
});

/** Save the whole content document. Admin only. */
export const save = mutation({
  args: { data: v.any() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const data = args.data;
    if (data === null || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Content must be an object.");
    }

    if (JSON.stringify(data).length > MAX_BYTES) {
      throw new Error("Content is too large. Shorten some text and try again.");
    }

    const clean = sanitizeContent(data);
    const updatedAt = Date.now();

    const existing = await ctx.db
      .query("siteContent")
      .withIndex("by_key", (q) => q.eq("key", SITE_KEY))
      .unique();

    if (existing === null) {
      await ctx.db.insert("siteContent", {
        key: SITE_KEY,
        data: clean,
        updatedAt,
      });
    } else {
      await ctx.db.patch("siteContent", existing._id, {
        data: clean,
        updatedAt,
      });
    }

    return { updatedAt };
  },
});
