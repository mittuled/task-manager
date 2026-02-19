// Structured console logging for web (FR-092)
// Categories: error, sync, conflict, auth, persistence, notifications

type LogCategory = "error" | "sync" | "conflict" | "auth" | "persistence" | "notifications" | "app";
type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  category: LogCategory;
  message: string;
  data?: Record<string, unknown>;
}

function log(level: LogLevel, category: LogCategory, message: string, data?: Record<string, unknown>) {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    category,
    message,
    ...(data && { data }),
  };

  switch (level) {
    case "error":
      console.error(`[${entry.category}]`, entry.message, data ?? "");
      break;
    case "warn":
      console.warn(`[${entry.category}]`, entry.message, data ?? "");
      break;
    case "info":
      console.info(`[${entry.category}]`, entry.message, data ?? "");
      break;
    case "debug":
      console.debug(`[${entry.category}]`, entry.message, data ?? "");
      break;
  }

  return entry;
}

function createCategoryLogger(category: LogCategory) {
  return {
    debug: (message: string, data?: Record<string, unknown>) => log("debug", category, message, data),
    info: (message: string, data?: Record<string, unknown>) => log("info", category, message, data),
    warn: (message: string, data?: Record<string, unknown>) => log("warn", category, message, data),
    error: (message: string, data?: Record<string, unknown>) => log("error", category, message, data),
  };
}

export const logger = {
  app: createCategoryLogger("app"),
  sync: createCategoryLogger("sync"),
  conflict: createCategoryLogger("conflict"),
  auth: createCategoryLogger("auth"),
  persistence: createCategoryLogger("persistence"),
  notifications: createCategoryLogger("notifications"),
  error: createCategoryLogger("error"),
};
