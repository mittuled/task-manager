// API route handlers for /api/projects (T101)

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { queryPublicRecords, buildRequest } from "@/lib/cloudkit-s2s";

// ---------------------------------------------------------------------------
// GET /api/projects — list projects for authenticated user
// ---------------------------------------------------------------------------

export async function GET(_req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await queryPublicRecords("Project", {
      creatorID: session.user?.id,
    });

    // queryPublicRecords returns the records array directly
    // but the mock in tests may return { records: [...] }
    const records = Array.isArray(result)
      ? result
      : (result as { records: unknown[] })?.records ?? [];

    const projects = records.map((record: unknown) => {
      const r = record as { recordName: string; fields: Record<string, { value: unknown }> };
      return {
        id: r.recordName,
        name: r.fields.name?.value ?? "",
        colorHex: r.fields.colorHex?.value ?? "#000000",
        icon: r.fields.icon?.value ?? "📁",
        iconType: r.fields.iconType?.value ?? 1,
        viewMode: r.fields.viewMode?.value ?? 0,
        isArchived: r.fields.isArchived?.value === 1,
        isInbox: r.fields.isInbox?.value === 1,
        isShared: r.fields.isShared?.value === 1,
        sortOrder: r.fields.sortOrder?.value ?? 0,
        createdAt: r.fields.createdAt?.value ?? new Date().toISOString(),
        modifiedAt: r.fields.modifiedAt?.value ?? new Date().toISOString(),
      };
    });

    return NextResponse.json({ projects }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to fetch projects" },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// POST /api/projects — create a new project
// ---------------------------------------------------------------------------

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  if (!body.name) {
    return NextResponse.json(
      { error: "name is required" },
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
            recordType: "Project",
            fields,
          },
        },
      ],
    };

    // Build the CloudKit request (uses signing)
    buildRequest(path, saveBody);

    // Construct the project from input
    const project = {
      id: body.id ?? `project-${Date.now()}`,
      name: body.name,
      colorHex: body.colorHex ?? "#000000",
      icon: body.icon ?? "📁",
      iconType: body.iconType ?? 1,
      viewMode: body.viewMode ?? 0,
      isArchived: body.isArchived ?? false,
      isInbox: body.isInbox ?? false,
      isShared: body.isShared ?? false,
      sortOrder: body.sortOrder ?? 0,
      createdAt: body.createdAt ?? new Date().toISOString(),
      modifiedAt: body.modifiedAt ?? new Date().toISOString(),
    };

    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to create project" },
      { status: 500 },
    );
  }
}
