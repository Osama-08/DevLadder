import "server-only";

import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";

import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db";
import { env } from "./env";
import { resend } from "./resend";
import { emailOTP } from "better-auth/plugins";
import { otpTemplate } from "@/constants/constants";
// simple OTP email template (non-React, DevLadder style)

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  socialProviders: {
    github: {
      clientId: env.AUTH_GITHUB_CLIENT_ID,
      clientSecret: env.AUTH_GITHUB_CLIENT_SECRET,
    },
  },
  plugins: [
    emailOTP({
      async sendVerificationOTP({ email, otp }) {
        await resend.emails.send({
          from: "DevLadder <onboarding@resend.dev>",
          to: [email],
          subject: "Your DevLadder OTP Code",
          html: otpTemplate(otp),
        });
      },
    }),
    admin(),
  ],
});
