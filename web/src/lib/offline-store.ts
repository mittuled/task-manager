// IndexedDB offline cache using idb (T038)

import { openDB, type IDBPDatabase } from "idb";
import type { Task, Project, Section, Label } from "@/types/models";

const DB_NAME = "task-manager-offline";
const DB_VERSION = 1;

// ---------------------------------------------------------------------------
// Schema
// ---------------------------------------------------------------------------

interface SyncQueueEntry {
  id?: number; // auto-incremented
  type: "create" | "update" | "delete";
  entity: "task" | "project" | "section" | "label";
  recordId: string;
  data: Record<string, unknown> | null;
  timestamp: number;
}

interface OfflineDB {
  tasks: { key: string; value: Task };
  projects: { key: string; value: Project };
  sections: { key: string; value: Section };
  labels: { key: string; value: Label };
  syncQueue: { key: number; value: SyncQueueEntry; autoIncrement: true };
}

// ---------------------------------------------------------------------------
// Database singleton
// ---------------------------------------------------------------------------

let dbPromise: Promise<IDBPDatabase<OfflineDB>> | null = null;

function getDB(): Promise<IDBPDatabase<OfflineDB>> {
  if (!dbPromise) {
    dbPromise = openDB<OfflineDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("tasks")) {
          db.createObjectStore("tasks", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("projects")) {
          db.createObjectStore("projects", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("sections")) {
          db.createObjectStore("sections", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("labels")) {
          db.createObjectStore("labels", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("syncQueue")) {
          db.createObjectStore("syncQueue", {
            keyPath: "id",
            autoIncrement: true,
          });
        }
      },
    });
  }
  return dbPromise;
}

// ---------------------------------------------------------------------------
// Generic CRUD helpers
// ---------------------------------------------------------------------------

function createEntityStore<T extends { id: string }>(
  storeName: "tasks" | "projects" | "sections" | "labels",
) {
  return {
    async get(id: string): Promise<T | undefined> {
      const db = await getDB();
      return db.get(storeName, id) as Promise<T | undefined>;
    },

    async getAll(): Promise<T[]> {
      const db = await getDB();
      return db.getAll(storeName) as Promise<T[]>;
    },

    async put(value: T): Promise<void> {
      const db = await getDB();
      await db.put(storeName, value as never);
    },

    async delete(id: string): Promise<void> {
      const db = await getDB();
      await db.delete(storeName, id);
    },
  };
}

// ---------------------------------------------------------------------------
// Offline store — entity stores
// ---------------------------------------------------------------------------

export const offlineStore = {
  tasks: createEntityStore<Task>("tasks"),
  projects: createEntityStore<Project>("projects"),
  sections: createEntityStore<Section>("sections"),
  labels: createEntityStore<Label>("labels"),
};

// ---------------------------------------------------------------------------
// Sync queue
// ---------------------------------------------------------------------------

export const syncQueue = {
  async enqueue(
    entry: Omit<SyncQueueEntry, "id" | "timestamp">,
  ): Promise<void> {
    const db = await getDB();
    await db.add("syncQueue", {
      ...entry,
      timestamp: Date.now(),
    } as SyncQueueEntry);
  },

  async dequeue(id: number): Promise<void> {
    const db = await getDB();
    await db.delete("syncQueue", id);
  },

  async getPending(): Promise<SyncQueueEntry[]> {
    const db = await getDB();
    return db.getAll("syncQueue");
  },

  async clear(): Promise<void> {
    const db = await getDB();
    await db.clear("syncQueue");
  },
};
