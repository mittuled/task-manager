import Testing
import CoreData
@testable import TaskManagerShared

// T187: RED phase tests for ReminderService — schedule, snooze, cancel, auto-remind
// ReminderService does NOT exist yet; these tests must fail to compile.

@Suite("ReminderService Tests", .serialized)
struct ReminderServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "ReminderProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeTask(title: String = "Reminder Task", dueDate: Date? = nil) -> TMTask {
        let project = makeProject()
        let task = TMTask.create(in: controller.viewContext, title: "\(title)-\(UUID().uuidString.prefix(8))", project: project)
        task.dueDate = dueDate
        return task
    }

    // MARK: - Tests

    @Test("scheduleAbsolute creates TMReminder with absolute time")
    func scheduleAbsoluteReminder() throws {
        let service = ReminderService(context: controller.viewContext)
        let task = makeTask()
        let fireDate = Date().addingTimeInterval(3600) // 1 hour from now

        let reminder = service.scheduleAbsolute(for: task, at: fireDate)

        #expect(reminder.reminderTypeValue == .absolute)
        #expect(reminder.absoluteTime == fireDate)
        #expect(reminder.isFired == false)
        #expect(reminder.task == task)
        #expect(reminder.id != nil)
    }

    @Test("scheduleRelative creates TMReminder with relative offset")
    func scheduleRelativeReminder() throws {
        let service = ReminderService(context: controller.viewContext)
        let dueDate = Date().addingTimeInterval(7200)
        let task = makeTask(dueDate: dueDate)
        let offsetSeconds: Int64 = 1800 // 30 min before

        let reminder = service.scheduleRelative(for: task, offsetSeconds: offsetSeconds)

        #expect(reminder.reminderTypeValue == .relative)
        #expect(reminder.relativeOffset == offsetSeconds)
        #expect(reminder.isFired == false)
        #expect(reminder.task == task)
    }

    @Test("snooze updates reminder absoluteTime to now + duration")
    func snoozeReminder() throws {
        let service = ReminderService(context: controller.viewContext)
        let task = makeTask()
        let reminder = service.scheduleAbsolute(for: task, at: Date())
        let snoozeDuration: TimeInterval = 900 // 15 min

        let before = Date()
        service.snooze(reminder, duration: snoozeDuration)
        let after = Date()

        #expect(reminder.reminderTypeValue == .absolute)
        // The new absoluteTime should be between before+duration and after+duration
        let expectedMin = before.addingTimeInterval(snoozeDuration)
        let expectedMax = after.addingTimeInterval(snoozeDuration)
        let actualTime = try #require(reminder.absoluteTime)
        #expect(actualTime >= expectedMin)
        #expect(actualTime <= expectedMax)
    }

    @Test("cancel removes the reminder entity")
    func cancelReminder() throws {
        let service = ReminderService(context: controller.viewContext)
        let task = makeTask()
        let reminder = service.scheduleAbsolute(for: task, at: Date().addingTimeInterval(3600))

        service.cancel(reminder)

        let reminders = service.getReminders(for: task)
        #expect(reminders.isEmpty)
    }

    @Test("getReminders returns all reminders for a given task")
    func getRemindersForTask() throws {
        let service = ReminderService(context: controller.viewContext)
        let task = makeTask()
        service.scheduleAbsolute(for: task, at: Date().addingTimeInterval(3600))
        service.scheduleRelative(for: task, offsetSeconds: 1800)

        let reminders = service.getReminders(for: task)

        #expect(reminders.count == 2)
    }

    @Test("autoReminder creates default reminder when task has dueDate")
    func autoReminderCreatesReminderForTaskWithDueDate() throws {
        let service = ReminderService(context: controller.viewContext)
        let dueDate = Date().addingTimeInterval(7200)
        let task = makeTask(dueDate: dueDate)

        let reminder = service.autoReminder(for: task)

        let created = try #require(reminder)
        #expect(created.reminderTypeValue == .relative)
        #expect(created.relativeOffset == 1800) // 30 min default
        #expect(created.task == task)
    }

    @Test("autoReminder returns nil when task has no dueDate")
    func autoReminderDoesNothingForTaskWithoutDueDate() throws {
        let service = ReminderService(context: controller.viewContext)
        let task = makeTask(dueDate: nil)

        let reminder = service.autoReminder(for: task)

        #expect(reminder == nil)
    }
}
