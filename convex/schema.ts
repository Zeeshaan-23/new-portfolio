import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    login: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  }),

  // One document with key "site" holds the whole portfolio content.
  siteContent: defineTable({
    key: v.string(),
    data: v.any(),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  // Off-screen gallery. Static seed photos keep `src`; uploads use storageId.
  gallery: defineTable({
    name: v.string(),
    description: v.string(),
    alt: v.string(),
    storageId: v.optional(v.id("_storage")),
    src: v.optional(v.string()),
    fileName: v.optional(v.string()),
    size: v.optional(v.number()),
    timestamp: v.number(),
    order: v.number(),
  }),

  // Anonymous page views. No IP address and no cookies.
  visits: defineTable({
    path: v.string(),
    referrer: v.optional(v.string()),
    country: v.optional(v.string()),
    city: v.optional(v.string()),
    browser: v.optional(v.string()),
    device: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_createdAt", ["createdAt"]),
});
