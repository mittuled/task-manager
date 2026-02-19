// T254: Web Push notification relay
// Subscribes to CloudKit changes via server-to-server (S2S) notifications,
// determines which web users are affected by the change,
// and sends VAPID-signed Web Push notifications to their browsers.

import { sendPushNotification, initializeVAPID } from "./vapid";

/** Represents a parsed CloudKit change notification from the S2S webhook. */
export interface CloudKitChangeNotification {
  /** The CloudKit container ID. */
  containerId: string;
  /** The database scope (private or shared). */
  databaseScope: "PRIVATE" | "SHARED";
  /** The zone ID where the change occurred. */
  zoneId: string;
  /** The record type that changed (e.g., "CD_Task", "CD_Project"). */
  recordType: string;
  /** The operation type. */
  operationType: "CREATE" | "UPDATE" | "DELETE";
  /** The record name (unique identifier). */
  recordName: string;
}

/**
 * Handle an incoming CloudKit change notification.
 * Called by the webhook endpoint when CloudKit sends a S2S notification.
 *
 * Flow:
 * 1. Parse the CloudKit change notification payload
 * 2. Look up which web users have active push subscriptions for the affected zone
 * 3. Build a human-readable notification payload
 * 4. Send Web Push notifications to all affected subscriptions
 */
export async function handleCloudKitChange(
  change: CloudKitChangeNotification
): Promise<{ notified: number }> {
  // Stub — implement CloudKit subscription webhook handler
  // 1. Query subscription store for users watching this zone
  // 2. Build notification payload based on recordType and operationType
  // 3. Fan out push notifications
  console.log(
    `[push-relay] Received ${change.operationType} on ${change.recordType} in zone ${change.zoneId}`
  );
  return { notified: 0 };
}

/**
 * Start the push relay server.
 * Initializes VAPID credentials and sets up the webhook listener.
 */
export async function startRelay(config: {
  vapidPublicKey: string;
  vapidPrivateKey: string;
  vapidSubject: string;
  port: number;
}): Promise<void> {
  initializeVAPID(config.vapidPublicKey, config.vapidPrivateKey);
  // Stub — set up HTTP server to receive CloudKit S2S webhooks
  console.log(`[push-relay] Relay started on port ${config.port}`);
}
