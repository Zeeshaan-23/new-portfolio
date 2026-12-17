import { getAuthUserId } from "@convex-dev/auth/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";

// Convex exposes deployment env vars on process.env. Declared here so the
// optional admin env vars typecheck without Node types in the Convex project.
declare const process: { env: Record<string, string | undefined> };

type Ctx = QueryCtx | MutationCtx;

function listEnv(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Return the signed-in admin, or null. The admin is set by the
 * ADMIN_GITHUB_LOGINS env var (comma separated GitHub usernames).
 * Default: Zeeshaan-23.
 */
export async function getAdminUser(ctx: Ctx) {
  const userId = await getAuthUserId(ctx);
  if (userId === null) return null;

  const user = await ctx.db.get("users", userId);
  if (user === null) return null;

  const logins = listEnv(process.env.ADMIN_GITHUB_LOGINS ?? "Zeeshaan-23");
  const emails = listEnv(process.env.ADMIN_EMAILS);
  const login = user.login?.toLowerCase();
  const email = user.email?.toLowerCase();

  const isAdmin =
    (login !== undefined && logins.includes(login)) ||
    (email !== undefined && emails.includes(email));

  return isAdmin ? { userId, user } : null;
}

export async function requireAdmin(ctx: Ctx) {
  const admin = await getAdminUser(ctx);
  if (admin === null) {
    throw new Error("Not authorized. Sign in with the admin GitHub account.");
  }
  return admin;
}
