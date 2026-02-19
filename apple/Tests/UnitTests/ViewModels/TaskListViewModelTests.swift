import Testing
import CoreData
@testable import TaskManagerShared

// T071: RED phase tests for TaskListViewModel — fetch, sort, filter, toggle, delete
// TaskListViewModel does NOT exist yet; these tests must fail to compile.

@Suite("TaskListViewModel Tests", .serialized)
struct TaskListViewModelTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    /// Create a unique project for test isolation on the shared in-memory store.
    private func makeProject(name: String = "TestProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeInbox() -> TMProject {
        TMProject.createInbox(in: controller.viewContext)
    }

    private func seedTasks(count: Int, project: TMProject? = nil) {
        for i in 0..<count {
            TMTask.create(
                in: controller.viewContext,
                title: "Task \(i)",
                project: project
            )
        }
        try? controller.viewContext.save()
    }

    // MARK: - Tests

    @Test("Fetching all tasks returns correct count")
    func fetchAllTasksReturnsCorrectCount() async throws {
        let project = makeProject(name: "FetchTest")
        seedTasks(count: 5, project: project)

        let vm = TaskListViewModel(context: controller.viewContext)
        vm.filterByProject(project)

        #expect(vm.tasks.count == 5)
    }

    @Test("Filtering tasks by project returns only matching tasks")
    func filterByProjectReturnsMatching() async throws {
        let inbox = makeProject(name: "FilterInbox")
        let work = makeProject(name: "FilterWork")
        seedTasks(count: 3, project: inbox)
        seedTasks(count: 2, project: work)

        let vm = TaskListViewModel(context: controller.viewContext)
        vm.filterByProject(work)

        #expect(vm.tasks.count == 2)
        #expect(vm.tasks.allSatisfy { $0.project == work })
    }

    @Test("Sorting tasks by priority orders high before low")
    func sortByPriorityOrdersHighFirst() async throws {
        let project = makeProject(name: "SortPriority")
        let taskLow = TMTask.create(in: controller.viewContext, title: "Low", project: project)
        taskLow.priorityValue = .low
        let taskHigh = TMTask.create(in: controller.viewContext, title: "High", project: project)
        taskHigh.priorityValue = .high
        let taskMed = TMTask.create(in: controller.viewContext, title: "Medium", project: project)
        taskMed.priorityValue = .medium
        try controller.viewContext.save()

        let vm = TaskListViewModel(context: controller.viewContext)
        vm.sortOption = .priority
        vm.sortDirection = .ascending
        vm.filterByProject(project)

        #expect(vm.tasks.first?.title == "High")
        #expect(vm.tasks.last?.title == "Low")
    }

    @Test("Sorting tasks by due date orders earliest first")
    func sortByDueDateOrdersEarliestFirst() async throws {
        let project = makeProject(name: "SortDate")
        let taskLater = TMTask.create(in: controller.viewContext, title: "Later", project: project)
        taskLater.dueDate = Date(timeIntervalSinceNow: 86400 * 7) // 1 week
        let taskSooner = TMTask.create(in: controller.viewContext, title: "Sooner", project: project)
        taskSooner.dueDate = Date(timeIntervalSinceNow: 86400) // 1 day
        let taskNoDue = TMTask.create(in: controller.viewContext, title: "No Due", project: project)
        try controller.viewContext.save()

        let vm = TaskListViewModel(context: controller.viewContext)
        vm.sortOption = .dueDate
        vm.sortDirection = .ascending
        vm.filterByProject(project)

        #expect(vm.tasks.first?.title == "Sooner")
    }

    @Test("Toggling task completion marks task complete")
    func toggleCompletionMarksTaskComplete() async throws {
        let project = makeProject(name: "Toggle")
        let task = TMTask.create(in: controller.viewContext, title: "Toggle Me", project: project)
        try controller.viewContext.save()

        let vm = TaskListViewModel(context: controller.viewContext)
        vm.filterByProject(project)

        #expect(task.isCompleted == false)

        vm.toggleCompletion(for: task)

        #expect(task.isCompleted == true)
        #expect(task.completedAt != nil)
    }

    @Test("Toggling completion for Note type does nothing")
    func toggleCompletionForNoteTypeDoesNothing() async throws {
        let project = makeProject(name: "NoteToggle")
        let note = TMTask.create(in: controller.viewContext, title: "A Note", project: project)
        note.itemTypeValue = .note
        try controller.viewContext.save()

        let vm = TaskListViewModel(context: controller.viewContext)
        vm.filterByProject(project)

        vm.toggleCompletion(for: note)

        #expect(note.isCompleted == false)
        #expect(note.completedAt == nil)
    }

    @Test("Deleting a task removes it from the list")
    func deleteTaskRemovesFromList() async throws {
        let project = makeProject(name: "Delete")
        seedTasks(count: 3, project: project)

        let vm = TaskListViewModel(context: controller.viewContext)
        vm.filterByProject(project)
        #expect(vm.tasks.count == 3)

        let taskToDelete = try #require(vm.tasks.first)
        vm.deleteTask(taskToDelete)

        #expect(vm.tasks.count == 2)
    }
}
