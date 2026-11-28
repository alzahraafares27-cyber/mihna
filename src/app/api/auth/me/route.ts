
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const totalStart = performance.now();

  const authStart = performance.now();
  const user = await getCurrentUser();
  const authMs = performance.now() - authStart;

  if (!user) {
    console.info("[api/auth/me] timing:", {
      authMs: Math.round(authMs),
      totalMs: Math.round(performance.now() - totalStart),
    });

    return NextResponse.json({ user: null });
  }

  const profilesStart = performance.now();

  const [seeker, company] = await Promise.all([
    db.seekerProfile.findUnique({
      where: { userId: user.id },
      select: {
        id: true,
        fullName: true,
        consentShareCv: true,
        consentEmailAlerts: true,
        cvFileName: true,
        cvUploadedAt: true,
        city: true,
        phone: true,
        bio: true,
      },
    }),
    db.company.findUnique({
      where: { userId: user.id },
      select: {
        id: true,
        name: true,
        industry: true,
        city: true,
        website: true,
        description: true,
        alertThreshold: true,
        weeklyReport: true,
      },
    }),
  ]);

  const profilesMs = performance.now() - profilesStart;
  const totalMs = performance.now() - totalStart;

  console.info("[api/auth/me] timing:", {
    authMs: Math.round(authMs),
    profilesMs: Math.round(profilesMs),
    totalMs: Math.round(totalMs),
  });

  return NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
    seekerId: seeker?.id ?? null,
    companyId: company?.id ?? null,
    seeker,
    company,
  });
}
