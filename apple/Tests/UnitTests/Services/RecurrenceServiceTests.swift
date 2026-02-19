import Testing
import CoreData
@testable import TaskManagerShared

// T123: RED phase tests for RecurrenceService — next due date calculation and recurring task completion
// RecurrenceService does NOT exist yet; these tests must fail to compile.

@Suite("RecurrenceService Tests", .serialized)
struct RecurrenceServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "RecurrenceProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeTask(title: String = "Recurring Task", project: TMProject? = nil, dueDate: Date? = nil) -> TMTask {
        let task = TMTask.create(in: controller.viewContext, title: title, project: project)
        task.dueDate = dueDate
        return task
    }

    private func calendar() -> Calendar { Calendar.current }

    // MARK: - Tests

    @Test("Daily recurrence returns current date plus interval days")
    func dailyRecurrenceAddsIntervalDays() throws {
        let service = RecurrenceService()
        let rule = RecurrenceRule(frequency: .daily, interval: 3)
        let startDate = Date()

        let next = service.nextDueDate(from: startDate, rule: rule)

        let expected = calendar().date(byAdding: .day, value: 3, to: startDate)!
        #expect(calendar().isDate(next, inSameDayAs: expected))
    }

    @Test("Weekly recurrence returns current date plus interval weeks")
    func weeklyRecurrenceAddsIntervalWeeks() throws {
        let service = RecurrenceService()
        let rule = RecurrenceRule(frequency: .weekly, interval: 2)
        let startDate = Date()

        let next = service.nextDueDate(from: startDate, rule: rule)

        let expected = calendar().date(byAdding: .day, value: 14, to: startDate)!
        #expect(calendar().isDate(next, inSameDayAs: expected))
    }

    @Test("Monthly recurrence returns current date plus interval months")
    func monthlyRecurrenceAddsIntervalMonths() throws {
        let service = RecurrenceService()
        let rule = RecurrenceRule(frequency: .monthly, interval: 1)
        let startDate = Date()

        let next = service.nextDueDate(from: startDate, rule: rule)

        let expected = calendar().date(byAdding: .month, value: 1, to: startDate)!
        #expect(calendar().isDate(next, inSameDayAs: expected))
    }

    @Test("Yearly recurrence returns current date plus interval years")
    func yearlyRecurrenceAddsIntervalYears() throws {
        let service = RecurrenceService()
        let rule = RecurrenceRule(frequency: .yearly, interval: 1)
        let startDate = Date()

        let next = service.nextDueDate(from: startDate, rule: rule)

        let expected = calendar().date(byAdding: .year, value: 1, to: startDate)!
        #expect(calendar().isDate(next, inSameDayAs: expected))
    }

    @Test("End condition never always produces a next date")
    func endConditionNeverAlwaysReturnsNextDate() throws {
        let service = RecurrenceService()
        let rule = RecurrenceRule(frequency: .daily, interval: 1)
        let project = makeProject(name: "NeverEnd")
        let task = makeTask(title: "Never-ending", project: project, dueDate: Date())
        task.recurrenceRuleJSON = try String(data: JSONEncoder().encode(rule), encoding: .utf8)
        task.recurrenceEndType = RecurrenceEndType.never.rawValue
        try controller.viewContext.save()

        let newTask = service.completeRecurringTask(task)

        #expect(newTask != nil)
        #expect(newTask?.dueDate != nil)
    }

    @Test("End condition onDate returns nil when next date exceeds end date")
    func endConditionOnDateReturnsNilPastEndDate() throws {
        let service = RecurrenceService()
        let rule = RecurrenceRule(frequency: .daily, interval: 1)
        let project = makeProject(name: "OnDateEnd")
        let yesterday = calendar().date(byAdding: .day, value: -1, to: Date())!
        let task = makeTask(title: "Ends on date", project: project, dueDate: Date())
        task.recurrenceRuleJSON = try String(data: JSONEncoder().encode(rule), encoding: .utf8)
        task.recurrenceEndType = RecurrenceEndType.onDate.rawValue
        // Store the end date as ISO8601 string in recurrenceEndValue
        let formatter = ISO8601DateFormatter()
        task.recurrenceEndValue = formatter.string(from: yesterday)
        try controller.viewContext.save()

        let newTask = service.completeRecurringTask(task)

        #expect(newTask == nil)
        #expect(task.isCompleted == true)
    }

    @Test("End condition afterCount returns nil when occurrence count is reached")
    func endConditionAfterCountReturnsNilWhenCountReached() throws {
        let service = RecurrenceService()
        let rule = RecurrenceRule(frequency: .daily, interval: 1)
        let project = makeProject(name: "AfterCountEnd")
        let task = makeTask(title: "Count-limited", project: project, dueDate: Date())
        task.recurrenceRuleJSON = try String(data: JSONEncoder().encode(rule), encoding: .utf8)
        task.recurrenceEndType = RecurrenceEndType.afterCount.rawValue
        // Total allowed = 3, already completed 3 times — count stored as string
        task.recurrenceEndValue = "3"
        try controller.viewContext.save()

        // Simulate completing the 3rd (final) occurrence
        let newTask = service.completeRecurringTask(task)

        #expect(newTask == nil)
        #expect(task.isCompleted == true)
    }

    @Test("completeRecurringTask creates a new task with the correct next due date")
    func completeRecurringTaskCreatesNewTaskWithNextDueDate() throws {
        let service = RecurrenceService()
        let rule = RecurrenceRule(frequency: .weekly, interval: 1)
        let project = makeProject(name: "CompleteRecurring")
        let today = Date()
        let task = makeTask(title: "Weekly Standup", project: project, dueDate: today)
        task.recurrenceRuleJSON = try String(data: JSONEncoder().encode(rule), encoding: .utf8)
        task.recurrenceEndType = RecurrenceEndType.never.rawValue
        try controller.viewContext.save()

        let newTask = service.completeRecurringTask(task)

        // Original task should be completed
        #expect(task.isCompleted == true)

        // New task should exist with the next due date
        let createdTask = try #require(newTask)
        #expect(createdTask.title == "Weekly Standup")
        #expect(createdTask.isCompleted == false)
        #expect(createdTask.project == project)

        let expectedDue = calendar().date(byAdding: .day, value: 7, to: today)!
        let actualDue = try #require(createdTask.dueDate)
        #expect(calendar().isDate(actualDue, inSameDayAs: expectedDue))
    }
}
