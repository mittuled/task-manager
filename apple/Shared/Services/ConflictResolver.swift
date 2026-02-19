import CoreData
import OSLog

// T055: Conflict resolution service for CloudKit sync

public struct ConflictResolution {
    public let resolvedValue: Any?
    public let strategy: String

    public init(resolvedValue: Any?, strategy: String) {
        self.resolvedValue = resolvedValue
        self.strategy = strategy
    }
}

public final class ConflictResolver {
    public let context: NSManagedObjectContext

    public init(context: NSManagedObjectContext) {
        self.context = context
    }

    public func resolveConflict(
        field: String,
        localValue: Any?,
        remoteValue: Any?,
        localModifiedAt: Date,
        remoteModifiedAt: Date
    ) -> ConflictResolution {
        Logger.conflict.info("Resolving conflict for field: \(field)")

        // Last-write-wins strategy
        let resolved: Any?

        if remoteModifiedAt >= localModifiedAt {
            resolved = remoteValue
        } else {
            resolved = localValue
        }

        Logger.conflict.info("Resolved \(field) using last-write-wins")
        return ConflictResolution(resolvedValue: resolved, strategy: "last-write-wins")
    }

    public func logConflictResolution(
        task: TMTask,
        field: String,
        localValue: Any?,
        remoteValue: Any?,
        resolvedValue: Any?
    ) {
        Logger.conflict.info("Logging conflict resolution for task \(task.id?.uuidString ?? "unknown")")

        let history = TMTaskHistory(context: context)
        history.id = UUID()
        history.fieldChanged = field
        history.oldValue = "\(localValue ?? "nil")"
        history.newValue = "\(resolvedValue ?? "nil")"
        history.changedByID = "system-conflict-resolver"
        history.changedByName = "Conflict Resolution"
        history.createdAt = Date()
        history.task = task

        Logger.conflict.info("Conflict resolution logged for \(field)")
    }
}
