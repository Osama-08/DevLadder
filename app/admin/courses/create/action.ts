"use server";
import { requireAdmin } from "@/app/data/admin/require-admin";
import arcjet, { fixedWindow } from "@/lib/arcjet";
import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { ApiResponse } from "@/lib/types";
import { courseSchema, CourseSchemaType } from "@/lib/zodSchema";
import { request } from "@arcjet/next";

const aj = arcjet.withRule(
  fixedWindow({
    mode: "LIVE",
    window: "1m",
    max: 5,
  })
);

export async function CreateCourse(
  values: CourseSchemaType
): Promise<ApiResponse> {
  const session = await requireAdmin();

  try {
    const req = await request();

    const decision = await aj.protect(req, {
      fingerprint: session.user.id as string,
    });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return { message: "Too many requests", status: "error" };
      }
      return {
        message: "Bot detected,if you are not a bot please contact support",
        status: "error",
      };
    }

    const validation = courseSchema.safeParse(values);
    if (!validation.success) {
      return { message: "Invalid request body", status: "error" };
    }

    const product = await stripe.products.create({
      name: validation.data.title,
      description: validation.data.smallDescription,
      default_price_data: {
        currency: "usd",
        unit_amount: validation.data.price * 100,
      },
    });

    const data = await prisma.course.create({
      data: {
        ...validation.data,
        userId: session.user.id,
        stripePriceId: product.default_price as string,
      },
    });

    if (!data) {
      return { message: "Failed to create course", status: "error" };
    }
    return { message: "Course created successfully", status: "success" };
  } catch (error: unknown) {
    console.log("Error in creating course", error);
    return { message: "Failed to create course", status: "error" };
  }
}
