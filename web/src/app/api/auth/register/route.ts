import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import jwt from "jsonwebtoken";
import { buildRequest, queryPublicRecords } from "@/lib/cloudkit-s2s";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key";
const CLOUDKIT_CONTAINER = process.env.CLOUDKIT_CONTAINER || "iCloud.task-manager";
const CLOUDKIT_BASE_URL = "https://api.apple-cloudkit.com";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, name } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 },
      );
    }

    if (!password) {
      return NextResponse.json(
        { error: "Password is required" },
        { status: 400 },
      );
    }

    // Check for duplicate email
    const existingUsers = await queryPublicRecords("User", { email });
    if (existingUsers.length > 0) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 409 },
      );
    }

    // Hash the password
    const passwordHash = await hash(password, 10);

    // Save user record to CloudKit
    const environment =
      process.env.NODE_ENV === "production" ? "production" : "development";
    const path = `/database/1/${CLOUDKIT_CONTAINER}/${environment}/public/records/modify`;

    const saveBody = {
      operations: [
        {
          operationType: "create",
          record: {
            recordType: "User",
            fields: {
              email: { value: email },
              name: { value: name || "" },
              passwordHash: { value: passwordHash },
            },
          },
        },
      ],
    };

    const bodyString = JSON.stringify(saveBody);

    // Use buildRequest if available, otherwise construct manually
    let url: string;
    let init: RequestInit;

    const built = buildRequest(path, saveBody);
    if (built && built.url) {
      url = built.url;
      init = built.init;
    } else {
      url = `${CLOUDKIT_BASE_URL}${path}`;
      init = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: bodyString,
      };
    }

    const response = await fetch(url, init);

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to create user" },
        { status: 500 },
      );
    }

    const data = await response.json();
    const record = data.records[0];

    // Generate JWT token
    const token = jwt.sign(
      { sub: record.recordName, email },
      JWT_SECRET,
      { expiresIn: "30d" },
    );

    return NextResponse.json(
      {
        token,
        user: {
          id: record.recordName,
          email: record.fields.email.value,
          name: record.fields.name.value,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
