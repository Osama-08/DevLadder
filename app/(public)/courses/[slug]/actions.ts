"use server";

import { requireUser } from "@/app/data/user/require-user";
import arcjet, { fixedWindow } from "@/lib/arcjet";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { stripe } from "@/lib/stripe";
import { ApiResponse } from "@/lib/types";
import { request } from "@arcjet/next";
import { redirect } from "next/navigation";
import Stripe from "stripe";

const aj = arcjet.withRule(
  fixedWindow({
    mode: "LIVE",
    window: "1m",
    max: 5,
  })
);

export async function enRollInCourseAction(
  courseId: string
): Promise<ApiResponse | never> {
  const user = await requireUser();
  let stripeCustomerId: string;
  let checkOutUrl: string;
  try {
    const req = await request();

    const decision = await aj.protect(req, {
      fingerprint: user.id as string,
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

    const course = await prisma.course.findUnique({
      where: {
        id: courseId,
      },
      select: {
        id: true,
        title: true,

        price: true,

        slug: true,
      },
    });

    if (!course) {
      return {
        message: "Course not found",
        status: "error",
      };
    }

    const userWithStripeCustomerId = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
      select: {
        stripeCustomerId: true,
      },
    });

    if (userWithStripeCustomerId?.stripeCustomerId) {
      stripeCustomerId = userWithStripeCustomerId.stripeCustomerId;
    } else {
      const customer = await stripe.customers.create({
        email: user.email,
        name:
          user?.name && user?.name.length > 0
            ? user?.name
            : user?.email.split("@")[0],
      });
      stripeCustomerId = customer.id;
      await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          stripeCustomerId: stripeCustomerId,
        },
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingEnrollment = await tx.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: user.id,
            courseId: courseId,
          },
        },
        select: {
          status: true,
          id: true,
        },
      });

      if (existingEnrollment?.status === "Active") {
        return {
          message:
            "You are already enrolled in this course,Do you want to pay the course fee again?",
          status: "success",
        };
      }

      let enrollment;

      if (existingEnrollment) {
        enrollment = await tx.enrollment.update({
          where: {
            id: existingEnrollment.id,
          },

          data: {
            status: "Pending",
            amount: course?.price,
            updatedAt: new Date(),
          },
        });
      } else {
        enrollment = await tx.enrollment.create({
          data: {
            userId: user.id,
            courseId: course.id,
            status: "Pending",
            amount: course?.price,
          },
        });
      }

      const checkoutSesson = await stripe.checkout.sessions.create({
        customer: stripeCustomerId,
        line_items: [
          {
            price: "price_1S7wgpCZQ9lbO7ain3g3rL9v",
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${env.BETTER_AUTH_URL}/payment/success`,
        cancel_url: `${env.BETTER_AUTH_URL}/payment/cancel`,
        metadata: {
          enrollmentId: enrollment.id,
          courseId: course.id,
          userId: user.id,
        },
      });

      return {
        enrollment: enrollment,
        checkoutUrl: checkoutSesson.url,
      };
    });

    checkOutUrl = result?.checkoutUrl as string;
  } catch (error: unknown) {
    console.log("Error in enrolling in course", error);

    if (error instanceof Stripe.errors.StripeError) {
      return {
        message: "payment System error. Please try again later",
        status: "error",
      };
    }

    return {
      message: "Failed to enroll in course, please try again",
      status: "error",
    };
  }

  redirect(checkOutUrl);
}
