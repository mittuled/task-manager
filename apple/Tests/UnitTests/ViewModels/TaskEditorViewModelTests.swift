import Testing
import CoreData
@testable import TaskManagerShared

// T072: RED phase tests for TaskEditorViewModel — create, edit, validate, toggle type, history
// TaskEditorViewModel does NOT exist yet; these tests must fail to compile.

@Suite("TaskEditorViewModel Tests", .serialized)
struct TaskEditorViewModelTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeInbox() -> TMProject {
        TMProject.createInbox(in: controller.viewContext)
    }

    // MARK: - Tests

    @Test("Creating a task with valid title succeeds")
    func createTaskWithValidTitleSucceeds() async throws {
        let inbox = makeInbox()
        try controller.viewContext.save()

        let vm = TaskEditorViewModel(context: controller.viewContext)
        vm.title = "Buy groceries"

        try vm.save()

        // Verify a TMTask was created in the context
        let request = NSFetchRequest<TMTask>(entityName: "TMTask")
        request.predicate = NSPredicate(format: "title == %@", "Buy groceries")
        let tasks = try controller.viewContext.fetch(request)
        #expect(tasks.count == 1)
        #expect(tasks.first?.title == "Buy groceries")
    }

    @Test("Creating a task with empty title fails validation")
    func createTaskWithEmptyTitleFailsValidation() async throws {
        let _ = makeInbox()
        try controller.viewContext.save()

        let vm = TaskEditorViewModel(context: controller.viewContext)
        vm.title = ""

        #expect(throws: TaskValidationError.self) {
            try vm.save()
        }
    }

    @Test("Editing task title updates the task")
    func editingTitleUpdatesTask() async throws {
        let inbox = makeInbox()
        let task = TMTask.create(in: controller.viewContext, title: "Old Title", project: inbox)
        try controller.viewContext.save()

        let vm = TaskEditorViewModel(context: controller.viewContext, task: task)
        #expect(vm.title == "Old Title")

        vm.title = "New Title"
        try vm.save()

        #expect(task.title == "New Title")
    }

    @Test("Toggling item type between Task and Note")
    func toggleItemTypeBetweenTaskAndNote() async throws {
        let _ = makeInbox()
        try controller.viewContext.save()

        let vm = TaskEditorViewModel(context: controller.viewContext)
        #expect(vm.itemType == .task)

        vm.itemType = .note

        #expect(vm.itemType == .note)

        vm.title = "A Note"
        try vm.save()

        let request = NSFetchRequest<TMTask>(entityName: "TMTask")
        request.predicate = NSPredicate(format: "title == %@", "A Note")
        let results = try controller.viewContext.fetch(request)
        let created = try #require(results.first)
        #expect(created.itemTypeValue == .note)
    }

    @Test("Saving records history entries via TaskHistoryService")
    func savingRecordsHistoryEntries() async throws {
        let inbox = makeInbox()
        let task = TMTask.create(in: controller.viewContext, title: "Track Me", project: inbox)
        try controller.viewContext.save()

        let vm = TaskEditorViewModel(context: controller.viewContext, task: task)
        vm.title = "Tracked Title"
        try vm.save()

        let historyEntries = task.history as? Set<TMTaskHistory> ?? []
        #expect(!historyEntries.isEmpty)

        let titleEntry = historyEntries.first { $0.fieldChanged == "title" }
        #expect(titleEntry != nil)
        #expect(titleEntry?.oldValue == "Track Me")
        #expect(titleEntry?.newValue == "Tracked Title")
    }

    @Test("New task defaults to Inbox project")
    func newTaskDefaultsToInboxProject() async throws {
        let inbox = makeInbox()
        let _ = TMProject.create(in: controller.viewContext, name: "Work")
        try controller.viewContext.save()

        let vm = TaskEditorViewModel(context: controller.viewContext)
        vm.title = "Inbox Task"
        try vm.save()

        let request = NSFetchRequest<TMTask>(entityName: "TMTask")
        request.predicate = NSPredicate(format: "title == %@", "Inbox Task")
        let tasks = try controller.viewContext.fetch(request)
        let created = try #require(tasks.first)
        #expect(created.project?.isInbox == true)
        #expect(created.project?.name == "Inbox")
    }
}
