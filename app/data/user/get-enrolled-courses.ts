"server-only";

import { prisma } from "@/lib/db";
import { requireUser } from "./require-user";

export async function getUserEnrolledCourses() {
  const user = await requireUser();

  const data = prisma.enrollment.findMany({
    where: {
      userId: user.id,
      status: "Active",
    },
    select: {
      Course: {
        select: {
          id: true,
          title: true,
          smallDescription: true,
          duration: true,
          level: true,
          fileKey: true,
          slug: true,
          userId: true,
          chapters: {
            select: {
              id: true,
              title: true,
              lessons: {
                select: {
                  id: true,
                  title: true,
                  lessonProgress: {
                    where: {
                      userId: user.id,
                    },
                    select: {
                      completed: true,
                      lessonId: true,
                      id: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  return data;
}

export type EnrolledCourseType = Awaited<
  ReturnType<typeof getUserEnrolledCourses>
>[0];
