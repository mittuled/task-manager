import Foundation
import CoreData

// MARK: - TaskMoveService (T100)

final class TaskMoveService: @unchecked Sendable {

    private let context: NSManagedObjectContext

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Move

    func moveTask(_ task: TMTask, toProject targetProject: TMProject, section: TMSection?) throws {
        let sourceProjectName = task.project?.name ?? ""

        // Calculate new sortOrder: highest in target project + 1
        let request = NSFetchRequest<TMTask>(entityName: "TMTask")
        request.predicate = NSPredicate(format: "project == %@", targetProject)
        request.sortDescriptors = [NSSortDescriptor(key: "sortOrder", ascending: false)]
        request.fetchLimit = 1

        let existingTasks = try context.fetch(request)
        let maxSortOrder = existingTasks.first?.sortOrder ?? -1
        task.sortOrder = maxSortOrder + 1

        // Update references
        task.project = targetProject
        task.section = section

        // Log activity
        TMActivity.log(
            in: context,
            project: targetProject,
            actionType: "task_moved",
            actorID: "local",
            actorName: "Local User",
            targetType: "task",
            targetID: task.id?.uuidString ?? "",
            targetTitle: task.title ?? "",
            details: "Moved from \(sourceProjectName) to \(targetProject.name ?? "")"
        )

        try context.save()
    }
}
