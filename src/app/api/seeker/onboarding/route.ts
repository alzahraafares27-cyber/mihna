
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const workplaceValues = ["REMOTE", "ONSITE", "HYBRID"] as const;
const scheduleValues = ["FULL_TIME", "PART_TIME", "FLEXIBLE"] as const;
const opportunityValues = [
  "JOB",
  "TEMPORARY_CONTRACT",
  "INTERNSHIP",
] as const;

const schema = z.object({
  notes: z.string().max(2000).optional().nullable(),
  acceptableWorkplaces: z.array(z.enum(workplaceValues)).max(3).optional(),
  acceptableSchedules: z.array(z.enum(scheduleValues)).max(3).optional(),
  acceptableOpportunityTypes: z.array(z.enum(opportunityValues)).max(3).optional(),
});

export async function GET() {
  const user = await getCurrentUser();

  if (!user || user.role !== "SEEKER") {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const seeker = await db.seekerProfile.findUnique({
    where: { userId: user.id },
    select: {
      id: true,
      notes: true,
      acceptableWorkplaces: true,
      acceptableSchedules: true,
      acceptableOpportunityTypes: true,
      onboarded: true,
      cvFileName: true,
      cvUploadedAt: true,
    },
  });

  return NextResponse.json({ seeker });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();

  if (!user || user.role !== "SEEKER") {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  const updated = await db.seekerProfile.update({
    where: { userId: user.id },
    data: {
      ...(parsed.data.notes !== undefined && {
        notes: parsed.data.notes,
      }),
      ...(parsed.data.acceptableWorkplaces !== undefined && {
        acceptableWorkplaces: parsed.data.acceptableWorkplaces,
      }),
      ...(parsed.data.acceptableSchedules !== undefined && {
        acceptableSchedules: parsed.data.acceptableSchedules,
      }),
      ...(parsed.data.acceptableOpportunityTypes !== undefined && {
        acceptableOpportunityTypes: parsed.data.acceptableOpportunityTypes,
      }),
      onboarded: true,
    },
  });

  return NextResponse.json({ seeker: updated });
}
