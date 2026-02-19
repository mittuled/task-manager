import Foundation
import CoreData
import Observation

// MARK: - SubtaskViewModel (T165)

@Observable
final class SubtaskViewModel: @unchecked Sendable {

    private let context: NSManagedObjectContext
    private let parentTask: TMTask

    var subtasks: [TMTask] = []

    init(context: NSManagedObjectContext, parentTask: TMTask) {
        self.context = context
        self.parentTask = parentTask
    }

    // MARK: - Fetch

    func fetchSubtasks() {
        let request = NSFetchRequest<TMTask>(entityName: "TMTask")
        request.predicate = NSPredicate(format: "parentTask == %@", parentTask)
        request.sortDescriptors = [NSSortDescriptor(key: "createdAt", ascending: true)]

        do {
            subtasks = try context.fetch(request)
        } catch {
            subtasks = []
        }
    }

    // MARK: - Add

    @discardableResult
    func addSubtask(title: String) -> TMTask {
        let task = TMTask.create(in: context, title: title, project: parentTask.project)
        task.parentTask = parentTask
        try? context.save()
        return task
    }

    // MARK: - Remove

    func removeSubtask(_ task: TMTask) {
        context.delete(task)
        try? context.save()
    }

    // MARK: - Toggle Complete

    func toggleComplete(_ task: TMTask) {
        if task.isCompleted {
            task.markIncomplete()
        } else {
            task.markComplete()
        }
        try? context.save()
    }

    // MARK: - Progress

    var progress: (completed: Int, total: Int) {
        let completed = subtasks.filter(\.isCompleted).count
        return (completed: completed, total: subtasks.count)
    }

    // MARK: - Nesting Guard

    func canAddSubtask(to task: TMTask) -> Bool {
        task.parentTask == nil
    }
}
