// T256: Push subscription API route
// Receives browser push subscriptions from the client and stores them
// for later use by the push relay service.

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

/** Expected request body shape. */
interface SubscribeRequestBody {
  subscription: {
    endpoint: string;
    keys: {
      p256dh: string;
      auth: string;
    };
  };
}

/**
 * POST /api/push/subscribe
 *
 * Stores a Web Push subscription for the authenticated user.
 * The subscription is used by the push relay to send notifications
 * when CloudKit changes affect the user's data.
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: SubscribeRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const { subscription } = body;

  if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
    return NextResponse.json(
      { error: "Invalid subscription: missing endpoint or keys" },
      { status: 400 }
    );
  }

  // Stub — store the push subscription associated with the user
  // In production:
  // 1. Extract user ID from session
  // 2. Upsert subscription in the database (keyed by endpoint to avoid duplicates)
  // 3. Associate with user's CloudKit zone subscriptions

  return NextResponse.json({ success: true }, { status: 201 });
}

/**
 * DELETE /api/push/subscribe
 *
 * Removes a Web Push subscription for the authenticated user.
 * Called when the user disables notifications or the subscription expires.
 */
export async function DELETE(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { endpoint: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  if (!body?.endpoint) {
    return NextResponse.json(
      { error: "Missing endpoint" },
      { status: 400 }
    );
  }

  // Stub — remove the push subscription by endpoint
  return NextResponse.json({ success: true }, { status: 200 });
}
