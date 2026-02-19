import Foundation
import CoreData
import Observation

// MARK: - MultiSelectViewModel (T226)

@Observable
final class MultiSelectViewModel: @unchecked Sendable {

    private let context: NSManagedObjectContext

    var selectedTaskIDs: Set<UUID> = []

    var selectionCount: Int {
        selectedTaskIDs.count
    }

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Selection

    func toggleSelection(_ taskID: UUID) {
        if selectedTaskIDs.contains(taskID) {
            selectedTaskIDs.remove(taskID)
        } else {
            selectedTaskIDs.insert(taskID)
        }
    }

    func clearSelection() {
        selectedTaskIDs.removeAll()
    }

    // MARK: - Bulk Operations

    func bulkComplete(tasks: [TMTask]) {
        context.performAndWait {
            for task in tasks {
                task.markComplete()
            }
            try? context.save()
        }
    }

    func bulkDelete(tasks: [TMTask]) {
        context.performAndWait {
            for task in tasks {
                context.delete(task)
            }
        }
    }

    func bulkMove(tasks: [TMTask], to project: TMProject) {
        context.performAndWait {
            for task in tasks {
                task.project = project
                task.modifiedAt = Date()
            }
            try? context.save()
        }
    }
}
