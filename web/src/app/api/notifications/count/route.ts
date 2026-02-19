// API route handlers for /api/notifications/count (T184)

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { queryPublicRecords } from "@/lib/cloudkit-s2s";

// ---------------------------------------------------------------------------
// GET /api/notifications/count — return unread notification count
// ---------------------------------------------------------------------------

export async function GET(_req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const userId =
      (session as { user?: { id?: string } }).user?.id ?? "";

    const records = (await queryPublicRecords("TMNotification", {
      recipientID: userId,
      isRead: 0,
    })) as Array<{
      recordName: string;
      fields: Record<string, { value: unknown }>;
    }>;

    // Count only records where isRead is actually 0
    const unreadCount = records.filter(
      (r) => r.fields.isRead?.value === 0,
    ).length;

    return NextResponse.json({ unreadCount });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to fetch notification count" },
      { status: 500 },
    );
  }
}
