import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib";

/** Public gallery list. Uploaded photos resolve to a storage URL. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const photos = await ctx.db.query("gallery").collect();
    photos.sort((a, b) => a.order - b.order);

    const items = [];
    for (const photo of photos) {
      let url: string | null = null;
      if (photo.storageId !== undefined) {
        url = await ctx.storage.getUrl(photo.storageId);
      }

      items.push({
        id: photo._id,
        name: photo.name,
        description: photo.description,
        alt: photo.alt,
        url: url ?? photo.src ?? null,
        fileName: photo.fileName ?? null,
        size: photo.size ?? null,
        timestamp: photo.timestamp,
      });
    }

    return items;
  },
});

/** One-time upload URL for the admin photo uploader. */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

/** Add one photo row after the file upload (or for an existing static file). */
export const add = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    alt: v.optional(v.string()),
    storageId: v.optional(v.id("_storage")),
    src: v.optional(v.string()),
    fileName: v.optional(v.string()),
    size: v.optional(v.number()),
    timestamp: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    if (args.storageId === undefined && args.src === undefined) {
      throw new Error("A photo needs an uploaded file or a source path.");
    }

    const existing = await ctx.db.query("gallery").collect();
    const nextOrder = existing.reduce(
      (max, photo) => Math.max(max, photo.order),
      -1,
    ) + 1;

    const name = args.name.trim();
    if (!name) throw new Error("Photo name is required.");

    return await ctx.db.insert("gallery", {
      name,
      description: args.description?.trim() ?? "",
      alt: args.alt?.trim() || name,
      storageId: args.storageId,
      src: args.src,
      fileName: args.fileName,
      size: args.size,
      timestamp: args.timestamp ?? Date.now(),
      order: nextOrder,
    });
  },
});

/** Edit a photo's name and description. */
export const update = mutation({
  args: {
    id: v.id("gallery"),
    name: v.string(),
    description: v.string(),
    alt: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const name = args.name.trim();
    if (!name) throw new Error("Photo name is required.");

    await ctx.db.patch("gallery", args.id, {
      name,
      description: args.description.trim(),
      alt: args.alt?.trim() || name,
    });
  },
});

/** Remove a photo and its stored file. */
export const remove = mutation({
  args: { id: v.id("gallery") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const photo = await ctx.db.get("gallery", args.id);
    if (photo === null) return;

    if (photo.storageId !== undefined) {
      await ctx.storage.delete(photo.storageId);
    }
    await ctx.db.delete("gallery", args.id);
  },
});
