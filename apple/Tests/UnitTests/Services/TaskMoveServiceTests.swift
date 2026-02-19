import Testing
import CoreData
@testable import TaskManagerShared

// T092: RED phase tests for TaskMoveService — move tasks between projects and sections
// TaskMoveService does NOT exist yet; these tests must fail to compile.

@Suite("TaskMoveService Tests", .serialized)
struct TaskMoveServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    /// Create a unique project for test isolation on the shared in-memory store.
    private func makeProject(name: String = "TestProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeSection(name: String = "TestSection", project: TMProject) -> TMSection {
        TMSection.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))", project: project)
    }

    private func makeTask(title: String = "TestTask", project: TMProject) -> TMTask {
        TMTask.create(in: controller.viewContext, title: "\(title)-\(UUID().uuidString.prefix(8))", project: project)
    }

    // MARK: - Tests

    @Test("Moving a task to a different project updates the project reference")
    func moveTaskToDifferentProjectUpdatesReference() async throws {
        let sourceProject = makeProject(name: "Source")
        let targetProject = makeProject(name: "Target")
        let task = makeTask(title: "Movable", project: sourceProject)
        try controller.viewContext.save()

        let service = TaskMoveService(context: controller.viewContext)
        try service.moveTask(task, toProject: targetProject, section: nil)

        #expect(task.project == targetProject)
        #expect(task.project != sourceProject)
    }

    @Test("Moving a task to a section within the same project updates the section reference")
    func moveTaskToSectionWithinSameProject() async throws {
        let project = makeProject(name: "SameProj")
        let section = makeSection(name: "TargetSection", project: project)
        let task = makeTask(title: "SectionMove", project: project)
        try controller.viewContext.save()

        let service = TaskMoveService(context: controller.viewContext)
        try service.moveTask(task, toProject: project, section: section)

        #expect(task.section == section)
        #expect(task.project == project)
    }

    @Test("Moving a task to a different project and section updates both references")
    func moveTaskToDifferentProjectAndSection() async throws {
        let sourceProject = makeProject(name: "SourcePS")
        let targetProject = makeProject(name: "TargetPS")
        let targetSection = makeSection(name: "TargetSec", project: targetProject)
        let task = makeTask(title: "FullMove", project: sourceProject)
        try controller.viewContext.save()

        let service = TaskMoveService(context: controller.viewContext)
        try service.moveTask(task, toProject: targetProject, section: targetSection)

        #expect(task.project == targetProject)
        #expect(task.section == targetSection)
    }

    @Test("SortOrder is set to highest plus one after move")
    func sortOrderUpdatedAfterMove() async throws {
        let sourceProject = makeProject(name: "SortSource")
        let targetProject = makeProject(name: "SortTarget")

        // Create existing tasks in target project with known sortOrder values
        let existingTask1 = makeTask(title: "Existing1", project: targetProject)
        existingTask1.sortOrder = 0
        let existingTask2 = makeTask(title: "Existing2", project: targetProject)
        existingTask2.sortOrder = 5
        let existingTask3 = makeTask(title: "Existing3", project: targetProject)
        existingTask3.sortOrder = 10

        let taskToMove = makeTask(title: "MovingTask", project: sourceProject)
        taskToMove.sortOrder = 2
        try controller.viewContext.save()

        let service = TaskMoveService(context: controller.viewContext)
        try service.moveTask(taskToMove, toProject: targetProject, section: nil)

        // Should be appended after the highest sortOrder (10) in target project
        #expect(taskToMove.sortOrder == 11)
    }

    @Test("Moving a task creates an Activity entry logging the move")
    func moveCreatesActivityEntry() async throws {
        let sourceProject = makeProject(name: "ActivitySource")
        let targetProject = makeProject(name: "ActivityTarget")
        let task = makeTask(title: "ActivityMove", project: sourceProject)
        try controller.viewContext.save()

        let service = TaskMoveService(context: controller.viewContext)
        try service.moveTask(task, toProject: targetProject, section: nil)

        // Fetch Activity entries for the target project
        let request = NSFetchRequest<TMActivity>(entityName: "TMActivity")
        request.predicate = NSPredicate(format: "project == %@ AND actionType == %@", targetProject, "task_moved")
        let activities = try controller.viewContext.fetch(request)

        #expect(!activities.isEmpty)
        let moveActivity = try #require(activities.first)
        #expect(moveActivity.targetType == "task")
        #expect(moveActivity.targetID == task.id?.uuidString)
    }
}
