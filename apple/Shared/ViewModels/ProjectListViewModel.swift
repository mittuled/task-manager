import Foundation
import CoreData
import Observation

// MARK: - ProjectListViewModel (T095)

@Observable
final class ProjectListViewModel: @unchecked Sendable {

    private let context: NSManagedObjectContext

    var projects: [TMProject] = []

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Create

    @discardableResult
    func createProject(name: String, colorHex: String, icon: String) -> TMProject {
        let project = TMProject.create(in: context, name: name)
        project.colorHex = colorHex
        project.icon = icon
        try? context.save()
        return project
    }

    // MARK: - Fetch

    func fetchProjects() {
        let request = NSFetchRequest<TMProject>(entityName: "TMProject")
        request.predicate = NSPredicate(format: "isArchived == NO AND isInbox == NO")
        request.sortDescriptors = [NSSortDescriptor(key: "sortOrder", ascending: true)]

        do {
            projects = try context.fetch(request)
        } catch {
            projects = []
        }
    }

    func fetchAllProjects() {
        let request = NSFetchRequest<TMProject>(entityName: "TMProject")
        request.sortDescriptors = [NSSortDescriptor(key: "sortOrder", ascending: true)]

        do {
            projects = try context.fetch(request)
        } catch {
            projects = []
        }
    }

    // MARK: - Update

    func updateProject(_ project: TMProject) {
        try? context.save()
    }

    // MARK: - Delete

    func deleteProject(_ project: TMProject) {
        context.delete(project)
        try? context.save()
    }

    // MARK: - Archive

    func archiveProject(_ project: TMProject) {
        project.isArchived = true
        try? context.save()
    }

    func unarchiveProject(_ project: TMProject) {
        project.isArchived = false
        try? context.save()
    }

    // MARK: - Progress

    func progress(for project: TMProject) -> Double {
        let allTasks = project.sortedTasks
        guard !allTasks.isEmpty else { return 0 }
        let completedCount = allTasks.filter { $0.isCompleted }.count
        return Double(completedCount) / Double(allTasks.count)
    }

    // MARK: - Reorder

    func reorderProject(_ project: TMProject, to index: Int) {
        fetchProjects()
        var ordered = projects.filter { $0.id != project.id }
        let targetIndex = min(index, ordered.count)
        ordered.insert(project, at: targetIndex)
        for (i, p) in ordered.enumerated() {
            p.sortOrder = Double(i)
        }
        try? context.save()
    }
}
