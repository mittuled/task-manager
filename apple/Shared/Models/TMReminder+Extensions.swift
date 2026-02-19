import Foundation
import CoreData

// MARK: - TMReminder Convenience Extensions (T027)

extension TMReminder {

    // MARK: - Enum Mapping

    var reminderTypeValue: ReminderType {
        get { ReminderType(rawValue: reminderType) ?? .absolute }
        set { reminderType = newValue.rawValue }
    }

    // MARK: - Factory

    @discardableResult
    static func createAbsolute(
        for task: TMTask,
        at date: Date,
        in context: NSManagedObjectContext
    ) -> TMReminder {
        let reminder = TMReminder(context: context)
        reminder.id = UUID()
        reminder.reminderTypeValue = .absolute
        reminder.absoluteTime = date
        reminder.isFired = false
        reminder.task = task
        return reminder
    }

    @discardableResult
    static func createRelative(
        for task: TMTask,
        offsetSeconds: Int64,
        in context: NSManagedObjectContext
    ) -> TMReminder {
        let reminder = TMReminder(context: context)
        reminder.id = UUID()
        reminder.reminderTypeValue = .relative
        reminder.relativeOffset = offsetSeconds
        reminder.isFired = false
        reminder.task = task
        return reminder
    }
}
