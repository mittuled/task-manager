import Foundation
import CoreData

// MARK: - TMTaskHistory Convenience Extensions (T028)

extension TMTaskHistory {

    // MARK: - Factory

    @discardableResult
    static func record(
        task: TMTask,
        field: String,
        oldValue: String?,
        newValue: String?,
        changedByID: String,
        changedByName: String,
        in context: NSManagedObjectContext
    ) -> TMTaskHistory {
        let entry = TMTaskHistory(context: context)
        entry.id = UUID()
        entry.fieldChanged = field
        entry.oldValue = oldValue
        entry.newValue = newValue
        entry.changedByID = changedByID
        entry.changedByName = changedByName
        entry.createdAt = Date()
        entry.task = task
        return entry
    }
}
