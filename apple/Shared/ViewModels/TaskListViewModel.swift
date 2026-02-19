import Foundation
import CoreData
import Observation

// MARK: - TaskListViewModel (T076)

@Observable
final class TaskListViewModel: @unchecked Sendable {

    private let context: NSManagedObjectContext

    var tasks: [TMTask] = []
    var sortOption: SortOption = .dateAdded
    var sortDirection: SortDirection = .ascending

    private var projectFilter: TMProject?

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Fetch

    func fetchTasks() {
        let request = NSFetchRequest<TMTask>(entityName: "TMTask")

        if let project = projectFilter {
            request.predicate = NSPredicate(format: "project == %@", project)
        }

        request.sortDescriptors = sortDescriptors()

        do {
            tasks = try context.fetch(request)

            // For dueDate sorting, push nil-dueDate tasks to end when ascending
            if sortOption == .dueDate {
                tasks = sortedByDueDate(tasks)
            }
        } catch {
            tasks = []
        }
    }

    // MARK: - Filter

    func filterByProject(_ project: TMProject) {
        projectFilter = project
        fetchTasks()
    }

    // MARK: - Toggle Completion

    func toggleCompletion(for task: TMTask) {
        guard task.itemTypeValue != .note else { return }

        if task.isCompleted {
            task.markIncomplete()
        } else {
            task.markComplete()
        }
    }

    // MARK: - Delete

    func deleteTask(_ task: TMTask) {
        context.delete(task)
        tasks.removeAll { $0 === task }
    }

    // MARK: - Sort Helpers

    private func sortDescriptors() -> [NSSortDescriptor] {
        let ascending = sortDirection == .ascending

        switch sortOption {
        case .priority:
            return [NSSortDescriptor(key: "priority", ascending: ascending)]
        case .dueDate:
            // We'll handle nil-dueDate ordering in memory
            return [NSSortDescriptor(key: "dueDate", ascending: ascending)]
        case .name:
            return [NSSortDescriptor(key: "title", ascending: ascending)]
        case .dateAdded:
            return [NSSortDescriptor(key: "createdAt", ascending: ascending)]
        case .custom:
            return [NSSortDescriptor(key: "sortOrder", ascending: ascending)]
        }
    }

    private func sortedByDueDate(_ tasks: [TMTask]) -> [TMTask] {
        let ascending = sortDirection == .ascending
        let withDate = tasks.filter { $0.dueDate != nil }
            .sorted { a, b in
                ascending
                    ? a.dueDate! < b.dueDate!
                    : a.dueDate! > b.dueDate!
            }
        let withoutDate = tasks.filter { $0.dueDate == nil }
        return ascending ? withDate + withoutDate : withoutDate + withDate
    }
}
