import Foundation
import CoreData

// MARK: - MigrationService (T222)

final class MigrationService: @unchecked Sendable {

    private let context: NSManagedObjectContext

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - CSV Import

    /// Imports CSV data with columns mapped to TMTask fields.
    /// First row is the header. Skips duplicates by title within the same project.
    /// Returns count of newly created tasks.
    @discardableResult
    func importCSV(_ data: Data, project: TMProject) throws -> Int {
        guard let csvString = String(data: data, encoding: .utf8) else {
            throw MigrationError.invalidEncoding
        }

        let lines = csvString.components(separatedBy: .newlines).filter { !$0.isEmpty }
        guard lines.count > 1 else { return 0 }

        let headers = lines[0].components(separatedBy: ",").map { $0.trimmingCharacters(in: .whitespaces) }
        var importedCount = 0

        for i in 1..<lines.count {
            let values = lines[i].components(separatedBy: ",").map { $0.trimmingCharacters(in: .whitespaces) }
            let rowDict = mapRow(headers: headers, values: values)

            guard let title = rowDict["title"], !title.isEmpty else { continue }

            // Skip duplicates
            if try taskExists(title: title, in: project) { continue }

            let task = TMTask(context: context)
            task.id = UUID()
            task.title = title
            task.project = project
            task.createdAt = Date()
            task.modifiedAt = Date()

            if let priorityStr = rowDict["priority"], let priority = Int16(priorityStr) {
                task.priority = priority
            }

            if let completedStr = rowDict["isCompleted"] {
                task.isCompleted = completedStr.lowercased() == "true"
                if task.isCompleted {
                    task.completedAt = Date()
                }
            }

            importedCount += 1
        }

        try context.save()
        return importedCount
    }

    // MARK: - JSON Import

    /// Imports a JSON array of task dictionaries.
    /// Skips duplicates by title within the same project.
    /// Returns count of newly created tasks.
    @discardableResult
    func importJSON(_ data: Data, project: TMProject) throws -> Int {
        guard let jsonArray = try JSONSerialization.jsonObject(with: data) as? [[String: Any]] else {
            throw MigrationError.invalidFormat
        }

        guard !jsonArray.isEmpty else { return 0 }

        var importedCount = 0

        for dict in jsonArray {
            guard let title = dict["title"] as? String, !title.isEmpty else { continue }

            // Skip duplicates
            if try taskExists(title: title, in: project) { continue }

            let task = TMTask(context: context)
            task.id = UUID()
            task.title = title
            task.project = project
            task.createdAt = Date()
            task.modifiedAt = Date()

            if let priority = dict["priority"] as? Int16 {
                task.priority = priority
            } else if let priority = dict["priority"] as? Int {
                task.priority = Int16(priority)
            }

            if let completed = dict["isCompleted"] as? Bool {
                task.isCompleted = completed
                if completed { task.completedAt = Date() }
            }

            importedCount += 1
        }

        try context.save()
        return importedCount
    }

    // MARK: - Helpers

    private func mapRow(headers: [String], values: [String]) -> [String: String] {
        var dict: [String: String] = [:]
        for (index, header) in headers.enumerated() where index < values.count {
            let mappedKey = mapFieldName(header)
            dict[mappedKey] = values[index]
        }
        return dict
    }

    /// Maps common external field names to internal Core Data attribute names.
    private func mapFieldName(_ external: String) -> String {
        let mapping: [String: String] = [
            "name": "title",
            "task_name": "title",
            "description": "taskDescription",
            "done": "isCompleted",
            "completed": "isCompleted",
            "due": "dueDate",
            "due_date": "dueDate"
        ]
        return mapping[external.lowercased()] ?? external
    }

    private func taskExists(title: String, in project: TMProject) throws -> Bool {
        let request = NSFetchRequest<TMTask>(entityName: "TMTask")
        request.predicate = NSPredicate(format: "title == %@ AND project == %@", title, project)
        request.fetchLimit = 1
        let count = try context.count(for: request)
        return count > 0
    }
}

// MARK: - MigrationError

enum MigrationError: Error, LocalizedError {
    case invalidEncoding
    case invalidFormat

    var errorDescription: String? {
        switch self {
        case .invalidEncoding:
            return "Unable to decode data as UTF-8"
        case .invalidFormat:
            return "Invalid import data format"
        }
    }
}
