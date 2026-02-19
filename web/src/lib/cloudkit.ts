// CloudKit JS wrapper (T031)

import { logger } from "./logger";

const log = logger.sync;

interface CloudKitConfig {
  containerIdentifier: string;
  environment: string;
}

interface CloudKitContainer {
  containerIdentifier: string;
  environment: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

/**
 * Initialise a CloudKit JS container.
 *
 * In production this calls the global CloudKit JS SDK that is loaded via a
 * script tag.  The function is kept thin so it can be stubbed in tests.
 */
export function initCloudKit(config: CloudKitConfig): CloudKitContainer {
  if (!config.containerIdentifier) {
    throw new Error("Container identifier is required");
  }

  log.info("Initialising CloudKit container", {
    container: config.containerIdentifier,
    environment: config.environment,
  });

  // CloudKit JS is expected to be loaded as a global script
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CK = (globalThis as any).CloudKit;
  if (!CK) {
    const message = "CloudKit JS SDK is not loaded. Include the script tag before calling initCloudKit.";
    log.error(message);
    throw new Error(message);
  }

  const container = CK.configure({
    containers: [
      {
        containerIdentifier: config.containerIdentifier,
        environment: config.environment,
        apiTokenAuth: {
          apiToken: process.env.NEXT_PUBLIC_CLOUDKIT_API_TOKEN,
          persist: true,
        },
      },
    ],
  }).getDefaultContainer();

  log.info("CloudKit container initialised");
  return container as CloudKitContainer;
}

/**
 * Query records from the default private database.
 */
export async function queryRecords(
  recordType: string,
  options: Record<string, unknown> = {},
): Promise<unknown[]> {
  log.info("Querying records", { recordType, options });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CK = (globalThis as any).CloudKit;
  if (!CK) {
    throw new Error("CloudKit JS SDK is not loaded.");
  }

  const container = CK.getDefaultContainer();
  const database = container.privateCloudDatabase;

  const query: Record<string, unknown> = { recordType, ...options };

  const response = await database.performQuery(query);

  if (response.hasErrors) {
    const errors = response.errors.map(
      (e: { ckErrorCode: string; reason: string }) => `${e.ckErrorCode}: ${e.reason}`,
    );
    log.error("Query failed", { recordType, errors });
    throw new Error(`CloudKit query failed: ${errors.join("; ")}`);
  }

  log.info("Query succeeded", { recordType, count: response.records.length });
  return response.records;
}

/**
 * Save (create or update) a record in the default private database.
 */
export async function saveRecord(record: Record<string, unknown>): Promise<unknown> {
  log.info("Saving record", { recordType: record.recordType });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CK = (globalThis as any).CloudKit;
  if (!CK) {
    throw new Error("CloudKit JS SDK is not loaded.");
  }

  const container = CK.getDefaultContainer();
  const database = container.privateCloudDatabase;

  const response = await database.saveRecords([record]);

  if (response.hasErrors) {
    const errors = response.errors.map(
      (e: { ckErrorCode: string; reason: string }) => `${e.ckErrorCode}: ${e.reason}`,
    );
    log.error("Save failed", { errors });
    throw new Error(`CloudKit save failed: ${errors.join("; ")}`);
  }

  log.info("Record saved");
  return response.records[0];
}

/**
 * Delete a record from the default private database.
 */
export async function deleteRecord(recordType: string, recordName: string): Promise<void> {
  log.info("Deleting record", { recordType, recordName });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CK = (globalThis as any).CloudKit;
  if (!CK) {
    throw new Error("CloudKit JS SDK is not loaded.");
  }

  const container = CK.getDefaultContainer();
  const database = container.privateCloudDatabase;

  const response = await database.deleteRecords([{ recordName, recordType }]);

  if (response.hasErrors) {
    const errors = response.errors.map(
      (e: { ckErrorCode: string; reason: string }) => `${e.ckErrorCode}: ${e.reason}`,
    );
    log.error("Delete failed", { recordType, recordName, errors });
    throw new Error(`CloudKit delete failed: ${errors.join("; ")}`);
  }

  log.info("Record deleted", { recordType, recordName });
}
