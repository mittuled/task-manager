import Testing
import CoreData
@testable import TaskManagerShared

// T150: RED phase tests for SortViewModel — sort by name, dueDate, priority, dateAdded, custom
// SortViewModel does NOT exist yet; these tests must fail to compile.

@Suite("SortViewModel Tests", .serialized)
struct SortViewModelTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "TestProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeTask(title: String, project: TMProject) -> TMTask {
        TMTask.create(in: controller.viewContext, title: title, project: project)
    }

    // MARK: - Tests

    @Test("Sort by name ascending returns alphabetical order")
    func sortByNameAscending() async throws {
        let project = makeProject(name: "SortName")
        let taskC = makeTask(title: "Charlie", project: project)
        let taskA = makeTask(title: "Alpha", project: project)
        let taskB = makeTask(title: "Bravo", project: project)
        try controller.viewContext.save()

        let vm = SortViewModel(context: controller.viewContext)
        vm.sortOption = .name
        vm.sortDirection = .ascending

        let sorted = vm.sortTasks([taskC, taskA, taskB])

        #expect(sorted[0].title == "Alpha")
        #expect(sorted[1].title == "Bravo")
        #expect(sorted[2].title == "Charlie")
    }

    @Test("Sort by name descending returns reverse alphabetical order")
    func sortByNameDescending() async throws {
        let project = makeProject(name: "SortNameDesc")
        let taskC = makeTask(title: "Charlie", project: project)
        let taskA = makeTask(title: "Alpha", project: project)
        let taskB = makeTask(title: "Bravo", project: project)
        try controller.viewContext.save()

        let vm = SortViewModel(context: controller.viewContext)
        vm.sortOption = .name
        vm.sortDirection = .descending

        let sorted = vm.sortTasks([taskC, taskA, taskB])

        #expect(sorted[0].title == "Charlie")
        #expect(sorted[1].title == "Bravo")
        #expect(sorted[2].title == "Alpha")
    }

    @Test("Sort by dueDate ascending puts earliest first, nil dates at end")
    func sortByDueDateAscending() async throws {
        let project = makeProject(name: "SortDueDate")
        let taskEarly = makeTask(title: "Early", project: project)
        taskEarly.dueDate = Date(timeIntervalSince1970: 1_000_000)

        let taskLate = makeTask(title: "Late", project: project)
        taskLate.dueDate = Date(timeIntervalSince1970: 2_000_000)

        let taskNone = makeTask(title: "NoDue", project: project)
        taskNone.dueDate = nil

        try controller.viewContext.save()

        let vm = SortViewModel(context: controller.viewContext)
        vm.sortOption = .dueDate
        vm.sortDirection = .ascending

        let sorted = vm.sortTasks([taskNone, taskLate, taskEarly])

        #expect(sorted[0].title == "Early")
        #expect(sorted[1].title == "Late")
        #expect(sorted[2].title == "NoDue")
    }

    @Test("Sort by priority ascending puts high (1) before low (3)")
    func sortByPriorityAscending() async throws {
        let project = makeProject(name: "SortPriority")
        let taskLow = makeTask(title: "LowPri", project: project)
        taskLow.priorityValue = .low

        let taskHigh = makeTask(title: "HighPri", project: project)
        taskHigh.priorityValue = .high

        let taskMed = makeTask(title: "MedPri", project: project)
        taskMed.priorityValue = .medium

        try controller.viewContext.save()

        let vm = SortViewModel(context: controller.viewContext)
        vm.sortOption = .priority
        vm.sortDirection = .ascending

        let sorted = vm.sortTasks([taskLow, taskHigh, taskMed])

        #expect(sorted[0].title == "HighPri")
        #expect(sorted[1].title == "MedPri")
        #expect(sorted[2].title == "LowPri")
    }

    @Test("Sort by dateAdded ascending puts oldest first")
    func sortByDateAddedAscending() async throws {
        let project = makeProject(name: "SortDateAdded")
        let taskOld = makeTask(title: "Oldest", project: project)
        taskOld.createdAt = Date(timeIntervalSince1970: 1_000_000)

        let taskNew = makeTask(title: "Newest", project: project)
        taskNew.createdAt = Date(timeIntervalSince1970: 3_000_000)

        let taskMid = makeTask(title: "Middle", project: project)
        taskMid.createdAt = Date(timeIntervalSince1970: 2_000_000)

        try controller.viewContext.save()

        let vm = SortViewModel(context: controller.viewContext)
        vm.sortOption = .dateAdded
        vm.sortDirection = .ascending

        let sorted = vm.sortTasks([taskNew, taskOld, taskMid])

        #expect(sorted[0].title == "Oldest")
        #expect(sorted[1].title == "Middle")
        #expect(sorted[2].title == "Newest")
    }

    @Test("Sort by custom uses sortOrder field")
    func sortByCustomUsesSortOrder() async throws {
        let project = makeProject(name: "SortCustom")
        let taskA = makeTask(title: "TaskA", project: project)
        taskA.sortOrder = 3

        let taskB = makeTask(title: "TaskB", project: project)
        taskB.sortOrder = 1

        let taskC = makeTask(title: "TaskC", project: project)
        taskC.sortOrder = 2

        try controller.viewContext.save()

        let vm = SortViewModel(context: controller.viewContext)
        vm.sortOption = .custom
        vm.sortDirection = .ascending

        let sorted = vm.sortTasks([taskA, taskB, taskC])

        #expect(sorted[0].title == "TaskB")
        #expect(sorted[1].title == "TaskC")
        #expect(sorted[2].title == "TaskA")
    }
}
