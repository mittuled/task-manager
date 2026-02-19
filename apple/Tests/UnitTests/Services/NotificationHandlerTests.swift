import Testing
import CoreData
@testable import TaskManagerShared

// T188: RED phase tests for NotificationHandler — tap, snooze, dismiss, pending count, markFired
// NotificationHandler does NOT exist yet; these tests must fail to compile.

@Suite("NotificationHandler Tests", .serialized)
struct NotificationHandlerTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "NotifProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeTask(title: String = "Notif Task") -> TMTask {
        let project = makeProject()
        let task = TMTask.create(in: controller.viewContext, title: "\(title)-\(UUID().uuidString.prefix(8))", project: project)
        return task
    }

    private func makeReminder(for task: TMTask, fired: Bool = false) -> TMReminder {
        let reminder = TMReminder.createAbsolute(for: task, at: Date().addingTimeInterval(3600), in: controller.viewContext)
        reminder.isFired = fired
        return reminder
    }

    // MARK: - Tests

    @Test("handleTap extracts task ID from notification userInfo")
    func handleTapReturnsTaskID() throws {
        let handler = NotificationHandler(context: controller.viewContext)
        let task = makeTask()
        let taskID = try #require(task.id)
        let userInfo: [String: String] = ["taskID": taskID.uuidString]

        let result = handler.handleTap(userInfo: userInfo)

        #expect(result == taskID)
    }

    @Test("handleSnooze creates a new reminder 15 min later")
    func handleSnoozeCreatesNewReminder() throws {
        let handler = NotificationHandler(context: controller.viewContext)
        let task = makeTask()
        let reminder = makeReminder(for: task)
        let snoozeDuration: TimeInterval = 900 // 15 min

        let before = Date()
        let snoozed = handler.handleSnooze(reminder: reminder, duration: snoozeDuration)
        let after = Date()

        #expect(snoozed.reminderTypeValue == .absolute)
        let snoozedTime = try #require(snoozed.absoluteTime)
        #expect(snoozedTime >= before.addingTimeInterval(snoozeDuration))
        #expect(snoozedTime <= after.addingTimeInterval(snoozeDuration))
        #expect(snoozed.task == task)
    }

    @Test("handleDismiss marks the reminder as fired")
    func handleDismissMarksReminderAsFired() throws {
        let handler = NotificationHandler(context: controller.viewContext)
        let task = makeTask()
        let reminder = makeReminder(for: task)
        #expect(reminder.isFired == false)

        handler.handleDismiss(reminder: reminder)

        #expect(reminder.isFired == true)
    }

    @Test("pendingCount returns count of unfired reminders")
    func pendingNotificationCountReturnsCorrectCount() throws {
        let handler = NotificationHandler(context: controller.viewContext)
        let task = makeTask()
        _ = makeReminder(for: task, fired: false)
        _ = makeReminder(for: task, fired: false)
        _ = makeReminder(for: task, fired: true) // This one should not count

        let count = handler.pendingCount(for: task)

        #expect(count == 2)
    }

    @Test("markFired sets isFired to true")
    func markFired() throws {
        let handler = NotificationHandler(context: controller.viewContext)
        let task = makeTask()
        let reminder = makeReminder(for: task)
        #expect(reminder.isFired == false)

        handler.markFired(reminder)

        #expect(reminder.isFired == true)
    }
}
