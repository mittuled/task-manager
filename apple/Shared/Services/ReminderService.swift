import Foundation
import CoreData

// T189: ReminderService — schedule, snooze, cancel, and auto-remind

public final class ReminderService: @unchecked Sendable {

    private let context: NSManagedObjectContext

    public init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Schedule

    @discardableResult
    public func scheduleAbsolute(for task: TMTask, at date: Date) -> TMReminder {
        TMReminder.createAbsolute(for: task, at: date, in: context)
    }

    @discardableResult
    public func scheduleRelative(for task: TMTask, offsetSeconds: Int64) -> TMReminder {
        TMReminder.createRelative(for: task, offsetSeconds: offsetSeconds, in: context)
    }

    // MARK: - Snooze

    public func snooze(_ reminder: TMReminder, duration: TimeInterval) {
        reminder.reminderTypeValue = .absolute
        reminder.absoluteTime = Date().addingTimeInterval(duration)
    }

    // MARK: - Cancel

    public func cancel(_ reminder: TMReminder) {
        context.delete(reminder)
    }

    // MARK: - Query

    public func getReminders(for task: TMTask) -> [TMReminder] {
        let allReminders = (task.reminders as? Set<TMReminder>) ?? []
        return allReminders.filter { !$0.isDeleted }
    }

    // MARK: - Auto Reminder

    @discardableResult
    public func autoReminder(for task: TMTask) -> TMReminder? {
        guard task.dueDate != nil else { return nil }
        return scheduleRelative(for: task, offsetSeconds: 1800) // 30 min before
    }
}
