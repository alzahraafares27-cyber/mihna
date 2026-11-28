import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "COMPANY")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const company = await db.company.findUnique({
    where: { userId: user.id },
    select: { id: true, name: true, industry: true, description: true, onboarded: true },
  });
  const jobs = await db.job.findMany({
    where: { companyId: company?.id },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, title: true, status: true, createdAt: true },
  });
  return NextResponse.json({ company, jobs });
}

export async function PATCH(req: NextRequest) {
  // وضع علامة "أكملت الإعداد" بعد أن تنشر الشركة وظيفتها الأولى
  const user = await getCurrentUser();
  if (!user || user.role !== "COMPANY")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  await db.company.update({
    where: { userId: user.id },
    data: { onboarded: true },
  });
  return NextResponse.json({ ok: true });
}
