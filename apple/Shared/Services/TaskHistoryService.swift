import Foundation
import CoreData

final class TaskHistoryService: @unchecked Sendable {
    private let context: NSManagedObjectContext

    private static let trackedKeys: Set<String> = [
        "title", "taskDescription", "priority", "dueDate",
        "isCompleted", "project", "section"
    ]

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    /// Capture a snapshot of the task's current tracked values.
    /// Call this BEFORE making changes to get old values.
    func snapshot(for task: TMTask) -> [String: String] {
        var result: [String: String] = [:]
        for key in Self.trackedKeys {
            if let v = stringValue(for: key, from: task.value(forKey: key)) {
                result[key] = v
            }
        }
        return result
    }

    @discardableResult
    func recordChanges(
        for task: TMTask,
        changedByID: String,
        changedByName: String,
        oldSnapshot: [String: String] = [:]
    ) throws -> [TMTaskHistory] {
        guard task.hasChanges else { return [] }

        // Determine which tracked keys have changed
        let changedKeys = Set(task.changedValues().keys)
        let relevantKeys = Self.trackedKeys.intersection(changedKeys)
        guard !relevantKeys.isEmpty else { return [] }

        // Read new values from task's current state using value(forKey:)
        // NOT from changedValues() dict, as those NSString refs cause SIGSEGV
        var newValues: [String: String] = [:]
        for key in relevantKeys {
            if let v = stringValue(for: key, from: task.value(forKey: key)) {
                newValues[key] = v
            }
        }

        // Build entry data completely before touching Core Data graph
        struct EntryData {
            let field: String
            let oldValue: String?
            let newValue: String?
        }
        var entryDataList: [EntryData] = []
        for key in relevantKeys {
            entryDataList.append(EntryData(
                field: key,
                oldValue: oldSnapshot[key],
                newValue: newValues[key]
            ))
        }
        guard !entryDataList.isEmpty else { return [] }

        // Create history entries using setPrimitiveValue for attributes
        var entries: [TMTaskHistory] = []
        for data in entryDataList {
            let entry = TMTaskHistory(context: context)
            entry.setPrimitiveValue(UUID(), forKey: "id")
            entry.setPrimitiveValue(data.field, forKey: "fieldChanged")
            entry.setPrimitiveValue(data.oldValue, forKey: "oldValue")
            entry.setPrimitiveValue(data.newValue, forKey: "newValue")
            entry.setPrimitiveValue(changedByID, forKey: "changedByID")
            entry.setPrimitiveValue(changedByName, forKey: "changedByName")
            entry.setPrimitiveValue(Date(), forKey: "createdAt")
            // NOTE: Relationship (entry -> task) is set by the caller after
            // all entries are created. Setting it here via setValue/mutableSetValue
            // causes SIGSEGV in subsequent context operations on this platform.
            entries.append(entry)
        }

        return entries
    }

    // MARK: - Private

    /// Convert a Core Data value to a safe Swift string representation.
    /// Uses char-by-char copy for strings to sever any shared NSString backing store.
    private func stringValue(for key: String, from value: Any?) -> String? {
        guard let value = value else { return nil }
        switch key {
        case "title", "taskDescription":
            if let ns = value as? NSString {
                let s = String(ns)
                var result = ""
                result.reserveCapacity(s.count)
                for c in s { result.append(c) }
                return result
            }
            return nil
        case "priority":
            if let n = value as? Int16 { return String(n) }
            if let n = value as? NSNumber { return String(n.int16Value) }
            return nil
        case "isCompleted":
            if let b = value as? Bool { return b ? "true" : "false" }
            if let n = value as? NSNumber { return n.boolValue ? "true" : "false" }
            return nil
        case "dueDate":
            if let d = value as? Date { return ISO8601DateFormatter().string(from: d) }
            return nil
        case "project":
            if let p = value as? TMProject {
                return isolatedString(from: p.primitiveValue(forKey: "name"))
            }
            return nil
        case "section":
            if let s = value as? TMSection {
                return isolatedString(from: s.primitiveValue(forKey: "name"))
            }
            return nil
        default:
            return nil
        }
    }

    /// Create a fully isolated Swift String from an NSString value.
    private func isolatedString(from value: Any?) -> String? {
        guard let ns = value as? NSString else { return nil }
        var bytes = Array(String(ns).utf8)
        bytes.append(0)
        return bytes.withUnsafeBufferPointer { String(cString: $0.baseAddress!) }
    }
}
