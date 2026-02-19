import Foundation
import CoreData

// T191: NotificationHandler — handle tap, snooze, dismiss, pending count, mark fired

public final class NotificationHandler: @unchecked Sendable {

    private let context: NSManagedObjectContext

    public init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Handle Tap

    public func handleTap(userInfo: [String: String]) -> UUID? {
        guard let taskIDString = userInfo["taskID"] else { return nil }
        return UUID(uuidString: taskIDString)
    }

    // MARK: - Handle Snooze

    @discardableResult
    public func handleSnooze(reminder: TMReminder, duration: TimeInterval) -> TMReminder {
        let newReminder = TMReminder.createAbsolute(
            for: reminder.task!,
            at: Date().addingTimeInterval(duration),
            in: context
        )
        return newReminder
    }

    // MARK: - Handle Dismiss

    public func handleDismiss(reminder: TMReminder) {
        reminder.isFired = true
    }

    // MARK: - Pending Count

    public func pendingCount(for task: TMTask) -> Int {
        let allReminders = (task.reminders as? Set<TMReminder>) ?? []
        return allReminders.filter { !$0.isFired && !$0.isDeleted }.count
    }

    // MARK: - Mark Fired

    public func markFired(_ reminder: TMReminder) {
        reminder.isFired = true
    }
}
