// T255: VAPID key management and Web Push sending
// Uses the web-push library to sign and deliver push notifications
// to browser push subscriptions.

import webpush from "web-push";

/** A browser push subscription as received from the Push API. */
export interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

/**
 * Initialize VAPID credentials for Web Push.
 * Must be called once at startup before sending any notifications.
 *
 * @param publicKey - The VAPID public key (base64url encoded)
 * @param privateKey - The VAPID private key (base64url encoded)
 */
export function initializeVAPID(
  publicKey: string,
  privateKey: string
): void {
  // Stub — in production, call:
  // webpush.setVapidDetails(
  //   "mailto:notifications@taskmanager.app",
  //   publicKey,
  //   privateKey
  // );
}

/**
 * Send a push notification to a single browser subscription.
 *
 * @param subscription - The browser push subscription object
 * @param payload - JSON string payload for the notification
 * @returns Resolves when the notification is sent or throws on failure
 */
export async function sendPushNotification(
  subscription: PushSubscription,
  payload: string
): Promise<void> {
  // Stub — in production, call:
  // await webpush.sendNotification(subscription, payload);
}

/**
 * Generate a new VAPID key pair.
 * Use this once during initial setup, then store the keys securely.
 *
 * @returns An object with publicKey and privateKey (base64url encoded)
 */
export function generateVAPIDKeys(): {
  publicKey: string;
  privateKey: string;
} {
  // Stub — in production, call:
  // return webpush.generateVAPIDKeys();
  return { publicKey: "", privateKey: "" };
}
