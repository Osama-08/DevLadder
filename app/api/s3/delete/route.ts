// app/api/s3/delete/route.ts
import { NextRequest, NextResponse } from "next/server";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "@/lib/S3Client";
import { env } from "@/lib/env";
import arcjet, { fixedWindow } from "@/lib/arcjet";
import { requireAdmin } from "@/app/data/admin/require-admin";

export async function DELETE(request: NextRequest) {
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

    const { key } = await request.json();

    if (!key) {
      return NextResponse.json({ error: "Missing key" }, { status: 400 });
    }

    await s3.send(
      new DeleteObjectCommand({
        Bucket: env.NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES,
        Key: key,
      })
    );

    return NextResponse.json({ message: "Deleted" }, { status: 200 });
  } catch (e: unknown) {
    console.log("Error in deleting file", e);

    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
