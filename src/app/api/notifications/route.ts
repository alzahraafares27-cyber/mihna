
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const totalStart = performance.now();

  const authStart = performance.now();
  const user = await getCurrentUser();
  const authMs = performance.now() - authStart;

  if (!user) {
    console.info("[api/notifications] timing:", {
      authMs: Math.round(authMs),
      totalMs: Math.round(performance.now() - totalStart),
    });

    return NextResponse.json({ notifications: [] });
  }

  const queryStart = performance.now();

  const notifications = await db.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 60,
  });

  const queryMs = performance.now() - queryStart;
  const totalMs = performance.now() - totalStart;

  console.info("[api/notifications] timing:", {
    authMs: Math.round(authMs),
    queryMs: Math.round(queryMs),
    totalMs: Math.round(totalMs),
    count: notifications.length,
  });

  return NextResponse.json({
    notifications: notifications.map((n) => ({
      ...n,
      data: n.dataJson ? JSON.parse(n.dataJson) : null,
    })),
  });
}
