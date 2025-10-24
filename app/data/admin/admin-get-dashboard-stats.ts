import "server-only";

import { prisma } from "@/lib/db";
import { requireAdmin } from "./require-admin";

export async function getAdminDashboardStats() {
  const [totalUsers, totalCustomers, totalCourses, totalLessons] =
    await Promise.all([
      prisma.user.count(),
      prisma.course.count({
        where: {
          enrollments: {
            some: {},
          },
        },
      }),
      prisma.course.count(),
      prisma.lesson.count(),
    ]);

  return {
    totalUsers,
    totalCustomers,
    totalCourses,
    totalLessons,
  };
}
