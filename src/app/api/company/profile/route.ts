import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const schema = z.object({
  name: z.string().min(2).max(120).optional(),
  industry: z.string().max(80).optional(),
  city: z.string().max(80).optional(),
  website: z.string().url().max(200).or(z.literal("")).optional(),
  description: z.string().max(2000).optional(),
  alertThreshold: z.number().int().min(0).max(100).optional(),
  weeklyReport: z.boolean().optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "COMPANY")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const company = await db.company.findUnique({ where: { userId: user.id } });
  if (!company) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  return NextResponse.json({ company });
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
  return NextResponse.json({ company: updated });
}
