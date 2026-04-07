import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";
import { db } from "./db";

const scryptAsync = promisify(scrypt);

/**
 * Hash a password using scrypt with a random salt.
 * Returns "salt:hash" format.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${derivedKey.toString("hex")}`;
}

/**
 * Verify a password against a stored hash.
 * Stored hash format: "salt:hash"
 */
export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
  return key === derivedKey.toString("hex");
}

/**
 * Generate a secure random session token.
 */
export function generateSessionToken(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Create a new session for an admin user.
 * Returns the session token.
 */
export async function createSession(
  adminId: string,
  expiresInDays: number = 7
): Promise<string> {
  const token = generateSessionToken();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiresInDays);

  await db.session.create({
    data: {
      token,
      adminId,
      expiresAt,
    },
  });

  return token;
}

/**
 * Validate a session token and return the admin info if valid.
 */
export async function validateSession(token: string) {
  const session = await db.session.findUnique({
    where: { token },
    include: { admin: true },
  });

  if (!session) return null;

  // Check expiration
  if (session.expiresAt < new Date()) {
    await db.session.delete({ where: { id: session.id } });
    return null;
  }

  return {
    id: session.admin.id,
    username: session.admin.username,
    createdAt: session.createdAt,
  };
}

/**
 * Destroy a session (logout).
 */
export async function destroySession(token: string): Promise<void> {
  await db.session.deleteMany({ where: { token } });
}

/**
 * Ensure the default admin user exists.
 * Creates admin/admin123 if no admin exists.
 */
export async function ensureAdminExists(): Promise<void> {
  const count = await db.admin.count();
  if (count === 0) {
    const hashedPassword = await hashPassword("admin123");
    await db.admin.create({
      data: {
        username: "admin",
        password: hashedPassword,
      },
    });
    console.log("Default admin created: admin / admin123");
  }
}

/**
 * Parse cookies from a request's Cookie header.
 */
export function parseCookies(cookieHeader: string | null): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;

  cookieHeader.split(";").forEach((pair) => {
    const [name, ...rest] = pair.trim().split("=");
    if (name) {
      cookies[name] = rest.join("=");
    }
  });

  return cookies;
}

/**
 * Get the session token from a request's cookies.
 */
export function getSessionToken(request: Request): string | null {
  const cookieHeader = request.headers.get("cookie");
  const cookies = parseCookies(cookieHeader);
  return cookies["session_token"] || null;
}

/**
 * Create a cookie string for setting a session.
 */
export function createSessionCookie(token: string): string {
  const maxAge = 7 * 24 * 60 * 60; // 7 days
  return `session_token=${token}; HttpOnly; Path=/; SameSite=Strict; Max-Age=${maxAge}`;
}

/**
 * Create a cookie string for clearing a session.
 */
export function createClearSessionCookie(): string {
  return "session_token=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0";
}
