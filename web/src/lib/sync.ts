import { logger } from "./logger";

const log = logger.sync;

type AuthMethod = "cloudkit-js" | "cloudkit-s2s";

export function detectAuthMethod(session: { provider: string }): AuthMethod {
  if (session.provider === "apple") {
    return "cloudkit-js";
  }
  return "cloudkit-s2s";
}

interface RemoteRecord {
  recordName: string;
  fields: Record<string, { value: unknown }>;
  modified?: { timestamp: number };
}

interface SyncConflict {
  recordName: string;
  field: string;
  localValue: unknown;
  remoteValue: unknown;
}

export class SyncService {
  private authMethod: AuthMethod;
  private pollingInterval: ReturnType<typeof setInterval> | null = null;
  private conflicts: SyncConflict[] = [];

  constructor(options: { authMethod: AuthMethod }) {
    this.authMethod = options.authMethod;
    log.info("SyncService initialized", { authMethod: this.authMethod });
  }

  startPolling(intervalMs: number): void {
    log.info("Starting sync polling", { intervalMs });
    this.pollingInterval = setInterval(() => {
      this.poll();
    }, intervalMs);
  }

  stopPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
      log.info("Sync polling stopped");
    }
  }

  async poll(): Promise<void> {
    try {
      log.info("Polling for changes");
      // In production: fetch changes from CloudKit via appropriate method
      // For now, this is a no-op that doesn't throw
    } catch (error) {
      log.error("Sync poll failed", { error: String(error) });
      // Swallow errors — polling should never throw
    }
  }

  async mergeRemoteChanges(records: RemoteRecord[]): Promise<{ applied: number }> {
    log.info("Merging remote changes", { count: records.length });
    let applied = 0;

    for (const record of records) {
      try {
        // In production: merge into IndexedDB offline store
        applied++;
      } catch (error) {
        log.error("Failed to merge record", {
          recordName: record.recordName,
          error: String(error),
        });
      }
    }

    return { applied };
  }

  async getUnresolvedConflicts(): Promise<SyncConflict[]> {
    return this.conflicts;
  }
}
