import Foundation
import CoreData

// MARK: - BackupService (T221)

final class BackupService: @unchecked Sendable {

    private let context: NSManagedObjectContext

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Export

    /// Serializes all TMTask, TMProject, and TMSection entities to JSON.
    func exportData() throws -> Data {
        var backup: [String: Any] = [:]

        // Export projects
        let projectRequest = NSFetchRequest<TMProject>(entityName: "TMProject")
        let projects = try context.fetch(projectRequest)
        backup["projects"] = projects.map { projectDict($0) }

        // Export sections
        let sectionRequest = NSFetchRequest<TMSection>(entityName: "TMSection")
        let sections = try context.fetch(sectionRequest)
        backup["sections"] = sections.map { sectionDict($0) }

        // Export tasks
        let taskRequest = NSFetchRequest<TMTask>(entityName: "TMTask")
        let tasks = try context.fetch(taskRequest)
        backup["tasks"] = tasks.map { taskDict($0) }

        return try JSONSerialization.data(withJSONObject: backup, options: [.prettyPrinted, .sortedKeys])
    }

    // MARK: - Import

    /// Imports JSON data and creates entities. Returns count of imported entities.
    /// Skips entities whose IDs already exist in the store.
    @discardableResult
    func importData(_ data: Data) throws -> Int {
        guard let json = try JSONSerialization.jsonObject(with: data) as? [String: Any] else {
            throw BackupError.invalidFormat
        }

        var importedCount = 0

        // Import projects first (tasks depend on them)
        if let projectDicts = json["projects"] as? [[String: Any]] {
            for dict in projectDicts {
                if try importProject(dict) {
                    importedCount += 1
                }
            }
        }

        // Import sections (depend on projects)
        if let sectionDicts = json["sections"] as? [[String: Any]] {
            for dict in sectionDicts {
                if try importSection(dict) {
                    importedCount += 1
                }
            }
        }

        // Import tasks
        if let taskDicts = json["tasks"] as? [[String: Any]] {
            for dict in taskDicts {
                if try importTask(dict) {
                    importedCount += 1
                }
            }
        }

        try context.save()
        return importedCount
    }

    // MARK: - Integrity Verification

    /// Checks that all tasks have valid project relationships.
    func verifyIntegrity() -> Bool {
        do {
            let taskRequest = NSFetchRequest<TMTask>(entityName: "TMTask")
            let tasks = try context.fetch(taskRequest)

            // Verify all tasks have a project
            for task in tasks {
                if task.project == nil {
                    return false
                }
            }
            return true
        } catch {
            return false
        }
    }

    // MARK: - Serialization Helpers

    private func projectDict(_ project: TMProject) -> [String: Any] {
        var dict: [String: Any] = [:]
        dict["id"] = project.id?.uuidString ?? ""
        dict["name"] = project.name ?? ""
        dict["isInbox"] = project.isInbox
        dict["isArchived"] = project.isArchived
        dict["isShared"] = project.isShared
        dict["viewMode"] = project.viewMode
        dict["createdAt"] = project.createdAt?.timeIntervalSince1970 ?? 0
        dict["modifiedAt"] = project.modifiedAt?.timeIntervalSince1970 ?? 0
        return dict
    }

    private func sectionDict(_ section: TMSection) -> [String: Any] {
        var dict: [String: Any] = [:]
        dict["id"] = section.id?.uuidString ?? ""
        dict["name"] = section.name ?? ""
        dict["sortOrder"] = section.sortOrder
        dict["projectID"] = section.project?.id?.uuidString ?? ""
        dict["createdAt"] = section.createdAt?.timeIntervalSince1970 ?? 0
        return dict
    }

    private func taskDict(_ task: TMTask) -> [String: Any] {
        var dict: [String: Any] = [:]
        dict["id"] = task.id?.uuidString ?? ""
        dict["title"] = task.title ?? ""
        dict["taskDescription"] = task.taskDescription ?? ""
        dict["itemType"] = task.itemType
        dict["isCompleted"] = task.isCompleted
        dict["priority"] = task.priority
        dict["sortOrder"] = task.sortOrder
        dict["projectID"] = task.project?.id?.uuidString ?? ""
        dict["sectionID"] = task.section?.id?.uuidString ?? ""
        dict["createdAt"] = task.createdAt?.timeIntervalSince1970 ?? 0
        dict["modifiedAt"] = task.modifiedAt?.timeIntervalSince1970 ?? 0
        if let dueDate = task.dueDate {
            dict["dueDate"] = dueDate.timeIntervalSince1970
        }
        if let completedAt = task.completedAt {
            dict["completedAt"] = completedAt.timeIntervalSince1970
        }
        return dict
    }

    // MARK: - Import Helpers

    /// Returns true if a new project was created (not a duplicate).
    private func importProject(_ dict: [String: Any]) throws -> Bool {
        guard let idString = dict["id"] as? String, let id = UUID(uuidString: idString) else {
            return false
        }

        // Check for existing
        let request = NSFetchRequest<TMProject>(entityName: "TMProject")
        request.predicate = NSPredicate(format: "id == %@", id as CVarArg)
        let existing = try context.fetch(request)
        if !existing.isEmpty { return false }

        let project = TMProject(context: context)
        project.id = id
        project.name = dict["name"] as? String ?? ""
        project.isInbox = dict["isInbox"] as? Bool ?? false
        project.isArchived = dict["isArchived"] as? Bool ?? false
        project.isShared = dict["isShared"] as? Bool ?? false
        project.viewMode = (dict["viewMode"] as? Int16) ?? 0
        if let ts = dict["createdAt"] as? TimeInterval { project.createdAt = Date(timeIntervalSince1970: ts) }
        if let ts = dict["modifiedAt"] as? TimeInterval { project.modifiedAt = Date(timeIntervalSince1970: ts) }
        return true
    }

    /// Returns true if a new section was created (not a duplicate).
    private func importSection(_ dict: [String: Any]) throws -> Bool {
        guard let idString = dict["id"] as? String, let id = UUID(uuidString: idString) else {
            return false
        }

        let request = NSFetchRequest<TMSection>(entityName: "TMSection")
        request.predicate = NSPredicate(format: "id == %@", id as CVarArg)
        let existing = try context.fetch(request)
        if !existing.isEmpty { return false }

        let section = TMSection(context: context)
        section.id = id
        section.name = dict["name"] as? String ?? ""
        section.sortOrder = dict["sortOrder"] as? Double ?? 0
        if let ts = dict["createdAt"] as? TimeInterval { section.createdAt = Date(timeIntervalSince1970: ts) }

        // Link to project
        if let projectIDStr = dict["projectID"] as? String, let projectID = UUID(uuidString: projectIDStr) {
            let projRequest = NSFetchRequest<TMProject>(entityName: "TMProject")
            projRequest.predicate = NSPredicate(format: "id == %@", projectID as CVarArg)
            section.project = try context.fetch(projRequest).first
        }
        return true
    }

    /// Returns true if a new task was created (not a duplicate).
    private func importTask(_ dict: [String: Any]) throws -> Bool {
        guard let idString = dict["id"] as? String, let id = UUID(uuidString: idString) else {
            return false
        }

        let request = NSFetchRequest<TMTask>(entityName: "TMTask")
        request.predicate = NSPredicate(format: "id == %@", id as CVarArg)
        let existing = try context.fetch(request)
        if !existing.isEmpty { return false }

        let task = TMTask(context: context)
        task.id = id
        task.title = dict["title"] as? String ?? ""
        task.taskDescription = dict["taskDescription"] as? String ?? ""
        task.itemType = dict["itemType"] as? Int16 ?? 0
        task.isCompleted = dict["isCompleted"] as? Bool ?? false
        task.priority = dict["priority"] as? Int16 ?? 0
        task.sortOrder = dict["sortOrder"] as? Double ?? 0
        if let ts = dict["createdAt"] as? TimeInterval { task.createdAt = Date(timeIntervalSince1970: ts) }
        if let ts = dict["modifiedAt"] as? TimeInterval { task.modifiedAt = Date(timeIntervalSince1970: ts) }
        if let ts = dict["dueDate"] as? TimeInterval { task.dueDate = Date(timeIntervalSince1970: ts) }
        if let ts = dict["completedAt"] as? TimeInterval { task.completedAt = Date(timeIntervalSince1970: ts) }

        // Link to project
        if let projectIDStr = dict["projectID"] as? String, let projectID = UUID(uuidString: projectIDStr) {
            let projRequest = NSFetchRequest<TMProject>(entityName: "TMProject")
            projRequest.predicate = NSPredicate(format: "id == %@", projectID as CVarArg)
            task.project = try context.fetch(projRequest).first
        }

        // Link to section
        if let sectionIDStr = dict["sectionID"] as? String, !sectionIDStr.isEmpty,
           let sectionID = UUID(uuidString: sectionIDStr) {
            let secRequest = NSFetchRequest<TMSection>(entityName: "TMSection")
            secRequest.predicate = NSPredicate(format: "id == %@", sectionID as CVarArg)
            task.section = try context.fetch(secRequest).first
        }
        return true
    }
}

// MARK: - BackupError

enum BackupError: Error, LocalizedError {
    case invalidFormat
    case exportFailed(String)

    var errorDescription: String? {
        switch self {
        case .invalidFormat:
            return "Invalid backup data format"
        case .exportFailed(let reason):
            return "Export failed: \(reason)"
        }
    }
}
