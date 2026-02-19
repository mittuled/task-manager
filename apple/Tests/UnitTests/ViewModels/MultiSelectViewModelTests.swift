import Testing
import CoreData
@testable import TaskManagerShared

// T224: RED phase tests for MultiSelectViewModel — toggle, clear, bulk ops
// MultiSelectViewModel does NOT exist yet; these tests must fail to compile.

@Suite("MultiSelectViewModel Tests", .serialized)
struct MultiSelectViewModelTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "TestProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeTask(title: String = "TestTask", project: TMProject) -> TMTask {
        TMTask.create(in: controller.viewContext, title: "\(title)-\(UUID().uuidString.prefix(8))", project: project)
    }

    // MARK: - Tests

    @Test("toggleSelection adds task ID to selection set")
    func toggleSelection() throws {
        let vm = MultiSelectViewModel(context: controller.viewContext)
        let taskID = UUID()

        vm.toggleSelection(taskID)

        #expect(vm.selectedTaskIDs.contains(taskID))
    }

    @Test("toggleSelectionDeselects removes already-selected task ID")
    func toggleSelectionDeselects() throws {
        let vm = MultiSelectViewModel(context: controller.viewContext)
        let taskID = UUID()

        vm.toggleSelection(taskID)
        #expect(vm.selectedTaskIDs.contains(taskID))

        vm.toggleSelection(taskID)
        #expect(!vm.selectedTaskIDs.contains(taskID))
    }

    @Test("clearSelection empties selection set")
    func clearSelection() throws {
        let vm = MultiSelectViewModel(context: controller.viewContext)
        vm.toggleSelection(UUID())
        vm.toggleSelection(UUID())
        vm.toggleSelection(UUID())

        #expect(vm.selectionCount == 3)

        vm.clearSelection()

        #expect(vm.selectionCount == 0)
        #expect(vm.selectedTaskIDs.isEmpty)
    }

    @Test("selectionCount returns number of selected items")
    func selectionCount() throws {
        let vm = MultiSelectViewModel(context: controller.viewContext)

        #expect(vm.selectionCount == 0)

        vm.toggleSelection(UUID())
        #expect(vm.selectionCount == 1)

        vm.toggleSelection(UUID())
        #expect(vm.selectionCount == 2)
    }

    @Test("bulkComplete marks all selected tasks as completed")
    func bulkComplete() throws {
        let project = makeProject(name: "BulkComp")
        let task1 = makeTask(title: "Bulk1", project: project)
        let task2 = makeTask(title: "Bulk2", project: project)
        let task3 = makeTask(title: "Bulk3", project: project)
        try controller.viewContext.save()

        let vm = MultiSelectViewModel(context: controller.viewContext)
        vm.bulkComplete(tasks: [task1, task2, task3])

        #expect(task1.isCompleted == true)
        #expect(task2.isCompleted == true)
        #expect(task3.isCompleted == true)
        #expect(task1.completedAt != nil)
    }

    @Test("bulkDelete deletes all selected tasks")
    func bulkDelete() throws {
        let project = makeProject(name: "BulkDel")
        let task1 = makeTask(title: "Del1", project: project)
        let task2 = makeTask(title: "Del2", project: project)
        try controller.viewContext.save()

        let vm = MultiSelectViewModel(context: controller.viewContext)
        vm.bulkDelete(tasks: [task1, task2])

        #expect(task1.isDeleted)
        #expect(task2.isDeleted)
    }

    @Test("bulkMoveToProject moves all selected tasks to target project")
    func bulkMoveToProject() throws {
        let sourceProject = makeProject(name: "BulkSrc")
        let targetProject = makeProject(name: "BulkTgt")
        let task1 = makeTask(title: "Move1", project: sourceProject)
        let task2 = makeTask(title: "Move2", project: sourceProject)
        try controller.viewContext.save()

        let vm = MultiSelectViewModel(context: controller.viewContext)
        vm.bulkMove(tasks: [task1, task2], to: targetProject)

        #expect(task1.project == targetProject)
        #expect(task2.project == targetProject)
    }
}
