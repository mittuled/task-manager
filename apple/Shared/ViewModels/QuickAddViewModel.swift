import Foundation
import CoreData
import Observation

// MARK: - Quick Add View Model (T112)

@Observable
final class QuickAddViewModel: @unchecked Sendable {

    private let context: NSManagedObjectContext
    private let parser = QuickAddParser()

    var input: String = ""
    var parsed: ParsedQuickAdd { parser.parse(input) }
    var keepAdding: Bool = false

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    func createTask() throws {
        let result = parsed
        guard !result.title.isEmpty else { return }

        let inbox = findInboxProject()
        let project: TMProject?
        if let projName = result.projectName {
            project = findProject(named: projName) ?? inbox
        } else {
            project = inbox
        }

        let task = TMTask.create(in: context, title: result.title, project: project)
        if let p = result.priority { task.priorityValue = p }
        if let d = result.dueDate { task.dueDate = d }
        try context.save()

        if !keepAdding { input = "" }
    }

    func pasteFromClipboard() { /* stub */ }

    // MARK: - Private Helpers

    private func findInboxProject() -> TMProject? {
        let req = NSFetchRequest<TMProject>(entityName: "TMProject")
        req.predicate = NSPredicate(format: "isInbox == YES")
        req.fetchLimit = 1
        return try? context.fetch(req).first
    }

    private func findProject(named name: String) -> TMProject? {
        let req = NSFetchRequest<TMProject>(entityName: "TMProject")
        req.predicate = NSPredicate(format: "name ==[cd] %@", name)
        req.fetchLimit = 1
        return try? context.fetch(req).first
    }
}
