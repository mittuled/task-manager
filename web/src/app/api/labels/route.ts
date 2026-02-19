// API route handlers for /api/labels (T146)

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { queryPublicRecords, savePublicRecord } from "@/lib/cloudkit-s2s";

// ---------------------------------------------------------------------------
// GET /api/labels — list all labels
// ---------------------------------------------------------------------------

export async function GET(_req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const records = await queryPublicRecords("TMLabel", {});

    const labels = (records as Array<{
      recordName: string;
      fields: Record<string, { value: unknown }>;
    }>).map((r) => ({
      id: r.recordName,
      name: r.fields.name.value,
      colorHex: r.fields.colorHex.value,
      isPublic: r.fields.isPublic?.value === 1,
      sortOrder: r.fields.sortOrder?.value ?? 0,
      ownerID: r.fields.ownerID?.value ?? "",
      createdAt: r.fields.createdAt?.value ?? new Date().toISOString(),
    }));

    return NextResponse.json({ labels });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to fetch labels" },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// POST /api/labels — create a new label
// ---------------------------------------------------------------------------

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  if (!body.name) {
    return NextResponse.json(
      { error: "Name is required" },
      { status: 400 },
    );
  }

  try {
    const record = (await savePublicRecord("TMLabel", {
      name: body.name,
      colorHex: body.colorHex ?? "#000000",
    })) as {
      recordName: string;
      fields: Record<string, { value: unknown }>;
    };

    const label = {
      id: record.recordName,
      name: record.fields.name.value,
      colorHex: record.fields.colorHex.value,
      isPublic: record.fields.isPublic?.value === 1,
      sortOrder: record.fields.sortOrder?.value ?? 0,
      ownerID: record.fields.ownerID?.value ?? "",
      createdAt: record.fields.createdAt?.value ?? new Date().toISOString(),
    };

    return NextResponse.json({ label }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to create label" },
      { status: 500 },
    );
  }
}
