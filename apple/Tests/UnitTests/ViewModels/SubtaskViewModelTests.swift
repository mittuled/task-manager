import Testing
import CoreData
@testable import TaskManagerShared

// T163: RED phase tests for SubtaskViewModel — sub-task CRUD, progress, nesting guard
// SubtaskViewModel does NOT exist yet; these tests must fail to compile.

@Suite("SubtaskViewModel Tests", .serialized)
struct SubtaskViewModelTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "SubtaskProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeParentTask(title: String = "Parent Task", project: TMProject? = nil) -> TMTask {
        let proj = project ?? makeProject()
        let task = TMTask.create(in: controller.viewContext, title: title, project: proj)
        try? controller.viewContext.save()
        return task
    }

    // MARK: - Tests

    @Test("addSubtask creates a subtask with parentTask set to the parent")
    func addSubtaskSetsParentTask() async throws {
        let project = makeProject(name: "AddSubtask")
        let parent = makeParentTask(title: "Parent", project: project)

        // SubtaskViewModel does NOT exist yet — this will fail to compile
        let vm = SubtaskViewModel(context: controller.viewContext, parentTask: parent)
        let subtask = vm.addSubtask(title: "Child Task")

        #expect(subtask.parentTask == parent)
        #expect(subtask.title == "Child Task")
        #expect(parent.subTasks?.contains(subtask) == true)
    }

    @Test("fetchSubtasks returns only subtasks of this parent")
    func fetchSubtasksReturnsOnlyMatchingParent() async throws {
        let project = makeProject(name: "FetchSub")
        let parent1 = makeParentTask(title: "Parent 1", project: project)
        let parent2 = makeParentTask(title: "Parent 2", project: project)

        // SubtaskViewModel does NOT exist yet — this will fail to compile
        let vm1 = SubtaskViewModel(context: controller.viewContext, parentTask: parent1)
        let vm2 = SubtaskViewModel(context: controller.viewContext, parentTask: parent2)

        _ = vm1.addSubtask(title: "Child of P1 - A")
        _ = vm1.addSubtask(title: "Child of P1 - B")
        _ = vm2.addSubtask(title: "Child of P2 - A")

        vm1.fetchSubtasks()
        vm2.fetchSubtasks()

        #expect(vm1.subtasks.count == 2)
        #expect(vm2.subtasks.count == 1)
        #expect(vm1.subtasks.allSatisfy { $0.parentTask == parent1 })
        #expect(vm2.subtasks.allSatisfy { $0.parentTask == parent2 })
    }

    @Test("removeSubtask deletes the subtask")
    func removeSubtaskDeletesIt() async throws {
        let project = makeProject(name: "RemoveSub")
        let parent = makeParentTask(title: "Parent", project: project)

        // SubtaskViewModel does NOT exist yet — this will fail to compile
        let vm = SubtaskViewModel(context: controller.viewContext, parentTask: parent)
        let subtask = vm.addSubtask(title: "To Remove")
        vm.fetchSubtasks()
        #expect(vm.subtasks.count == 1)

        vm.removeSubtask(subtask)
        vm.fetchSubtasks()

        #expect(vm.subtasks.count == 0)
    }

    @Test("toggleComplete toggles a subtask's isCompleted")
    func toggleCompleteTogglesSubtask() async throws {
        let project = makeProject(name: "ToggleSub")
        let parent = makeParentTask(title: "Parent", project: project)

        // SubtaskViewModel does NOT exist yet — this will fail to compile
        let vm = SubtaskViewModel(context: controller.viewContext, parentTask: parent)
        let subtask = vm.addSubtask(title: "Toggle Me")

        #expect(subtask.isCompleted == false)

        vm.toggleComplete(subtask)

        #expect(subtask.isCompleted == true)
        #expect(subtask.completedAt != nil)

        vm.toggleComplete(subtask)

        #expect(subtask.isCompleted == false)
        #expect(subtask.completedAt == nil)
    }

    @Test("progress returns correct completed and total counts")
    func progressReturnsCorrectCounts() async throws {
        let project = makeProject(name: "Progress")
        let parent = makeParentTask(title: "Parent", project: project)

        // SubtaskViewModel does NOT exist yet — this will fail to compile
        let vm = SubtaskViewModel(context: controller.viewContext, parentTask: parent)
        let sub1 = vm.addSubtask(title: "Sub 1")
        _ = vm.addSubtask(title: "Sub 2")
        _ = vm.addSubtask(title: "Sub 3")
        vm.fetchSubtasks()

        vm.toggleComplete(sub1)

        let progress = vm.progress
        #expect(progress.completed == 1)
        #expect(progress.total == 3)
    }

    @Test("canAddSubtask returns true for a top-level task")
    func canAddSubtaskReturnsTrueForTopLevel() async throws {
        let project = makeProject(name: "CanAddTop")
        let topLevelTask = makeParentTask(title: "Top Level", project: project)

        // SubtaskViewModel does NOT exist yet — this will fail to compile
        let vm = SubtaskViewModel(context: controller.viewContext, parentTask: topLevelTask)

        #expect(vm.canAddSubtask(to: topLevelTask) == true)
    }

    @Test("canAddSubtask returns false for a task that already has a parentTask")
    func canAddSubtaskReturnsFalseForNested() async throws {
        let project = makeProject(name: "CanAddNested")
        let parent = makeParentTask(title: "Parent", project: project)

        // SubtaskViewModel does NOT exist yet — this will fail to compile
        let vm = SubtaskViewModel(context: controller.viewContext, parentTask: parent)
        let subtask = vm.addSubtask(title: "Already a child")

        // subtask already has a parentTask, so nesting further should be prevented
        #expect(vm.canAddSubtask(to: subtask) == false)
    }
}
