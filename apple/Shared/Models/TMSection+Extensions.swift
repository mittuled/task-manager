import Foundation
import CoreData

// MARK: - TMSection Convenience Extensions (T027)

extension TMSection {

    // MARK: - Sorted Collections

    var sortedTasks: [TMTask] {
        let set = tasks as? Set<TMTask> ?? []
        return set.sorted { $0.sortOrder < $1.sortOrder }
    }

    // MARK: - Factory

    @discardableResult
    static func create(
        in context: NSManagedObjectContext,
        name: String,
        project: TMProject
    ) -> TMSection {
        let section = TMSection(context: context)
        section.id = UUID()
        section.name = name
        section.createdAt = Date()
        section.project = project
        return section
    }
}
