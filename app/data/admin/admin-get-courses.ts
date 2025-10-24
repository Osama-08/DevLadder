import "server-only";

import { prisma } from "@/lib/db";
import { requireAdmin } from "./require-admin";

export async function getAdminCourses() {
  const session = await requireAdmin();
  return await prisma.course.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      title: true,
      smallDescription: true,
      duration: true,
      level: true,
      status: true,
      price: true,
      fileKey: true,
      slug: true,
    },

    where: { userId: session.user.id },
  });
}

export type getAdminCourseType = Awaited<ReturnType<typeof getAdminCourses>>[0];
