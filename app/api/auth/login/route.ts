import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { createSessionToken, sessionCookieOptions, SESSION_COOKIE } from "@/lib/auth";
import { getAuthEnv } from "@/lib/env";
import { loginSchema } from "@/lib/schema";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ error: "PIN을 입력하세요." }, { status: 400 });
  }

  const isValid = await bcrypt.compare(parsed.data.pin, getAuthEnv().ADMIN_PIN_HASH);
  if (!isValid) {
    return Response.json({ error: "PIN이 올바르지 않습니다." }, { status: 401 });
  }

  const token = await createSessionToken();
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, sessionCookieOptions());

  return Response.json({ isAdmin: true });
}
