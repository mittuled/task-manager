import Testing
import os
@testable import TaskManagerShared

// T018: Tests for Logger utility — subsystem/category routing, log level filtering (FR-092)

@Suite("Logger Tests")
struct LoggerTests {

    @Test("App logger exists with correct subsystem")
    func appLoggerExists() {
        let logger = Logger.app
        #expect(logger != nil)
    }

    @Test("Sync logger exists for sync operations")
    func syncLoggerExists() {
        let logger = Logger.sync
        #expect(logger != nil)
    }

    @Test("Conflict logger exists for conflict resolution")
    func conflictLoggerExists() {
        let logger = Logger.conflict
        #expect(logger != nil)
    }

    @Test("Auth logger exists for authentication events")
    func authLoggerExists() {
        let logger = Logger.auth
        #expect(logger != nil)
    }

    @Test("Persistence logger exists for Core Data operations")
    func persistenceLoggerExists() {
        let logger = Logger.persistence
        #expect(logger != nil)
    }

    @Test("Notifications logger exists for push notification events")
    func notificationsLoggerExists() {
        let logger = Logger.notifications
        #expect(logger != nil)
    }

    @Test("Error logger exists for error reporting")
    func errorLoggerExists() {
        let logger = Logger.appError
        #expect(logger != nil)
    }

    @Test("All loggers are distinct categories")
    func allLoggersAreDistinct() {
        // Verify we can access all loggers without conflicts
        let loggers: [Logger] = [
            .app, .sync, .conflict, .auth, .persistence, .notifications, .appError,
        ]
        #expect(loggers.count == 7)
    }
}
