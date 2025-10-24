import { env } from "@/lib/env";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3 } from "@/lib/S3Client";
import arcjet, { fixedWindow } from "@/lib/arcjet";
import { requireAdmin } from "@/app/data/admin/require-admin";

const fileUploadSchema = z.object({
  fileName: z.string().min(1, "File name is required"),
  contentType: z.string().min(1, "Content type is required"),
  size: z.number().min(1, "File size is required"),
  isImage: z.boolean(),
});

export async function POST(request: NextRequest) {
  const aj = arcjet.withRule(
    fixedWindow({
      mode: "LIVE",
      window: "1m",
      max: 5,
    })
  );

  const session = await requireAdmin();
  try {
    const decision = await aj.protect(request, {
      fingerprint: session.user.id as string,
    });

    if (decision.isDenied()) {
      return NextResponse.json({ error: "too many requests" }, { status: 401 });
    }

    const body = await request.json();

    const validatonResult = fileUploadSchema.safeParse(body);

    if (!validatonResult.success) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    const { fileName, contentType, size } = validatonResult.data;

    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const uniqueKey = `${uuidv4()}_${safeName}`;

    const command = new PutObjectCommand({
      Bucket: env.NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES,
      ContentType: contentType,
      ContentLength: size,
      Key: uniqueKey,
    });

    const preSignedUrl = await getSignedUrl(s3, command, {
      expiresIn: 360,
    });

    const response = {
      preSignedUrl,
      key: uniqueKey,
    };

    return NextResponse.json(response);
  } catch (error: unknown) {
    console.log("error occured in upload route", error);
    return NextResponse.json(
      { error: "Failed to generate pre-signed URL" },
      { status: 500 }
    );
  }
}
