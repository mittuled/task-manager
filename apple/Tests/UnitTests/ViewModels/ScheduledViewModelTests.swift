import Testing
import CoreData
@testable import TaskManagerShared

// T124: RED phase tests for ScheduledViewModel — fetch, categorize, and reschedule tasks by due date
// ScheduledViewModel does NOT exist yet; these tests must fail to compile.

@Suite("ScheduledViewModel Tests", .serialized)
struct ScheduledViewModelTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "ScheduleProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeTask(title: String, project: TMProject, dueDate: Date? = nil) -> TMTask {
        let task = TMTask.create(in: controller.viewContext, title: title, project: project)
        task.dueDate = dueDate
        return task
    }

    private func calendar() -> Calendar { Calendar.current }

    // MARK: - Tests

    @Test("fetchScheduledTasks only returns tasks that have a dueDate set")
    func fetchScheduledTasksExcludesTasksWithoutDueDate() throws {
        let project = makeProject(name: "FetchScheduled")
        let tomorrow = calendar().date(byAdding: .day, value: 1, to: Date())!
        makeTask(title: "Has due date", project: project, dueDate: tomorrow)
        makeTask(title: "No due date", project: project, dueDate: nil)
        makeTask(title: "Also has due date", project: project, dueDate: Date())
        try controller.viewContext.save()

        let vm = ScheduledViewModel(context: controller.viewContext)
        vm.fetchScheduledTasks()

        // Only 2 tasks have dueDates; the one without a dueDate must be excluded
        let titles = Set(vm.todayTasks.map(\.title) + vm.overdueTasks.map(\.title) + vm.upcomingTasks.map(\.title))
        #expect(!titles.contains("No due date"))
        #expect(titles.contains("Has due date"))
        #expect(titles.contains("Also has due date"))
    }

    @Test("overdueTasks returns tasks past due and not completed")
    func overdueTasksReturnsPastDueIncomplete() throws {
        let project = makeProject(name: "OverdueIncomplete")
        let yesterday = calendar().date(byAdding: .day, value: -1, to: Date())!
        makeTask(title: "Overdue task", project: project, dueDate: yesterday)
        try controller.viewContext.save()

        let vm = ScheduledViewModel(context: controller.viewContext)
        vm.fetchScheduledTasks()

        let overdueTitles = vm.overdueTasks.map(\.title)
        #expect(overdueTitles.contains("Overdue task"))
    }

    @Test("overdueTasks excludes completed tasks even if past due")
    func overdueTasksExcludesCompletedTasks() throws {
        let project = makeProject(name: "OverdueCompleted")
        let yesterday = calendar().date(byAdding: .day, value: -1, to: Date())!
        let task = makeTask(title: "Done overdue", project: project, dueDate: yesterday)
        task.markComplete()
        try controller.viewContext.save()

        let vm = ScheduledViewModel(context: controller.viewContext)
        vm.fetchScheduledTasks()

        let overdueTitles = vm.overdueTasks.map(\.title)
        #expect(!overdueTitles.contains("Done overdue"))
    }

    @Test("todayTasks returns tasks due today")
    func todayTasksReturnsDueToday() throws {
        let project = makeProject(name: "TodayTasks")
        // Create a date that is definitely "today" by using the start of today plus a few hours
        let todayNoon = calendar().date(bySettingHour: 12, minute: 0, second: 0, of: Date())!
        makeTask(title: "Due today", project: project, dueDate: todayNoon)
        try controller.viewContext.save()

        let vm = ScheduledViewModel(context: controller.viewContext)
        vm.fetchScheduledTasks()

        let todayTitles = vm.todayTasks.map(\.title)
        #expect(todayTitles.contains("Due today"))
    }

    @Test("upcomingTasks returns future tasks sorted by dueDate ascending")
    func upcomingTasksSortedByDateAscending() throws {
        let project = makeProject(name: "UpcomingSorted")
        let inThreeDays = calendar().date(byAdding: .day, value: 3, to: Date())!
        let inOneDay = calendar().date(byAdding: .day, value: 1, to: Date())!
        let inFiveDays = calendar().date(byAdding: .day, value: 5, to: Date())!
        makeTask(title: "Three days out", project: project, dueDate: inThreeDays)
        makeTask(title: "One day out", project: project, dueDate: inOneDay)
        makeTask(title: "Five days out", project: project, dueDate: inFiveDays)
        try controller.viewContext.save()

        let vm = ScheduledViewModel(context: controller.viewContext)
        vm.fetchScheduledTasks()

        let upcomingTitles = vm.upcomingTasks.map(\.title)
        // Verify ascending order: 1 day, 3 days, 5 days
        if let idxOne = upcomingTitles.firstIndex(of: "One day out"),
           let idxThree = upcomingTitles.firstIndex(of: "Three days out"),
           let idxFive = upcomingTitles.firstIndex(of: "Five days out") {
            #expect(idxOne < idxThree)
            #expect(idxThree < idxFive)
        } else {
            Issue.record("Expected all three upcoming tasks to be present in upcomingTasks")
        }
    }

    @Test("rescheduleTask updates the task's dueDate to the new date")
    func rescheduleTaskUpdatesDueDate() throws {
        let project = makeProject(name: "Reschedule")
        let tomorrow = calendar().date(byAdding: .day, value: 1, to: Date())!
        let nextWeek = calendar().date(byAdding: .day, value: 7, to: Date())!
        let task = makeTask(title: "Reschedulable", project: project, dueDate: tomorrow)
        try controller.viewContext.save()

        let vm = ScheduledViewModel(context: controller.viewContext)
        vm.rescheduleTask(task, to: nextWeek)

        let updatedDue = try #require(task.dueDate)
        #expect(calendar().isDate(updatedDue, inSameDayAs: nextWeek))
    }
}
