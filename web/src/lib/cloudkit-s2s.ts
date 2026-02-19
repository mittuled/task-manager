// CloudKit server-to-server signing (T032)

import { createSign } from "node:crypto";
import { logger } from "./logger";

const log = logger.sync;

const CLOUDKIT_KEY_ID = process.env.CLOUDKIT_KEY_ID!;
const CLOUDKIT_PRIVATE_KEY = process.env.CLOUDKIT_PRIVATE_KEY!;
const CLOUDKIT_CONTAINER = process.env.CLOUDKIT_CONTAINER!;
const CLOUDKIT_BASE_URL = "https://api.apple-cloudkit.com";

/**
 * Produce an ECDSA-SHA256 signature for a CloudKit server-to-server request.
 *
 * The signed payload is: `<ISO8601Date>:<Base64Body>:<URLPath>`
 */
export function signRequest(params: {
  path: string;
  body: string;
  date: Date;
}): string {
  const { path, body, date } = params;

  const iso8601 = date.toISOString().replace(/\.\d{3}Z$/, "Z");
  const bodyHash = Buffer.from(
    // We need a raw SHA-256 hash of the body, base64-encoded
    createHashSHA256(body),
  ).toString("base64");

  const message = `${iso8601}:${bodyHash}:${path}`;

  const signer = createSign("SHA256");
  signer.update(message);
  signer.end();

  const signature = signer.sign(CLOUDKIT_PRIVATE_KEY, "base64");

  log.info("Request signed", { path });
  return signature;
}

/**
 * Build a fetch-ready request with all required CloudKit S2S headers.
 */
export function buildRequest(
  path: string,
  body: object,
): { url: string; init: RequestInit } {
  const date = new Date();
  const iso8601 = date.toISOString().replace(/\.\d{3}Z$/, "Z");
  const bodyString = JSON.stringify(body);

  const signature = signRequest({ path, body: bodyString, date });

  const url = `${CLOUDKIT_BASE_URL}${path}`;

  return {
    url,
    init: {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Apple-CloudKit-Request-KeyID": CLOUDKIT_KEY_ID,
        "X-Apple-CloudKit-Request-ISO8601Date": iso8601,
        "X-Apple-CloudKit-Request-SignatureV1": signature,
      },
      body: bodyString,
    },
  };
}

/**
 * Query records from the public CloudKit database using S2S auth.
 */
export async function queryPublicRecords(
  recordType: string,
  filter: Record<string, unknown>,
  options?: { keyId?: string },
): Promise<unknown[]> {
  const keyId = options?.keyId ?? CLOUDKIT_KEY_ID;
  const environment = process.env.NODE_ENV === "production" ? "production" : "development";

  const path =
    `/database/1/${CLOUDKIT_CONTAINER}/${environment}/public/records/query`;

  const body = {
    query: {
      recordType,
      filterBy: Object.entries(filter).map(([fieldName, fieldValue]) => ({
        comparator: "EQUALS",
        fieldName,
        fieldValue: { value: fieldValue },
      })),
    },
  };

  log.info("Querying public records (S2S)", { recordType, keyId });

  const { url, init } = buildRequest(path, body);

  // Override key ID if a custom one was provided
  if (options?.keyId) {
    (init.headers as Record<string, string>)["X-Apple-CloudKit-Request-KeyID"] =
      options.keyId;
  }

  const response = await fetch(url, init);

  if (!response.ok) {
    const text = await response.text();
    log.error("S2S query failed", { status: response.status, body: text });
    throw new Error(
      `CloudKit S2S query failed (${response.status}): ${text}`,
    );
  }

  const data = await response.json();

  if (data.records === undefined) {
    log.error("Unexpected response shape", { data });
    throw new Error("CloudKit S2S query returned unexpected response");
  }

  log.info("S2S query succeeded", {
    recordType,
    count: data.records.length,
  });

  return data.records;
}

/**
 * Save (create or update) a record in the public CloudKit database.
 */
export async function savePublicRecord(
  recordType: string,
  fields: Record<string, unknown>,
  recordName?: string,
): Promise<unknown> {
  const environment = process.env.NODE_ENV === "production" ? "production" : "development";
  const path = `/database/1/${CLOUDKIT_CONTAINER}/${environment}/public/records/modify`;

  const ckFields: Record<string, { value: unknown }> = {};
  for (const [key, value] of Object.entries(fields)) {
    ckFields[key] = { value };
  }

  const record: Record<string, unknown> = { recordType, fields: ckFields };
  if (recordName) record.recordName = recordName;

  const body = {
    operations: [
      {
        operationType: recordName ? "update" : "create",
        record,
      },
    ],
  };

  const { url, init } = buildRequest(path, body);
  const response = await fetch(url, init);

  if (!response.ok) {
    const text = await response.text();
    log.error("S2S save failed", { status: response.status, body: text });
    throw new Error(`CloudKit S2S save failed (${response.status}): ${text}`);
  }

  const data = await response.json();
  const saved = data.records?.[0];
  if (!saved) throw new Error("CloudKit S2S save returned unexpected response");

  log.info("S2S save succeeded", { recordType, recordName: saved.recordName });
  return saved;
}

/**
 * Delete a record from the public CloudKit database.
 */
export async function deletePublicRecord(
  recordType: string,
  recordName: string,
): Promise<void> {
  const environment = process.env.NODE_ENV === "production" ? "production" : "development";
  const path = `/database/1/${CLOUDKIT_CONTAINER}/${environment}/public/records/modify`;

  const body = {
    operations: [
      {
        operationType: "delete",
        record: { recordName, recordType },
      },
    ],
  };

  const { url, init } = buildRequest(path, body);
  const response = await fetch(url, init);

  if (!response.ok) {
    const text = await response.text();
    log.error("S2S delete failed", { status: response.status, body: text });
    throw new Error(`CloudKit S2S delete failed (${response.status}): ${text}`);
  }

  log.info("S2S delete succeeded", { recordType, recordName });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function createHashSHA256(input: string): Uint8Array {
  // Use Node.js crypto for SHA-256
  const { createHash } = require("node:crypto") as typeof import("node:crypto");
  const hash = createHash("sha256");
  hash.update(input);
  return hash.digest();
}
