import Foundation
import CoreData

// MARK: - Search Result Types (T114)

enum SearchResultType: String, Sendable {
    case task
    case project
    case section
    case label
}

struct SearchResult: Sendable {
    let type: SearchResultType
    let id: UUID
    let title: String
}

// MARK: - Search Service (T114)

final class SearchService: @unchecked Sendable {

    private let context: NSManagedObjectContext

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    func search(query: String) -> [SearchResult] {
        guard !query.isEmpty else { return [] }

        var results: [SearchResult] = []

        // Search tasks
        let taskRequest = NSFetchRequest<TMTask>(entityName: "TMTask")
        taskRequest.predicate = NSPredicate(format: "title CONTAINS[cd] %@", query)
        if let tasks = try? context.fetch(taskRequest) {
            for task in tasks {
                guard let id = task.id, let title = task.title else { continue }
                results.append(SearchResult(type: .task, id: id, title: title))
            }
        }

        // Search projects
        let projectRequest = NSFetchRequest<TMProject>(entityName: "TMProject")
        projectRequest.predicate = NSPredicate(format: "name CONTAINS[cd] %@", query)
        if let projects = try? context.fetch(projectRequest) {
            for project in projects {
                guard let id = project.id, let name = project.name else { continue }
                results.append(SearchResult(type: .project, id: id, title: name))
            }
        }

        return results
    }
}
