// API route handlers for /api/notifications (T184)

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { queryPublicRecords } from "@/lib/cloudkit-s2s";

// ---------------------------------------------------------------------------
// GET /api/notifications — list notifications for authenticated user
// ---------------------------------------------------------------------------

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const userId =
      (session as { user?: { id?: string } }).user?.id ?? "";

    const filter: Record<string, unknown> = { recipientID: userId };

    const url = new URL(req.url);
    if (url.searchParams.get("unread") === "true") {
      filter.isRead = 0;
    }

    const records = (await queryPublicRecords(
      "TMNotification",
      filter,
    )) as Array<{
      recordName: string;
      fields: Record<string, { value: unknown }>;
    }>;

    const notifications = records.map((r) => ({
      id: r.recordName,
      notificationType: r.fields.notificationType?.value ?? "",
      isRead: r.fields.isRead?.value === 1,
      actorID: r.fields.actorID?.value ?? "",
      actorName: r.fields.actorName?.value ?? "",
      targetType: r.fields.targetType?.value ?? "",
      targetID: r.fields.targetID?.value ?? "",
      message: r.fields.message?.value ?? "",
      recipientID: r.fields.recipientID?.value ?? "",
      createdAt: r.fields.createdAt?.value ?? new Date().toISOString(),
    }));

    return NextResponse.json({ notifications });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to fetch notifications" },
      { status: 500 },
    );
  }
}
