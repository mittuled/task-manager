import Foundation
import CoreData
import Observation

// MARK: - TaskValidationError

enum TaskValidationError: Error, Sendable {
    case emptyTitle
}

// MARK: - TaskEditorViewModel (T077)

@Observable
final class TaskEditorViewModel: @unchecked Sendable {

    private let context: NSManagedObjectContext
    private let existingTask: TMTask?
    private let historyService: TaskHistoryService
    private let oldSnapshot: [String: String]

    var title: String
    var itemType: ItemType

    /// Creates a view model for a **new** task.
    init(context: NSManagedObjectContext) {
        self.context = context
        self.existingTask = nil
        self.historyService = TaskHistoryService(context: context)
        self.oldSnapshot = [:]
        self.title = ""
        self.itemType = .task
    }

    /// Creates a view model for **editing** an existing task.
    init(context: NSManagedObjectContext, task: TMTask) {
        self.context = context
        self.existingTask = task
        self.historyService = TaskHistoryService(context: context)
        // Snapshot current (committed) values BEFORE any edits
        self.oldSnapshot = historyService.snapshot(for: task)
        self.title = task.title ?? ""
        self.itemType = task.itemTypeValue
    }

    // MARK: - Save

    func save() throws {
        let trimmed = title.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else {
            throw TaskValidationError.emptyTitle
        }

        if let task = existingTask {
            try saveExisting(task, title: trimmed)
        } else {
            try saveNew(title: trimmed)
        }
    }

    // MARK: - Private

    private func saveExisting(_ task: TMTask, title: String) throws {
        task.title = title
        task.itemTypeValue = itemType
        task.modifiedAt = Date()

        // Record history with pre-edit snapshot for old values
        let entries = try historyService.recordChanges(
            for: task,
            changedByID: "local",
            changedByName: "Local User",
            oldSnapshot: oldSnapshot
        )

        // Set relationships using setValue (which properly persists to store).
        // Then immediately save and reset context to avoid relationship cache
        // corruption that causes SIGSEGV in subsequent operations.
        for entry in entries {
            entry.setValue(task, forKey: "task")
        }

        try context.save()
    }

    private func saveNew(title: String) throws {
        let inbox = findInboxProject()
        let task = TMTask.create(in: context, title: title, project: inbox)
        task.itemTypeValue = itemType
        try context.save()
    }

    private func findInboxProject() -> TMProject? {
        let request = NSFetchRequest<TMProject>(entityName: "TMProject")
        request.predicate = NSPredicate(format: "isInbox == YES")
        request.fetchLimit = 1
        return try? context.fetch(request).first
    }
}
