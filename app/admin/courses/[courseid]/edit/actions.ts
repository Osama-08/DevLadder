"use server";

import { requireAdmin } from "@/app/data/admin/require-admin";
import arcjet, { fixedWindow } from "@/lib/arcjet";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import {
  chapterSchema,
  ChapterSchemaType,
  courseSchema,
  CourseSchemaType,
  lessonSchema,
  LessonSchemaType,
} from "@/lib/zodSchema";
import { request } from "@arcjet/next";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library"; // ✅ correct import
import { revalidatePath } from "next/cache";

const aj = arcjet.withRule(
  fixedWindow({
    mode: "LIVE",
    window: "1m",
    max: 5,
  })
);

export async function editCourse(
  data: CourseSchemaType,
  courseId: string
): Promise<ApiResponse> {
  const session = await requireAdmin();

  try {
    const req = await request();

    const decision = await aj.protect(req, {
      fingerprint: session.session.id as string,
    });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return { message: "Too many requests", status: "error" };
      }
      return {
        message: "Bot detected, if you are not a bot please contact support",
        status: "error",
      };
    }

    const result = courseSchema.safeParse(data);
    // console.log("result", result, session.session.id);
    // console.log("session is", session);

    if (!result.success) {
      console.error("❌ Zod Validation Error:", result.error.flatten());
      return { message: "Invalid request body", status: "error" };
    }

    await prisma.course.update({
      where: {
        id: courseId,
        userId: session.user.id,
      },
      data: {
        ...result.data,
      },
    });

    return { message: "Course updated successfully", status: "success" };
  } catch (error: unknown) {
    if (error instanceof PrismaClientKnownRequestError) {
      console.error("❌ Prisma Known Error in editCourse:", {
        code: error.code,
        message: error.message,
        meta: error.meta,
      });
    } else if (error instanceof Error) {
      console.error("❌ General Error in editCourse:", {
        name: error.name,
        message: error.message,
        stack: error.stack,
      });
    } else {
      console.error("❌ Unknown non-error thrown in editCourse:", error);
    }

    return { message: "Failed to update course", status: "error" };
  }
}

export async function reOrderLesson(
  chapterId: string,
  lessons: { id: string; position: number }[],
  courseId: string
): Promise<ApiResponse> {
  await requireAdmin();
  try {
    if (
      !chapterId ||
      !lessons ||
      !courseId ||
      !Array.isArray(lessons) ||
      lessons.length <= 0
    ) {
      return { message: "no lessons provided for reordering", status: "error" };
    }

    const update = lessons.map((lesson) =>
      prisma.lesson.update({
        where: { id: lesson.id, chapterId: chapterId },
        data: { position: lesson.position },
      })
    );

    await prisma.$transaction(update);

    revalidatePath(`/admin/courses/${courseId}/edit`);

    return { message: "Lessons reordered successfully", status: "success" };
  } catch (error: unknown) {
    console.log("Error occured in reOrderLesson action", error);
    return { message: "Failed to reorder lessons", status: "error" };
  }
}

export async function reOrderChapters(
  courseId: string,
  chapters: { id: string; position: number }[]
): Promise<ApiResponse> {
  await requireAdmin();
  try {
    if (
      !courseId ||
      !chapters ||
      !Array.isArray(chapters) ||
      chapters.length <= 0
    ) {
      return {
        message: "no chapters provided for reordering",
        status: "error",
      };
    }

    const updates = chapters.map((chapter) =>
      prisma.chapter.update({
        where: { id: chapter.id, courseId: courseId },
        data: { position: chapter.position },
      })
    );

    await prisma.$transaction(updates);

    revalidatePath(`/admin/courses/${courseId}/edit`);

    return { message: "Chapters reordered successfully", status: "success" };
  } catch (error: unknown) {
    console.log("Error occured in reOrderChapter action", error);
    return { message: "Failed to reorder chapters", status: "error" };
  }
}

export async function createChapter(
  values: ChapterSchemaType
): Promise<ApiResponse> {
  await requireAdmin();
  try {
    const result = chapterSchema.safeParse(values);

    if (!result.success) {
      console.error("❌ Zod Validation Error:", result.error.flatten());
      return { message: "Invalid request body", status: "error" };
    }

    await prisma.$transaction(async (tx) => {
      const maxPosition = await tx.chapter.findFirst({
        where: {
          courseId: result.data.courseId,
        },
        select: {
          position: true,
        },
        orderBy: {
          position: "desc",
        },
      });

      await tx.chapter.create({
        data: {
          title: result.data.name,
          courseId: result.data.courseId,
          position: (maxPosition?.position ?? 0) + 1,
        },
      });
    });

    revalidatePath(`/admin/courses/${result.data.courseId}/edit`);

    return { message: "Chapter created successfully", status: "success" };
  } catch (error: unknown) {
    console.log("Error occured in create Chapter action", error);
    return { message: "Failed to create chapters", status: "error" };
  }
}

export async function createLesson(
  values: LessonSchemaType
): Promise<ApiResponse> {
  await requireAdmin();
  try {
    const result = lessonSchema.safeParse(values);

    if (!result.success) {
      console.error("❌ Zod Validation Error:", result.error.flatten());
      return { message: "Invalid request body", status: "error" };
    }

    await prisma.$transaction(async (tx) => {
      const maxPosition = await tx.lesson.findFirst({
        where: {
          chapterId: result.data.chapterId,
        },
        select: {
          position: true,
        },
        orderBy: {
          position: "desc",
        },
      });

      await tx.lesson.create({
        data: {
          title: result.data.name,
          description: result.data.description,
          videoKey: result.data.videoKey,
          thumbnailKey: result.data.thumbnailKey,
          chapterId: result.data.chapterId,
          position: (maxPosition?.position ?? 0) + 1,
        },
      });
    });

    revalidatePath(`/admin/courses/${result.data.courseId}/edit`);

    return { message: "lesson created successfully", status: "success" };
  } catch (error: unknown) {
    console.log("Error occured in create lesson action", error);
    return { message: "Failed to create lessons", status: "error" };
  }
}

export async function deleteLesson({
  chapterId,
  courseId,
  lessonId,
}: {
  chapterId: string;
  courseId: string;
  lessonId: string;
}): Promise<ApiResponse> {
  await requireAdmin();
  try {
    const chapterWithLessons = await prisma.chapter.findUnique({
      where: {
        id: chapterId,
      },
      select: {
        lessons: {
          orderBy: {
            position: "asc",
          },
          select: {
            id: true,
            position: true,
          },
        },
      },
    });

    if (!chapterWithLessons) {
      return { message: "Chapter not found", status: "error" };
    }

    const lessons = chapterWithLessons.lessons;

    const lessonToDelete = lessons.find((lesson) => lessonId === lesson.id);
    if (!lessonToDelete) {
      return { message: "Lesson not found", status: "error" };
    }

    const remainingLessons = lessons.filter((lesson) => lesson.id !== lessonId);

    const updates = remainingLessons.map((lesson, index) => {
      return prisma.lesson.update({
        where: { id: lesson.id },
        data: { position: index + 1 },
      });
    });

    await prisma.$transaction([
      ...updates,
      prisma.lesson.delete({
        where: {
          id: lessonId,
          chapterId: chapterId,
        },
      }),
    ]);

    revalidatePath(`/admin/courses/${courseId}/edit`);

    return { message: "lesson deleted successfully", status: "success" };
  } catch (error: unknown) {
    console.log("Error occured in delete lesson action", error);
    return { message: "Failed to delete lessons", status: "error" };
  }
}

export async function deletechapter({
  chapterId,
  courseId,
}: {
  chapterId: string;
  courseId: string;
}): Promise<ApiResponse> {
  await requireAdmin();
  try {
    const courseWithChapters = await prisma.course.findUnique({
      where: {
        id: courseId,
      },
      select: {
        chapters: {
          orderBy: {
            position: "asc",
          },
          select: {
            id: true,
            position: true,
          },
        },
      },
    });

    if (!courseWithChapters) {
      return { message: "Course not found", status: "error" };
    }

    const chapters = courseWithChapters.chapters;

    const chapterToDelete = chapters.find((chap) => chapterId === chap.id);
    if (!chapterToDelete) {
      return { message: "chapter not found", status: "error" };
    }

    const remainingChapters = chapters.filter(
      (chapter) => chapter.id !== chapterId
    );

    const updates = remainingChapters.map((chapter, index) => {
      return prisma.chapter.update({
        where: { id: chapter.id },
        data: { position: index + 1 },
      });
    });

    await prisma.$transaction([
      ...updates,
      prisma.chapter.delete({
        where: {
          id: chapterId,
        },
      }),
    ]);

    revalidatePath(`/admin/courses/${courseId}/edit`);

    return { message: "chapter deleted successfully", status: "success" };
  } catch (error: unknown) {
    console.log("Error occured in delete chapter action", error);
    return { message: "Failed to delete chapter", status: "error" };
  }
}
