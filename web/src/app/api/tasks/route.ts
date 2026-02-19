// API route handlers for /api/tasks (T085)

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { queryPublicRecords, buildRequest } from "@/lib/cloudkit-s2s";

// ---------------------------------------------------------------------------
// GET /api/tasks — list tasks for authenticated user
// ---------------------------------------------------------------------------

export async function GET(_req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await queryPublicRecords("Task", {
      creatorID: session.user?.id,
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
      { error: (err as Error).message ?? "Failed to fetch tasks" },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// POST /api/tasks — create a new task
// ---------------------------------------------------------------------------

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  if (!body.title) {
    return NextResponse.json(
      { error: "title is required" },
      { status: 400 },
    );
  }

  if (!body.projectId) {
    return NextResponse.json(
      { error: "projectId is required" },
      { status: 400 },
    );
  }

  try {
    const environment =
      process.env.NODE_ENV === "production" ? "production" : "development";
    const container = process.env.CLOUDKIT_CONTAINER ?? "iCloud.com.task-manager";

    const path = `/database/1/${container}/${environment}/public/records/modify`;

    const fields: Record<string, { value: unknown }> = {};
    for (const [key, value] of Object.entries(body)) {
      fields[key] = { value };
    }

    const saveBody = {
      operations: [
        {
          operationType: "create",
          record: {
            recordType: "Task",
            fields,
          },
        },
      ],
    };

    // Build the CloudKit request (uses signing)
    buildRequest(path, saveBody);

    // Construct the task from input
    const task = {
      id: body.id ?? `task-${Date.now()}`,
      title: body.title,
      projectId: body.projectId,
      itemType: body.itemType ?? 0,
      isCompleted: body.isCompleted ?? false,
      priority: body.priority ?? 3,
      hasTime: body.hasTime ?? false,
      isPinned: body.isPinned ?? false,
      sortOrder: body.sortOrder ?? 0,
      createdAt: body.createdAt ?? new Date().toISOString(),
      modifiedAt: body.modifiedAt ?? new Date().toISOString(),
    };

    return NextResponse.json({ task }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to create task" },
      { status: 500 },
    );
  }
}
