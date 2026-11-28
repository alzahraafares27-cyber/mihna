import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

const SESSION_COOKIE = "mihna_session";
const SESSION_DAYS = 7;

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function newSessionToken(): string {
  return randomBytes(48).toString("hex");
}

export async function createSession(userId: string) {
  const token = newSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.session.create({
    data: { userId, token, expiresAt },
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  return token;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.session.deleteMany({ where: { token } });
  }
  cookieStore.delete(SESSION_COOKIE);
}


export async function getCurrentUser() {
  const totalStart = performance.now();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const sessionStart = performance.now();

  const session = await db.session.findUnique({
    where: { token },
    include: { user: true },
  });

  const sessionMs = performance.now() - sessionStart;

  if (!session) {
    console.info("[auth] timing:", {
      sessionMs: Math.round(sessionMs),
      totalMs: Math.round(performance.now() - totalStart),
    });
    return null;
  }

  if (session.expiresAt < new Date()) {
    const deleteStart = performance.now();
    await db.session.delete({ where: { id: session.id } });

    console.info("[auth] timing:", {
      sessionMs: Math.round(sessionMs),
      deleteMs: Math.round(performance.now() - deleteStart),
      totalMs: Math.round(performance.now() - totalStart),
    });

    return null;
  }

  const updateStart = performance.now();

  const newExpiry = new Date(
    Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
  );

  await db.session.update({
    where: { id: session.id },
    data: { expiresAt: newExpiry },
  });

  const updateMs = performance.now() - updateStart;

  console.info("[auth] timing:", {
    sessionMs: Math.round(sessionMs),
    updateMs: Math.round(updateMs),
    totalMs: Math.round(performance.now() - totalStart),
  });

  return session.user;
}


export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Response("Unauthorized", { status: 401 });
  }
  return user;
}

export async function requireSeeker() {
  const user = await requireUser();
  if (user.role !== "SEEKER") {
    throw new Response("Forbidden", { status: 403 });
  }
  return user;
}

export async function requireCompany() {
  const user = await requireUser();
  if (user.role !== "COMPANY") {
    throw new Response("Forbidden", { status: 403 });
  }
  return user;
}
