import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const schema = z.object({
  alertThreshold: z.number().int().min(0).max(100),
  weeklyReport: z.boolean(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "COMPANY")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const company = await db.company.findUnique({
    where: { userId: user.id },
    select: { alertThreshold: true, weeklyReport: true },
  });
  return NextResponse.json({ alerts: company });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "COMPANY")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  const updated = await db.company.update({
    where: { userId: user.id },
    data: parsed.data,
  });
  return NextResponse.json({ alerts: updated });
}
