"use server";

import { requireAdmin } from "@/app/data/admin/require-admin";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import { lessonSchema, LessonSchemaType } from "@/lib/zodSchema";

export async function updateLesson(
  values: LessonSchemaType,
  lessonId: string
): Promise<ApiResponse> {
  await requireAdmin();
  try {
    const result = lessonSchema.safeParse(values);

    if (!result.success) {
      console.error("❌ Zod Validation Error:", result.error.flatten());
      return { message: "Invalid request body", status: "error" };
    }

    await prisma.lesson.update({
      where: { id: lessonId },
      data: {
        title: result.data.name,
        description: result.data.description,
        videoKey: result.data.videoKey,
        thumbnailKey: result.data.thumbnailKey,
      },
    });

    return { message: "Lesson updated successfully", status: "success" };
  } catch (error: unknown) {
    console.log("Error in updating lesson", error);
    return {
      message: "An unexpected error occured please try again",
      status: "error",
    };
  }
}
