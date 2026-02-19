import Foundation
import CoreData

// MARK: - TMProject Convenience Extensions (T027)

extension TMProject {

    // MARK: - Enum Mapping

    var viewModeValue: ViewMode {
        get { ViewMode(rawValue: viewMode) ?? .list }
        set { viewMode = newValue.rawValue }
    }

    // MARK: - Sorted Collections

    var sortedTasks: [TMTask] {
        let set = tasks as? Set<TMTask> ?? []
        return set.sorted { $0.sortOrder < $1.sortOrder }
    }

    var sortedSections: [TMSection] {
        let set = sections as? Set<TMSection> ?? []
        return set.sorted { $0.sortOrder < $1.sortOrder }
    }

    var incompleteTasks: [TMTask] {
        let set = tasks as? Set<TMTask> ?? []
        return set.filter { !$0.isCompleted }
    }

    // MARK: - Factory

    @discardableResult
    static func create(
        in context: NSManagedObjectContext,
        name: String
    ) -> TMProject {
        let project = TMProject(context: context)
        project.id = UUID()
        project.name = name
        project.isArchived = false
        project.isInbox = false
        project.isShared = false
        project.viewModeValue = .list
        project.createdAt = Date()
        project.modifiedAt = Date()
        return project
    }

    @discardableResult
    static func createInbox(in context: NSManagedObjectContext) -> TMProject {
        let project = create(in: context, name: "Inbox")
        project.isInbox = true
        return project
    }
}
