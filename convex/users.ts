import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { vGithubProfile } from "@convex-dev/auth/methods/github/server";
import { getAdminUser } from "./lib";

export const createUser = internalMutation({
  args: {
    method: v.object({
      name: v.literal("github"),
      profile: vGithubProfile,
    }),
  },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    const profile = args.method.profile;
    return await ctx.db.insert("users", {
      name: profile.name,
      email: profile.email,
      login: profile.login,
      avatarUrl: profile.avatarUrl,
    });
  },
});

/** The signed-in user, if any. */
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;

    const user = await ctx.db.get("users", userId);
    if (user === null) return null;

    return {
      id: user._id,
      name: user.name ?? null,
      email: user.email ?? null,
      login: user.login ?? null,
    };
  },
});

/** True when the signed-in GitHub account is the portfolio admin. */
export const isAdmin = query({
  args: {},
  handler: async (ctx) => {
    return (await getAdminUser(ctx)) !== null;
  },
});
