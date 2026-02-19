import Testing
import CoreData
@testable import TaskManagerShared

// T137: RED phase tests for LabelViewModel — create, fetch, update, delete, assign/remove label, task count, toggle public
// LabelViewModel does NOT exist yet; these tests must fail to compile.

@Suite("LabelViewModel Tests", .serialized)
struct LabelViewModelTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "TestProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeTask(title: String, project: TMProject? = nil) -> TMTask {
        let task = TMTask.create(in: controller.viewContext, title: title, project: project)
        try? controller.viewContext.save()
        return task
    }

    // MARK: - Tests

    @Test("createLabel creates a label with correct name and colorHex")
    func createLabelWithCorrectProperties() async throws {
        let vm = LabelViewModel(context: controller.viewContext)

        let label = vm.createLabel(name: "Urgent", colorHex: "#FF0000")

        #expect(label.name == "Urgent")
        #expect(label.colorHex == "#FF0000")
        #expect(label.id != nil)
    }

    @Test("fetchLabels returns all labels")
    func fetchLabelsReturnsAll() async throws {
        let vm = LabelViewModel(context: controller.viewContext)

        let uniqueSuffix = UUID().uuidString.prefix(8)
        _ = vm.createLabel(name: "Label-A-\(uniqueSuffix)", colorHex: "#AA0000")
        _ = vm.createLabel(name: "Label-B-\(uniqueSuffix)", colorHex: "#BB0000")
        _ = vm.createLabel(name: "Label-C-\(uniqueSuffix)", colorHex: "#CC0000")

        vm.fetchLabels()

        #expect(vm.labels.count >= 3)
        #expect(vm.labels.contains(where: { $0.name == "Label-A-\(uniqueSuffix)" }))
        #expect(vm.labels.contains(where: { $0.name == "Label-B-\(uniqueSuffix)" }))
        #expect(vm.labels.contains(where: { $0.name == "Label-C-\(uniqueSuffix)" }))
    }

    @Test("updateLabel changes name and colorHex")
    func updateLabelChangesProperties() async throws {
        let vm = LabelViewModel(context: controller.viewContext)

        let label = vm.createLabel(name: "OldName", colorHex: "#000000")
        vm.updateLabel(label, name: "NewName", colorHex: "#FFFFFF")

        #expect(label.name == "NewName")
        #expect(label.colorHex == "#FFFFFF")
    }

    @Test("deleteLabel removes the label")
    func deleteLabelRemovesIt() async throws {
        let vm = LabelViewModel(context: controller.viewContext)

        let uniqueName = "ToDelete-\(UUID().uuidString.prefix(8))"
        let label = vm.createLabel(name: uniqueName, colorHex: "#FF0000")
        vm.fetchLabels()
        #expect(vm.labels.contains(where: { $0.name == uniqueName }))

        vm.deleteLabel(label)
        vm.fetchLabels()

        #expect(!vm.labels.contains(where: { $0.name == uniqueName }))
    }

    @Test("assignLabel links a label to a task")
    func assignLabelLinksToTask() async throws {
        let vm = LabelViewModel(context: controller.viewContext)
        let project = makeProject(name: "AssignLabel")
        let task = makeTask(title: "LabelTask-\(UUID().uuidString.prefix(8))", project: project)
        let label = vm.createLabel(name: "Feature-\(UUID().uuidString.prefix(8))", colorHex: "#00FF00")

        vm.assignLabel(label, to: task)

        let taskLabels = task.taskLabels as? Set<TMTaskLabel> ?? []
        #expect(taskLabels.contains(where: { $0.label == label }))
    }

    @Test("removeLabel unlinks a label from a task")
    func removeLabelUnlinksFromTask() async throws {
        let vm = LabelViewModel(context: controller.viewContext)
        let project = makeProject(name: "RemoveLabel")
        let task = makeTask(title: "UnlinkTask-\(UUID().uuidString.prefix(8))", project: project)
        let label = vm.createLabel(name: "Bug-\(UUID().uuidString.prefix(8))", colorHex: "#FF0000")

        vm.assignLabel(label, to: task)
        let taskLabelsBefore = task.taskLabels as? Set<TMTaskLabel> ?? []
        #expect(taskLabelsBefore.contains(where: { $0.label == label }))

        vm.removeLabel(label, from: task)

        let taskLabelsAfter = task.taskLabels as? Set<TMTaskLabel> ?? []
        #expect(!taskLabelsAfter.contains(where: { $0.label == label }))
    }

    @Test("taskCount returns correct count of tasks with that label")
    func taskCountReturnsCorrectCount() async throws {
        let vm = LabelViewModel(context: controller.viewContext)
        let project = makeProject(name: "TaskCount")
        let label = vm.createLabel(name: "Count-\(UUID().uuidString.prefix(8))", colorHex: "#0000FF")

        let task1 = makeTask(title: "CountTask1-\(UUID().uuidString.prefix(8))", project: project)
        let task2 = makeTask(title: "CountTask2-\(UUID().uuidString.prefix(8))", project: project)
        _ = makeTask(title: "CountTask3-\(UUID().uuidString.prefix(8))", project: project) // not assigned

        vm.assignLabel(label, to: task1)
        vm.assignLabel(label, to: task2)

        let count = vm.taskCount(for: label)
        #expect(count == 2)
    }

    @Test("togglePublic changes isPublic flag")
    func togglePublicChangesFlag() async throws {
        let vm = LabelViewModel(context: controller.viewContext)

        let label = vm.createLabel(name: "Public-\(UUID().uuidString.prefix(8))", colorHex: "#00FFFF")
        #expect(label.isPublic == false)

        vm.togglePublic(label)

        #expect(label.isPublic == true)

        vm.togglePublic(label)

        #expect(label.isPublic == false)
    }
}
