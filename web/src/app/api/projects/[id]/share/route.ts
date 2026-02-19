// API route handlers for /api/projects/[id]/share (T183)

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { savePublicRecord, queryPublicRecords } from "@/lib/cloudkit-s2s";

// ---------------------------------------------------------------------------
// POST /api/projects/[id]/share — create invitation
// ---------------------------------------------------------------------------

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  if (!body.email) {
    return NextResponse.json(
      { error: "Email is required" },
      { status: 400 },
    );
  }

  try {
    const record = (await savePublicRecord("TMProjectShare", {
      projectID: params.id,
      inviteeEmail: body.email,
      role: body.role ?? "viewer",
      status: "pending",
      inviterID: (session as { user?: { id?: string } }).user?.id ?? "",
    })) as {
      recordName: string;
      fields: Record<string, { value: unknown }>;
    };

    const invitation = {
      id: record.recordName,
      projectID: record.fields.projectID.value,
      inviteeEmail: record.fields.inviteeEmail.value,
      role: record.fields.role.value,
      status: record.fields.status.value,
      inviterID: record.fields.inviterID.value,
    };

    return NextResponse.json({ invitation }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to create invitation" },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// GET /api/projects/[id]/share — list members
// ---------------------------------------------------------------------------

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const records = (await queryPublicRecords("TMProjectMembership", {
      projectID: params.id,
    })) as Array<{
      recordName: string;
      fields: Record<string, { value: unknown }>;
    }>;

    const members = records.map((r) => ({
      id: r.recordName,
      userID: r.fields.userID?.value ?? "",
      email: r.fields.email?.value ?? "",
      role: r.fields.role?.value ?? "viewer",
      projectID: r.fields.projectID?.value ?? "",
    }));

    return NextResponse.json({ members });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Failed to fetch members" },
      { status: 500 },
    );
  }
}
