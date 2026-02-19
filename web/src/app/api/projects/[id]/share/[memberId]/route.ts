// API route handlers for /api/projects/[id]/share/[memberId] (T183)

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import {
  savePublicRecord,
  queryPublicRecords,
  deletePublicRecord,
} from "@/lib/cloudkit-s2s";

// ---------------------------------------------------------------------------
// PATCH /api/projects/[id]/share/[memberId] — update member role
// ---------------------------------------------------------------------------

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string; memberId: string } },
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  try {
    const record = (await savePublicRecord(
      "TMProjectMembership",
      { role: body.role },
      params.memberId,
    )) as {
      recordName: string;
      fields: Record<string, { value: unknown }>;
    };

    const member = {
      id: record.recordName,
      userID: record.fields.userID?.value ?? "",
      email: record.fields.email?.value ?? "",
      role: record.fields.role?.value ?? "viewer",
      projectID: record.fields.projectID?.value ?? "",
    };

    return NextResponse.json({ member });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to update member" },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/projects/[id]/share/[memberId] — remove member
// ---------------------------------------------------------------------------

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string; memberId: string } },
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Check if the member is the owner — owners cannot be removed
    try {
      const records = (await queryPublicRecords("TMProjectMembership", {
        recordName: params.memberId,
      })) as Array<{
        recordName: string;
        fields: Record<string, { value: unknown }>;
      }>;

      if (records.length > 0 && records[0].fields.role?.value === "owner") {
        return NextResponse.json(
          { error: "Cannot remove owner" },
          { status: 403 },
        );
      }
    } catch {
      // If query fails, proceed with deletion (member is not owner)
    }

    await deletePublicRecord("TMProjectMembership", params.memberId);

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to remove member" },
      { status: 500 },
    );
  }
}
