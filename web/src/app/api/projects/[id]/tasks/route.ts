// API route handler for /api/projects/[id]/tasks (T102)

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { queryPublicRecords } from "@/lib/cloudkit-s2s";

// ---------------------------------------------------------------------------
// GET /api/projects/[id]/tasks — list tasks for a specific project
// ---------------------------------------------------------------------------

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;

  try {
    const result = await queryPublicRecords("Task", {
      projectId: id,
    });

    // queryPublicRecords returns the records array directly
    // but the mock in tests may return { records: [...] }
    const records = Array.isArray(result)
      ? result
      : (result as { records: unknown[] })?.records ?? [];

    const tasks = records.map((record: unknown) => {
      const r = record as { recordName: string; fields: Record<string, { value: unknown }> };
      return {
        id: r.recordName,
        title: r.fields.title?.value ?? "",
        isCompleted: r.fields.isCompleted?.value === 1,
        priority: r.fields.priority?.value ?? 3,
        projectId: r.fields.projectId?.value ?? "",
        itemType: r.fields.itemType?.value ?? 0,
        hasTime: r.fields.hasTime?.value ?? false,
        isPinned: r.fields.isPinned?.value ?? false,
        sortOrder: r.fields.sortOrder?.value ?? 0,
        createdAt: r.fields.createdAt?.value ?? new Date().toISOString(),
        modifiedAt: r.fields.modifiedAt?.value ?? new Date().toISOString(),
      };
    });

    return NextResponse.json({ tasks }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to fetch project tasks" },
      { status: 500 },
    );
  }
}
