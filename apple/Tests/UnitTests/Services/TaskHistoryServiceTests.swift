import Testing
import CoreData
@testable import TaskManagerShared

// T070: RED phase tests for TaskHistoryService — field change detection and history recording
// TaskHistoryService does NOT exist yet; these tests must fail to compile.

@Suite("TaskHistoryService Tests", .serialized)
struct TaskHistoryServiceTests {

    let controller = PersistenceController(inMemory: true)

    // MARK: - Helpers

    private func makeInbox() -> TMProject {
        TMProject.createInbox(in: controller.viewContext)
    }

    private func makeTask(title: String = "Test Task", project: TMProject? = nil) -> TMTask {
        TMTask.create(in: controller.viewContext, title: title, project: project)
    }

    // MARK: - Tests

    @Test("Recording a title change creates a TaskHistory entry")
    func titleChangeCreatesHistoryEntry() async throws {
        let service = TaskHistoryService(context: controller.viewContext)
        let task = makeTask(title: "Original Title")
        try controller.viewContext.save()

        let snap = service.snapshot(for: task)
        task.title = "Updated Title"

        let entries = try service.recordChanges(
            for: task,
            changedByID: "user1",
            changedByName: "Test User",
            oldSnapshot: snap
        )

        #expect(entries.count == 1)
        let entry = try #require(entries.first)
        #expect(entry.fieldChanged == "title")
        #expect(entry.oldValue == "Original Title")
        #expect(entry.newValue == "Updated Title")
    }

    @Test("Recording a priority change records old and new values as strings")
    func priorityChangeRecordsStringValues() async throws {
        let service = TaskHistoryService(context: controller.viewContext)
        let task = makeTask()
        task.priorityValue = .none
        try controller.viewContext.save()

        let snap = service.snapshot(for: task)
        task.priorityValue = .high

        let entries = try service.recordChanges(
            for: task,
            changedByID: "user1",
            changedByName: "Test User",
            oldSnapshot: snap
        )

        #expect(entries.count == 1)
        let entry = try #require(entries.first)
        #expect(entry.fieldChanged == "priority")
        #expect(entry.oldValue == "4") // Priority.none rawValue
        #expect(entry.newValue == "1") // Priority.high rawValue
    }

    @Test("Multiple field changes in one save creates multiple history entries")
    func multipleFieldChangesCreateMultipleEntries() async throws {
        let service = TaskHistoryService(context: controller.viewContext)
        let task = makeTask(title: "Original")
        task.priorityValue = .none
        try controller.viewContext.save()

        let snap = service.snapshot(for: task)
        task.title = "Changed Title"
        task.priorityValue = .medium
        task.taskDescription = "Added description"

        let entries = try service.recordChanges(
            for: task,
            changedByID: "user1",
            changedByName: "Test User",
            oldSnapshot: snap
        )

        #expect(entries.count == 3)
        let changedFields = Set(entries.map { $0.fieldChanged ?? "" })
        #expect(changedFields.contains("title"))
        #expect(changedFields.contains("priority"))
        #expect(changedFields.contains("taskDescription"))
    }

    @Test("Completion status change is tracked")
    func completionStatusChangeIsTracked() async throws {
        let service = TaskHistoryService(context: controller.viewContext)
        let task = makeTask()
        task.isCompleted = false
        try controller.viewContext.save()

        let snap = service.snapshot(for: task)
        task.markComplete()

        let entries = try service.recordChanges(
            for: task,
            changedByID: "user1",
            changedByName: "Test User",
            oldSnapshot: snap
        )

        let completionEntry = entries.first { $0.fieldChanged == "isCompleted" }
        #expect(completionEntry != nil)
        #expect(completionEntry?.oldValue == "false")
        #expect(completionEntry?.newValue == "true")
    }

    @Test("No history created when no fields change")
    func noHistoryWhenNoFieldsChange() async throws {
        let service = TaskHistoryService(context: controller.viewContext)
        let task = makeTask(title: "Unchanged Task")
        try controller.viewContext.save()

        // Do not modify any fields

        let entries = try service.recordChanges(
            for: task,
            changedByID: "user1",
            changedByName: "Test User"
        )

        #expect(entries.isEmpty)
    }

    @Test("Project change is tracked with project names")
    func projectChangeTracksProjectNames() async throws {
        let service = TaskHistoryService(context: controller.viewContext)
        let inbox = makeInbox()
        let work = TMProject.create(in: controller.viewContext, name: "Work")
        let task = makeTask(title: "Movable Task", project: inbox)
        try controller.viewContext.save()

        let snap = service.snapshot(for: task)
        task.project = work

        let entries = try service.recordChanges(
            for: task,
            changedByID: "user1",
            changedByName: "Test User",
            oldSnapshot: snap
        )

        let projectEntry = entries.first { $0.fieldChanged == "project" }
        #expect(projectEntry != nil)
        #expect(projectEntry?.oldValue == "Inbox")
        #expect(projectEntry?.newValue == "Work")
    }
}
