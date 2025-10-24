import { z } from "zod";
import { courseCategories } from "@/constants/constants";

export const courseLevels = ["Beginner", "Intermediate", "Advanced"] as const;

export const courseStatus = ["Draft", "Published", "Archived"] as const;

export const courseSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 chars")
    .max(50, "Title must be under 50 chars"),
  description: z.string().min(1, "Description is required"),
  fileKey: z.string().min(1, "File key is required"),
  price: z.number().min(1, "Price must be greater than 0"),
  duration: z
    .number()
    .min(1, "Duration must be at least 1")
    .max(400, "Duration cannot exceed 400"),
  level: z.enum(courseLevels, { message: "Invalid level" }),
  smallDescription: z
    .string()
    .min(3, "Small description must be at least 3 chars")
    .max(200, "Small description must be under 200 chars"),
  slug: z.string().min(3, "Slug must be at least 3 chars"),
  status: z.enum(courseStatus, { message: "Invalid status" }),
  category: z.enum(courseCategories, { message: "Invalid category" }),
});

export const chapterSchema = z.object({
  name: z.string().min(1, "Chapter name is required"),
  courseId: z.string().uuid({ message: "Invalid course id" }),
});

export const lessonSchema = z.object({
  name: z.string().min(1, "Lesson name is required"),
  courseId: z.string().uuid({ message: "Invalid course id" }),
  chapterId: z.string().uuid({ message: "Invalid chapter id" }),
  description: z.string().min(1, "Description is required").optional(),
  thumbnailKey: z.string().min(1, "Thumbnail key is required").optional(),
  videoKey: z.string().min(1, "Video key is required").optional(),
});

export type CourseSchemaType = z.infer<typeof courseSchema>;
export type ChapterSchemaType = z.infer<typeof chapterSchema>;

export type LessonSchemaType = z.infer<typeof lessonSchema>;
