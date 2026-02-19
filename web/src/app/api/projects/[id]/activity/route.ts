// API route handlers for /api/projects/[id]/activity (T241)

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { queryPublicRecords } from "@/lib/cloudkit-s2s";

// ---------------------------------------------------------------------------
// GET /api/projects/[id]/activity — list activity feed for a project
// ---------------------------------------------------------------------------

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const projectId = params.id;

    const records = (await queryPublicRecords("TMActivity", {
      projectId,
    })) as Array<{
      recordName: string;
      fields: Record<string, { value: unknown }>;
    }>;

    let activities = records.map((r) => ({
      id: r.recordName,
      actionType: r.fields.actionType?.value ?? "",
      actorID: r.fields.actorID?.value ?? "",
      actorName: r.fields.actorName?.value ?? "",
      targetType: r.fields.targetType?.value ?? "",
      targetID: r.fields.targetID?.value ?? "",
      targetTitle: r.fields.targetTitle?.value ?? "",
      details: r.fields.details?.value ?? "",
      createdAt: r.fields.createdAt?.value ?? new Date().toISOString(),
      projectId: r.fields.projectId?.value ?? projectId,
    }));

    // Filter by action type if provided
    const url = new URL(req.url);
    const actionFilter = url.searchParams.get("action");
    if (actionFilter) {
      activities = activities.filter((a) => a.actionType === actionFilter);
    }

    // Apply pagination limit if provided
    const limitParam = url.searchParams.get("limit");
    if (limitParam) {
      const limit = parseInt(limitParam, 10);
      if (!isNaN(limit) && limit > 0) {
        activities = activities.slice(0, limit);
      }
    }

    return NextResponse.json({ activities });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to fetch activities" },
      { status: 500 },
    );
  }
}
