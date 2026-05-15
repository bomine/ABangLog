import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getAuthEnv } from "./env";

export const SESSION_COOKIE = "escape_admin_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 6;

function secretKey() {
  return new TextEncoder().encode(getAuthEnv().SESSION_SECRET);
}

export async function createSessionToken() {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(secretKey());
}

export async function isAdminRequest() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return false;

  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function requireAdmin() {
  const isAdmin = await isAdminRequest();
  if (!isAdmin) {
    return Response.json({ error: "관리자 로그인이 필요합니다." }, { status: 401 });
  }

  return null;
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/"
  };
}
