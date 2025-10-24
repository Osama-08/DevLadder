import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { headers } from "next/headers";
import { NextRequest } from "next/server";
import Stripe from "stripe";

export async function POST(request: NextRequest) {
  const body = await request.text();

  const headerList = await headers();

  const signature = headerList.get("Stripe-Signature") as string;

  let event: Stripe.Event;

  try {
    event = await stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET as string
    );
  } catch (error: unknown) {
    console.log("Error in stripe webhook", error);

    return new Response("webhook error", { status: 400 });
  }

  const data = event.data.object as Stripe.Checkout.Session;
  // console.log("stripe webhook data", data);

  if (event.type === "checkout.session.completed") {
    const courseId = data.metadata?.courseId;
    const customerId = data.customer as string;

    if (!courseId || !customerId) {
      throw new Error("Missing course id or customer id");
    }

    // console.log("Data is ", data);

    const user = await prisma.user.findUnique({
      where: {
        stripeCustomerId: customerId,
      },
    });

    // console.log("user found .", user);

    if (!user) {
      throw new Error("User not found");
    }
    // console.log("enrollment id is", data.metadata?.enrollmentId);

    await prisma.enrollment.update({
      where: {
        id: data.metadata?.enrollmentId as string,
      },

      data: {
        status: "Active",
        userId: user.id,
        courseId: courseId,
        amount: data.amount_total as number,
      },
    });
  }

  return new Response("ok", { status: 200 });
}
