import Testing
import CoreData
@testable import TaskManagerShared

// T193: RED phase tests for DragDropService — drag and drop reorder + move operations

@Suite("DragDropService Tests", .serialized)
struct DragDropServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "TestProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeSection(name: String = "TestSection", project: TMProject) -> TMSection {
        TMSection.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))", project: project)
    }

    private func makeTask(title: String = "TestTask", project: TMProject, sortOrder: Double = 0) -> TMTask {
        let task = TMTask.create(in: controller.viewContext, title: "\(title)-\(UUID().uuidString.prefix(8))", project: project)
        task.sortOrder = sortOrder
        return task
    }

    // MARK: - Tests

    @Test("Reorder within list moves task from index 2 to index 0 with recalculated sortOrders")
    func reorderWithinList() throws {
        let project = makeProject(name: "ReorderProj")
        let task0 = makeTask(title: "First", project: project, sortOrder: 1.0)
        let task1 = makeTask(title: "Second", project: project, sortOrder: 2.0)
        let task2 = makeTask(title: "Third", project: project, sortOrder: 3.0)
        try controller.viewContext.save()

        let service = DragDropService(context: controller.viewContext)
        // Move task2 (index 2) to index 0 (beginning)
        service.reorder(task: task2, to: 0, in: [task0, task1, task2])

        // task2 should now have sortOrder less than task0's original 1.0
        #expect(task2.sortOrder < task0.sortOrder)
    }

    @Test("Midpoint algorithm calculates average sortOrder between two items")
    func midpointAlgorithm() throws {
        let project = makeProject(name: "MidpointProj")
        let task0 = makeTask(title: "Low", project: project, sortOrder: 1.0)
        let task1 = makeTask(title: "Mover", project: project, sortOrder: 5.0)
        let task2 = makeTask(title: "High", project: project, sortOrder: 3.0)
        try controller.viewContext.save()

        let service = DragDropService(context: controller.viewContext)
        // Move task1 to index 1 (between task0 at 1.0 and task2 at 3.0)
        service.reorder(task: task1, to: 1, in: [task0, task2, task1])

        // Should be midpoint of 1.0 and 3.0 = 2.0
        #expect(task1.sortOrder == 2.0)
    }

    @Test("Move to beginning sets sortOrder less than the current first item")
    func moveToBeginning() throws {
        let project = makeProject(name: "BeginProj")
        let task0 = makeTask(title: "First", project: project, sortOrder: 5.0)
        let task1 = makeTask(title: "Second", project: project, sortOrder: 10.0)
        let task2 = makeTask(title: "Mover", project: project, sortOrder: 15.0)
        try controller.viewContext.save()

        let service = DragDropService(context: controller.viewContext)
        service.reorder(task: task2, to: 0, in: [task0, task1, task2])

        // Should be firstItem.sortOrder - 1.0 = 5.0 - 1.0 = 4.0
        #expect(task2.sortOrder == 4.0)
        #expect(task2.sortOrder < task0.sortOrder)
    }

    @Test("Move to end sets sortOrder greater than the current last item")
    func moveToEnd() throws {
        let project = makeProject(name: "EndProj")
        let task0 = makeTask(title: "Mover", project: project, sortOrder: 1.0)
        let task1 = makeTask(title: "Second", project: project, sortOrder: 5.0)
        let task2 = makeTask(title: "Last", project: project, sortOrder: 10.0)
        try controller.viewContext.save()

        let service = DragDropService(context: controller.viewContext)
        service.reorder(task: task0, to: 2, in: [task0, task1, task2])

        // Should be lastItem.sortOrder + 1.0 = 10.0 + 1.0 = 11.0
        #expect(task0.sortOrder == 11.0)
        #expect(task0.sortOrder > task2.sortOrder)
    }

    @Test("Move between sections updates task.section to the target section")
    func moveBetweenSections() throws {
        let project = makeProject(name: "SectionProj")
        let sectionA = makeSection(name: "SectionA", project: project)
        let sectionB = makeSection(name: "SectionB", project: project)

        let existingInB = makeTask(title: "ExistingB", project: project, sortOrder: 1.0)
        existingInB.section = sectionB

        let task = makeTask(title: "Mover", project: project, sortOrder: 0.0)
        task.section = sectionA
        try controller.viewContext.save()

        let service = DragDropService(context: controller.viewContext)
        service.moveToSection(task: task, section: sectionB, at: 0, in: [existingInB])

        #expect(task.section == sectionB)
        #expect(task.section != sectionA)
        // Placed at beginning, so sortOrder < existingInB
        #expect(task.sortOrder < existingInB.sortOrder)
    }

    @Test("Move between projects updates task.project to the target project")
    func moveBetweenProjects() throws {
        let projectA = makeProject(name: "ProjectA")
        let projectB = makeProject(name: "ProjectB")
        let task = makeTask(title: "Mover", project: projectA, sortOrder: 1.0)
        try controller.viewContext.save()

        let service = DragDropService(context: controller.viewContext)
        service.moveToProject(task: task, project: projectB)

        #expect(task.project == projectB)
        #expect(task.project != projectA)
    }

    @Test("Drop onto task creates subtask, but prevents if parent is already a subtask")
    func dropOntoTaskCreatesSubtask() throws {
        let project = makeProject(name: "SubtaskProj")
        let parentTask = makeTask(title: "Parent", project: project, sortOrder: 1.0)
        let childTask = makeTask(title: "Child", project: project, sortOrder: 2.0)
        let grandchildTask = makeTask(title: "Grandchild", project: project, sortOrder: 3.0)
        try controller.viewContext.save()

        let service = DragDropService(context: controller.viewContext)

        // Making childTask a subtask of parentTask should succeed
        let success = service.makeSubtask(task: childTask, of: parentTask)
        #expect(success == true)
        #expect(childTask.parentTask == parentTask)

        // Making grandchildTask a subtask of childTask should fail (childTask is already a subtask)
        let failure = service.makeSubtask(task: grandchildTask, of: childTask)
        #expect(failure == false)
        #expect(grandchildTask.parentTask == nil)
    }
}
