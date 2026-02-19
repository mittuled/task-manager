import Foundation
import CoreData
import Observation

// MARK: - BoardColumn (T157)

struct BoardColumn: Identifiable, Sendable {
    let id: UUID
    let section: TMSection
    var tasks: [TMTask]
}

// MARK: - BoardViewModel (T157)

@Observable
final class BoardViewModel: @unchecked Sendable {

    private let context: NSManagedObjectContext
    private let project: TMProject

    var columns: [BoardColumn] = []

    var viewMode: ViewMode {
        ViewMode(rawValue: project.viewMode) ?? .list
    }

    init(context: NSManagedObjectContext, project: TMProject) {
        self.context = context
        self.project = project
    }

    // MARK: - Fetch

    func fetchColumns() {
        let sectionRequest = NSFetchRequest<TMSection>(entityName: "TMSection")
        sectionRequest.predicate = NSPredicate(format: "project == %@", project)
        sectionRequest.sortDescriptors = [NSSortDescriptor(key: "sortOrder", ascending: true)]

        do {
            let sections = try context.fetch(sectionRequest)
            columns = sections.map { section in
                let taskRequest = NSFetchRequest<TMTask>(entityName: "TMTask")
                taskRequest.predicate = NSPredicate(format: "section == %@", section)
                taskRequest.sortDescriptors = [NSSortDescriptor(key: "sortOrder", ascending: true)]
                let tasks = (try? context.fetch(taskRequest)) ?? []
                return BoardColumn(id: section.id ?? UUID(), section: section, tasks: tasks)
            }
        } catch {
            columns = []
        }
    }

    // MARK: - Move Card

    func moveCard(_ task: TMTask, toColumn section: TMSection, atIndex index: Int) {
        task.section = section

        // Get current tasks in the target section (excluding the moved task), sorted by sortOrder
        let taskRequest = NSFetchRequest<TMTask>(entityName: "TMTask")
        taskRequest.predicate = NSPredicate(format: "section == %@ AND SELF != %@", section, task)
        taskRequest.sortDescriptors = [NSSortDescriptor(key: "sortOrder", ascending: true)]
        let existingTasks = (try? context.fetch(taskRequest)) ?? []

        // Build new ordered list with the moved task inserted at the desired index
        var reordered = existingTasks
        let clampedIndex = min(index, reordered.count)
        reordered.insert(task, at: clampedIndex)

        // Reassign sortOrder for all tasks in the column
        for (i, t) in reordered.enumerated() {
            t.sortOrder = Double(i)
        }

        try? context.save()
    }
}
