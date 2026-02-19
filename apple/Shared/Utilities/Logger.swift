import OSLog

// Structured logging using os_log (FR-092)
// Usage: Logger.sync.info("Sync completed"), Logger.error.error("Failed to save")

extension Logger {
    private static let subsystem = Bundle.main.bundleIdentifier ?? "com.taskmanager"

    /// General application events
    static let app = Logger(subsystem: subsystem, category: "app")

    /// CloudKit sync operations
    static let sync = Logger(subsystem: subsystem, category: "sync")

    /// Conflict resolution events
    static let conflict = Logger(subsystem: subsystem, category: "conflict")

    /// Authentication and user session events
    static let auth = Logger(subsystem: subsystem, category: "auth")

    /// Core Data persistence operations
    static let persistence = Logger(subsystem: subsystem, category: "persistence")

    /// Notification delivery events
    static let notifications = Logger(subsystem: subsystem, category: "notifications")

    /// Error-level events across all categories
    static let appError = Logger(subsystem: subsystem, category: "error")
}
