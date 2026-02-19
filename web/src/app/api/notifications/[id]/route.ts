// API route handlers for /api/notifications/[id] (T184)

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { savePublicRecord } from "@/lib/cloudkit-s2s";

// ---------------------------------------------------------------------------
// PATCH /api/notifications/[id] — mark notification as read
// ---------------------------------------------------------------------------

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    const record = (await savePublicRecord(
      "TMNotification",
      { isRead: body.isRead ? 1 : 0 },
      params.id,
    )) as {
      recordName: string;
      fields: Record<string, { value: unknown }>;
    };

    const notification = {
      id: record.recordName,
      notificationType: record.fields.notificationType?.value ?? "",
      isRead: record.fields.isRead?.value === 1,
      actorID: record.fields.actorID?.value ?? "",
      actorName: record.fields.actorName?.value ?? "",
      targetType: record.fields.targetType?.value ?? "",
      targetID: record.fields.targetID?.value ?? "",
      message: record.fields.message?.value ?? "",
      recipientID: record.fields.recipientID?.value ?? "",
      createdAt: record.fields.createdAt?.value ?? new Date().toISOString(),
    };

    return NextResponse.json({ notification });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to update notification" },
      { status: 500 },
    );
  }
}
