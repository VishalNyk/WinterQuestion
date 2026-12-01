import "server-only";
import { createHash, createHmac, timingSafeEqual } from "crypto";

export const ADMIN_COOKIE_NAME = "admin_session";

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

export function verifyAdminPassword(provided: string | null | undefined): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !provided) return false;
  return timingSafeEqual(sha256(provided), sha256(expected));
}

export function createAdminSessionToken(): string {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) {
    throw new Error("Missing ADMIN_PASSWORD");
  }
  return createHmac("sha256", secret).update("admin-session-v1").digest("hex");
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  const expectedSecret = process.env.ADMIN_PASSWORD;
  if (!expectedSecret || !token) return false;
  const expectedToken = createAdminSessionToken();
  return timingSafeEqual(sha256(token), sha256(expectedToken));
}
