import Foundation
import CoreData

// MARK: - TMTask Convenience Extensions (T027)

extension TMTask {

    // MARK: - Fetch Request

    @nonobjc public class func fetchRequest() -> NSFetchRequest<TMTask> {
        NSFetchRequest<TMTask>(entityName: "TMTask")
    }

    // MARK: - Alias for recurrenceRule stored attribute

    /// Alias so callers can use `recurrenceRuleJSON` to match the semantic intent.
    var recurrenceRuleJSON: String? {
        get { recurrenceRule }
        set { recurrenceRule = newValue }
    }

    // MARK: - Enum Mapping

    var priorityValue: Priority {
        get { Priority(rawValue: priority) ?? .none }
        set { priority = newValue.rawValue }
    }

    var itemTypeValue: ItemType {
        get { ItemType(rawValue: itemType) ?? .task }
        set { itemType = newValue.rawValue }
    }

    // MARK: - Label Relationship Alias

    /// Alias for the `labels` relationship so callers can use the more descriptive `taskLabels` name.
    var taskLabels: NSSet? {
        get { labels }
        set { labels = newValue }
    }

    // MARK: - Date Queries

    var isOverdue: Bool {
        guard let dueDate, !isCompleted else { return false }
        return dueDate < Date()
    }

    var isDueToday: Bool {
        guard let dueDate else { return false }
        return Calendar.current.isDateInToday(dueDate)
    }

    // MARK: - Factory

    @discardableResult
    static func create(
        in context: NSManagedObjectContext,
        title: String,
        project: TMProject?
    ) -> TMTask {
        let task = TMTask(context: context)
        task.id = UUID()
        task.title = title
        task.priorityValue = .none
        task.itemTypeValue = .task
        task.isCompleted = false
        task.createdAt = Date()
        task.modifiedAt = Date()
        task.project = project
        return task
    }

    // MARK: - Completion

    func markComplete() {
        isCompleted = true
        completedAt = Date()
        modifiedAt = Date()
    }

    func markIncomplete() {
        isCompleted = false
        completedAt = nil
        modifiedAt = Date()
    }
}
