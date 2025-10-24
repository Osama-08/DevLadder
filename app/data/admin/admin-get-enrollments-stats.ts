import "server-only";

import { prisma } from "@/lib/db";
import { requireAdmin } from "./require-admin";

export async function adminGetEnrollmentStats() {
  await requireAdmin();

  const thirtyOneDateAgos = new Date();

  thirtyOneDateAgos.setDate(thirtyOneDateAgos.getDate() - 31);

  const enrollments = await prisma.enrollment.findMany({
    where: {
      createdAt: {
        gte: thirtyOneDateAgos,
      },
    },
    select: {
      createdAt: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  const thirtyOneDays: { date: string; enrollment: number }[] = [];

  for (let i = 30; i >= 0; i--) {
    const date = new Date();

    date.setDate(date.getDate() - i);

    thirtyOneDays.push({
      date: date.toISOString().split("T")[0],
      enrollment: 0,
    });
  }

  enrollments.forEach((enrollment) => {
    const enrollmentDate = enrollment.createdAt.toISOString().split("T")[0];
    const dayIndex = thirtyOneDays.findIndex(
      (day) => day.date === enrollmentDate
    );

    if (dayIndex !== -1) {
      thirtyOneDays[dayIndex].enrollment++;
    }
  });

  return thirtyOneDays;
}
