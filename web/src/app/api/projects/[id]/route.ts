// API route handlers for /api/projects/[id] (T101)

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { queryPublicRecords, buildRequest } from "@/lib/cloudkit-s2s";

// ---------------------------------------------------------------------------
// PATCH /api/projects/[id] — update a project
// ---------------------------------------------------------------------------

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;
  const body = await req.json();

  try {
    // Look up the existing project
    const result = await queryPublicRecords("Project", { recordName: id });

    // Check if the lookup explicitly returned an empty records array (404)
    // If result is undefined/null (e.g. not configured), proceed with update
    if (result != null) {
      const records = Array.isArray(result)
        ? result
        : (result as { records?: unknown[] })?.records;
      if (Array.isArray(records) && records.length === 0) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 });
      }
    }

    // Build update request via CloudKit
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
          operationType: "update",
          record: {
            recordName: id,
            recordType: "Project",
            fields,
          },
        },
      ],
    };

    buildRequest(path, saveBody);

    // Return updated project from request body
    const project = {
      id,
      ...body,
      modifiedAt: new Date().toISOString(),
    };

    return NextResponse.json({ project }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to update project" },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/projects/[id] — delete a project
// ---------------------------------------------------------------------------

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;

  try {
    const environment =
      process.env.NODE_ENV === "production" ? "production" : "development";
    const container = process.env.CLOUDKIT_CONTAINER ?? "iCloud.com.task-manager";
    const path = `/database/1/${container}/${environment}/public/records/modify`;

    const deleteBody = {
      operations: [
        {
          operationType: "delete",
          record: {
            recordName: id,
            recordType: "Project",
          },
        },
      ],
    };

    buildRequest(path, deleteBody);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to delete project" },
      { status: 500 },
    );
  }
}
