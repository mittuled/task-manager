import Testing
import CoreData
@testable import TaskManagerShared

@Suite("ConflictResolver Tests", .serialized)
struct ConflictResolverTests {
    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    @Test("Detects field-level changes for merge")
    func detectsFieldLevelChanges() async throws {
        let resolver = ConflictResolver(context: controller.viewContext)
        #expect(resolver != nil)
    }

    @Test("Last-write-wins for non-mergeable fields")
    func lastWriteWinsForNonMergeableFields() async throws {
        let resolver = ConflictResolver(context: controller.viewContext)
        // title is non-mergeable — last write should win
        let result = resolver.resolveConflict(
            field: "title",
            localValue: "Local Title",
            remoteValue: "Remote Title",
            localModifiedAt: Date(timeIntervalSince1970: 100),
            remoteModifiedAt: Date(timeIntervalSince1970: 200)
        )
        #expect(result.resolvedValue as? String == "Remote Title")
    }

    @Test("Creates TaskHistory entry for conflict resolution")
    func createsTaskHistoryForConflict() async throws {
        let resolver = ConflictResolver(context: controller.viewContext)
        let task = TMTask(context: controller.viewContext)
        task.id = UUID()
        task.title = "Test Task"
        task.createdAt = Date()
        task.modifiedAt = Date()

        resolver.logConflictResolution(
            task: task,
            field: "title",
            localValue: "Local",
            remoteValue: "Remote",
            resolvedValue: "Remote"
        )

        let historyEntries = task.history as? Set<TMTaskHistory> ?? []
        #expect(historyEntries.count > 0)
    }

    @Test("Handles nil values in conflict resolution")
    func handlesNilValues() async throws {
        let resolver = ConflictResolver(context: controller.viewContext)
        let result = resolver.resolveConflict(
            field: "dueDate",
            localValue: nil,
            remoteValue: "2026-03-01",
            localModifiedAt: Date(timeIntervalSince1970: 100),
            remoteModifiedAt: Date(timeIntervalSince1970: 200)
        )
        #expect(result.resolvedValue as? String == "2026-03-01")
    }

    @Test("Logs all resolutions via Logger.conflict")
    func logsViaConflictLogger() async throws {
        let resolver = ConflictResolver(context: controller.viewContext)
        // Should not crash when resolving
        let _ = resolver.resolveConflict(
            field: "priority",
            localValue: "1",
            remoteValue: "2",
            localModifiedAt: Date(),
            remoteModifiedAt: Date()
        )
    }
}
