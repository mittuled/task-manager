import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { queryPublicRecords } from "@/lib/cloudkit-s2s";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = req.nextUrl.searchParams.get("q");
  if (q === null || q === undefined) {
    return NextResponse.json(
      { error: "Missing query parameter 'q'" },
      { status: 400 }
    );
  }

  if (q === "") {
    return NextResponse.json({ results: [] }, { status: 200 });
  }

  const records = await queryPublicRecords("Search", { query: q });
  const recordList = Array.isArray(records)
    ? records
    : (records as any)?.records ?? [];

  const results = recordList.map((r: any) => ({
    type:
      r.recordType === "Task"
        ? "task"
        : r.recordType === "Project"
          ? "project"
          : r.recordType?.toLowerCase() ?? "unknown",
    id: r.recordName,
    title: r.fields?.title?.value ?? r.fields?.name?.value ?? "",
  }));

  return NextResponse.json({ results }, { status: 200 });
}
