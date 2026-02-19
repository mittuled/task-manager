import Testing
import CoreData
@testable import TaskManagerShared

// T138: RED phase tests for FilterViewModel — filter by priority, label, combined, overdue, fetch all
// FilterViewModel does NOT exist yet; these tests must fail to compile.

@Suite("FilterViewModel Tests", .serialized)
struct FilterViewModelTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "TestProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeTask(title: String, priority: Priority = .none, project: TMProject? = nil) -> TMTask {
        let task = TMTask.create(in: controller.viewContext, title: title, project: project)
        task.priorityValue = priority
        return task
    }

    private func makeLabel(name: String, colorHex: String = "#000000") -> TMLabel {
        TMLabel.create(in: controller.viewContext, name: name, colorHex: colorHex)
    }

    // MARK: - Tests

    @Test("filterByPriority returns only tasks with matching priority")
    func filterByPriorityReturnsMatching() async throws {
        let project = makeProject(name: "FilterPriority")
        let highTask = makeTask(title: "High-\(UUID().uuidString.prefix(8))", priority: .high, project: project)
        _ = makeTask(title: "Low-\(UUID().uuidString.prefix(8))", priority: .low, project: project)
        _ = makeTask(title: "Medium-\(UUID().uuidString.prefix(8))", priority: .medium, project: project)
        try controller.viewContext.save()

        let vm = FilterViewModel(context: controller.viewContext)
        vm.fetchAllTasks()

        let highTasks = vm.filterByPriority(.high)

        #expect(highTasks.contains(where: { $0.id == highTask.id }))
        #expect(highTasks.allSatisfy { $0.priorityValue == .high })
    }

    @Test("filterByPriority returns empty when no tasks match")
    func filterByPriorityReturnsEmptyWhenNoMatch() async throws {
        let project = makeProject(name: "FilterPriorityEmpty")
        _ = makeTask(title: "Low-\(UUID().uuidString.prefix(8))", priority: .low, project: project)
        _ = makeTask(title: "None-\(UUID().uuidString.prefix(8))", priority: .none, project: project)
        try controller.viewContext.save()

        let vm = FilterViewModel(context: controller.viewContext)
        vm.fetchAllTasks()

        let highTasks = vm.filterByPriority(.high)
        let filtered = highTasks.filter { $0.project == project }

        #expect(filtered.isEmpty)
    }

    @Test("filterByLabel returns only tasks linked to that label")
    func filterByLabelReturnsLinkedTasks() async throws {
        let project = makeProject(name: "FilterLabel")
        let label = makeLabel(name: "Bug-\(UUID().uuidString.prefix(8))", colorHex: "#FF0000")
        let taggedTask = makeTask(title: "Tagged-\(UUID().uuidString.prefix(8))", project: project)
        _ = makeTask(title: "Untagged-\(UUID().uuidString.prefix(8))", project: project)

        TMTaskLabel.link(task: taggedTask, label: label, in: controller.viewContext)
        try controller.viewContext.save()

        let vm = FilterViewModel(context: controller.viewContext)
        vm.fetchAllTasks()

        let result = vm.filterByLabel(label)

        #expect(result.contains(where: { $0.id == taggedTask.id }))
        #expect(!result.contains(where: { $0.title?.contains("Untagged") == true }))
    }

    @Test("filterByPriorityAndLabel returns tasks matching BOTH priority AND label")
    func filterByPriorityAndLabelReturnsCombined() async throws {
        let project = makeProject(name: "FilterCombined")
        let label = makeLabel(name: "Feature-\(UUID().uuidString.prefix(8))", colorHex: "#00FF00")

        let matchingTask = makeTask(title: "Match-\(UUID().uuidString.prefix(8))", priority: .high, project: project)
        let wrongPriority = makeTask(title: "WrongPri-\(UUID().uuidString.prefix(8))", priority: .low, project: project)
        let noLabel = makeTask(title: "NoLabel-\(UUID().uuidString.prefix(8))", priority: .high, project: project)

        TMTaskLabel.link(task: matchingTask, label: label, in: controller.viewContext)
        TMTaskLabel.link(task: wrongPriority, label: label, in: controller.viewContext)
        try controller.viewContext.save()

        let vm = FilterViewModel(context: controller.viewContext)
        vm.fetchAllTasks()

        let result = vm.filterByPriorityAndLabel(priority: .high, label: label)

        #expect(result.contains(where: { $0.id == matchingTask.id }))
        #expect(!result.contains(where: { $0.id == wrongPriority.id }))
        #expect(!result.contains(where: { $0.id == noLabel.id }))
    }

    @Test("filterOverdue returns tasks past due and not completed")
    func filterOverdueReturnsPastDueIncomplete() async throws {
        let project = makeProject(name: "FilterOverdue")

        let overdueTask = makeTask(title: "Overdue-\(UUID().uuidString.prefix(8))", project: project)
        overdueTask.dueDate = Date(timeIntervalSinceNow: -86400) // yesterday
        overdueTask.isCompleted = false

        let completedOverdue = makeTask(title: "DoneOverdue-\(UUID().uuidString.prefix(8))", project: project)
        completedOverdue.dueDate = Date(timeIntervalSinceNow: -86400)
        completedOverdue.isCompleted = true
        completedOverdue.completedAt = Date()

        let futureTask = makeTask(title: "Future-\(UUID().uuidString.prefix(8))", project: project)
        futureTask.dueDate = Date(timeIntervalSinceNow: 86400 * 7) // next week
        futureTask.isCompleted = false

        try controller.viewContext.save()

        let vm = FilterViewModel(context: controller.viewContext)
        vm.fetchAllTasks()

        let overdueTasks = vm.filterOverdue()

        #expect(overdueTasks.contains(where: { $0.id == overdueTask.id }))
        #expect(!overdueTasks.contains(where: { $0.id == completedOverdue.id }))
        #expect(!overdueTasks.contains(where: { $0.id == futureTask.id }))
    }

    @Test("fetchAllTasks populates allTasks with all tasks in context")
    func fetchAllTasksPopulatesAllTasks() async throws {
        let project = makeProject(name: "FetchAll")
        let uniqueSuffix = UUID().uuidString.prefix(8)
        _ = makeTask(title: "FetchAll-A-\(uniqueSuffix)", project: project)
        _ = makeTask(title: "FetchAll-B-\(uniqueSuffix)", project: project)
        _ = makeTask(title: "FetchAll-C-\(uniqueSuffix)", project: project)
        try controller.viewContext.save()

        let vm = FilterViewModel(context: controller.viewContext)
        vm.fetchAllTasks()

        #expect(vm.allTasks.count >= 3)
        #expect(vm.allTasks.contains(where: { $0.title == "FetchAll-A-\(uniqueSuffix)" }))
        #expect(vm.allTasks.contains(where: { $0.title == "FetchAll-B-\(uniqueSuffix)" }))
        #expect(vm.allTasks.contains(where: { $0.title == "FetchAll-C-\(uniqueSuffix)" }))
    }
}
