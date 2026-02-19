import Foundation
import CoreData

// T179: Task assignment view model — assign/unassign members to tasks

@Observable
final class TaskAssignmentViewModel {

    private let context: NSManagedObjectContext

    var assignedTasks: [TMTask] = []

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    /// Assigns a task to a user by setting creatorID.
    func assignTask(_ task: TMTask, to userID: String) {
        task.creatorID = userID
        task.modifiedAt = Date()
    }

    /// Unassigns a task.
    func unassignTask(_ task: TMTask) {
        task.creatorID = nil
        task.modifiedAt = Date()
    }

    /// Fetches tasks assigned to a specific user across all shared projects.
    func fetchAssignedTasks(for userID: String) {
        let request = NSFetchRequest<TMTask>(entityName: "TMTask")
        request.predicate = NSPredicate(format: "creatorID == %@ AND isCompleted == NO", userID)
        request.sortDescriptors = [NSSortDescriptor(key: "dueDate", ascending: true)]
        assignedTasks = (try? context.fetch(request)) ?? []
    }
}
