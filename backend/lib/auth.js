import crypto from "node:crypto";
import { cookies } from "next/headers";
import { connectDB } from "@backend/lib/db";
import { getEnv } from "@backend/lib/env";
import { ForbiddenError, UnauthorizedError } from "@backend/lib/errors";
import Session from "@backend/models/Session";
import User from "@backend/models/User";

export const SESSION_COOKIE_NAME = "lumora_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function hashSessionToken(rawToken) {
  const secret = getEnv("AUTH_SECRET", "lumora-dev-fallback-secret-change-me");
  return crypto.createHmac("sha256", secret).update(rawToken).digest("hex");
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== "string" || !storedHash.includes(":")) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;

  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function serializeSafeUser(user) {
  if (!user) return null;
  return {
    id: String(user._id || user.id),
    name: user.name,
    email: user.email,
    role: user.role || "user",
    handle: user.handle || "",
    bio: user.bio || "",
    avatar: user.avatar || "",
    tier: user.tier || "Reader",
    readingGoal: user.readingGoal ?? 12,
    favoriteGenre: user.favoriteGenre || "Fiction",
    preferredFormat: user.preferredFormat || "Hardcover",
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function getSessionCookieOptions(expiresAt) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  };
}

export async function createSession(userId) {
  await connectDB();
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await Session.create({
    userId,
    tokenHash,
    expiresAt,
  });

  return { rawToken, expiresAt };
}

export async function invalidateSession(rawToken) {
  if (!rawToken) return;
  try {
    await connectDB();
    const tokenHash = hashSessionToken(rawToken);
    await Session.deleteOne({ tokenHash });
  } catch {
    // Allow logout to clear cookie gracefully even if DB is unavailable
  }
}

export async function getCurrentSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  await connectDB();
  const tokenHash = hashSessionToken(rawToken);
  const session = await Session.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
  }).lean();

  if (!session) return null;

  const user = await User.findById(session.userId).lean();
  if (!user) return null;

  return { session, user, rawToken };
}

export async function getCurrentUser() {
  const current = await getCurrentSession();
  return current ? serializeSafeUser(current.user) : null;
}

export async function requireAuth() {
  const current = await getCurrentSession();
  if (!current) {
    throw new UnauthorizedError();
  }
  return current.user;
}

export async function requireAdmin() {
  const user = await requireAuth();
  if (user.role !== "admin") {
    throw new ForbiddenError("Administrator access required");
  }
  return user;
}
