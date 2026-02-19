import Foundation
import CoreData
import Observation

// MARK: - FilterViewModel (T145)

@Observable
final class FilterViewModel: @unchecked Sendable {

    private let context: NSManagedObjectContext

    var allTasks: [TMTask] = []

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Fetch

    func fetchAllTasks() {
        let request = NSFetchRequest<TMTask>(entityName: "TMTask")
        request.sortDescriptors = [NSSortDescriptor(key: "createdAt", ascending: true)]

        do {
            allTasks = try context.fetch(request)
        } catch {
            allTasks = []
        }
    }

    // MARK: - Filter by Priority

    func filterByPriority(_ priority: Priority) -> [TMTask] {
        allTasks.filter { $0.priorityValue == priority }
    }

    // MARK: - Filter by Label

    func filterByLabel(_ label: TMLabel) -> [TMTask] {
        allTasks.filter { task in
            let taskLabels = task.labels as? Set<TMTaskLabel> ?? []
            return taskLabels.contains(where: { $0.label == label })
        }
    }

    // MARK: - Filter by Priority AND Label

    func filterByPriorityAndLabel(priority: Priority, label: TMLabel) -> [TMTask] {
        allTasks.filter { task in
            guard task.priorityValue == priority else { return false }
            let taskLabels = task.labels as? Set<TMTaskLabel> ?? []
            return taskLabels.contains(where: { $0.label == label })
        }
    }

    // MARK: - Filter Overdue

    func filterOverdue() -> [TMTask] {
        allTasks.filter { $0.isOverdue }
    }
}
