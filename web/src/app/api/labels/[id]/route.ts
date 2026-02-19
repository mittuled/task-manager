// API route handlers for /api/labels/[id] (T146)

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { savePublicRecord, deletePublicRecord } from "@/lib/cloudkit-s2s";

// ---------------------------------------------------------------------------
// PATCH /api/labels/[id] — update a label
// ---------------------------------------------------------------------------

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;
  const body = await req.json();

  try {
    const record = (await savePublicRecord("TMLabel", body, id)) as {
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

    return NextResponse.json({ label }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to update label" },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/labels/[id] — delete a label
// ---------------------------------------------------------------------------

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;

  try {
    await deletePublicRecord("TMLabel", id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to delete label" },
      { status: 500 },
    );
  }
}
