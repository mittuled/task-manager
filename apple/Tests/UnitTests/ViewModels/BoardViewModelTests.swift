import Testing
import CoreData
@testable import TaskManagerShared

// T151: RED phase tests for BoardViewModel — fetch columns, column tasks, move card, sortOrder, viewMode
// BoardViewModel and BoardColumn do NOT exist yet; these tests must fail to compile.

@Suite("BoardViewModel Tests", .serialized)
struct BoardViewModelTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "TestProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeSection(name: String, project: TMProject, sortOrder: Double = 0) -> TMSection {
        let section = TMSection.create(in: controller.viewContext, name: name, project: project)
        section.sortOrder = sortOrder
        return section
    }

    private func makeTask(title: String, project: TMProject, section: TMSection? = nil) -> TMTask {
        let task = TMTask.create(in: controller.viewContext, title: title, project: project)
        task.section = section
        return task
    }

    // MARK: - Tests

    @Test("fetchColumns creates one column per section in the project")
    func fetchColumnsCreatesOneColumnPerSection() async throws {
        let project = makeProject(name: "BoardColumns")
        let sectionA = makeSection(name: "Todo-\(UUID().uuidString.prefix(8))", project: project, sortOrder: 0)
        let sectionB = makeSection(name: "InProgress-\(UUID().uuidString.prefix(8))", project: project, sortOrder: 1)
        let sectionC = makeSection(name: "Done-\(UUID().uuidString.prefix(8))", project: project, sortOrder: 2)
        try controller.viewContext.save()

        let vm = BoardViewModel(context: controller.viewContext, project: project)
        vm.fetchColumns()

        #expect(vm.columns.count == 3)

        let sectionIds = vm.columns.map { $0.section.id }
        #expect(sectionIds.contains(sectionA.id))
        #expect(sectionIds.contains(sectionB.id))
        #expect(sectionIds.contains(sectionC.id))
    }

    @Test("Each column contains the tasks belonging to its section")
    func columnsContainCorrectTasks() async throws {
        let project = makeProject(name: "BoardTasks")
        let sectionTodo = makeSection(name: "Todo-\(UUID().uuidString.prefix(8))", project: project, sortOrder: 0)
        let sectionDone = makeSection(name: "Done-\(UUID().uuidString.prefix(8))", project: project, sortOrder: 1)

        let task1 = makeTask(title: "Task1-\(UUID().uuidString.prefix(8))", project: project, section: sectionTodo)
        let task2 = makeTask(title: "Task2-\(UUID().uuidString.prefix(8))", project: project, section: sectionTodo)
        let task3 = makeTask(title: "Task3-\(UUID().uuidString.prefix(8))", project: project, section: sectionDone)
        try controller.viewContext.save()

        let vm = BoardViewModel(context: controller.viewContext, project: project)
        vm.fetchColumns()

        let todoColumn = vm.columns.first(where: { $0.section.id == sectionTodo.id })
        let doneColumn = vm.columns.first(where: { $0.section.id == sectionDone.id })

        #expect(todoColumn != nil)
        #expect(doneColumn != nil)
        #expect(todoColumn!.tasks.contains(where: { $0.id == task1.id }))
        #expect(todoColumn!.tasks.contains(where: { $0.id == task2.id }))
        #expect(doneColumn!.tasks.contains(where: { $0.id == task3.id }))
        #expect(todoColumn!.tasks.count == 2)
        #expect(doneColumn!.tasks.count == 1)
    }

    @Test("moveCard moves a task from one section to another")
    func moveCardMovesTaskBetweenSections() async throws {
        let project = makeProject(name: "BoardMove")
        let sectionFrom = makeSection(name: "From-\(UUID().uuidString.prefix(8))", project: project, sortOrder: 0)
        let sectionTo = makeSection(name: "To-\(UUID().uuidString.prefix(8))", project: project, sortOrder: 1)

        let task = makeTask(title: "Movable-\(UUID().uuidString.prefix(8))", project: project, section: sectionFrom)
        try controller.viewContext.save()

        let vm = BoardViewModel(context: controller.viewContext, project: project)
        vm.fetchColumns()

        vm.moveCard(task, toColumn: sectionTo, atIndex: 0)
        vm.fetchColumns()

        #expect(task.section == sectionTo)

        let toColumn = vm.columns.first(where: { $0.section.id == sectionTo.id })
        #expect(toColumn?.tasks.contains(where: { $0.id == task.id }) == true)

        let fromColumn = vm.columns.first(where: { $0.section.id == sectionFrom.id })
        #expect(fromColumn?.tasks.contains(where: { $0.id == task.id }) == false)
    }

    @Test("moveCard updates the task sortOrder")
    func moveCardUpdatesSortOrder() async throws {
        let project = makeProject(name: "BoardSortOrder")
        let section = makeSection(name: "Column-\(UUID().uuidString.prefix(8))", project: project, sortOrder: 0)

        let taskA = makeTask(title: "CardA-\(UUID().uuidString.prefix(8))", project: project, section: section)
        taskA.sortOrder = 0
        let taskB = makeTask(title: "CardB-\(UUID().uuidString.prefix(8))", project: project, section: section)
        taskB.sortOrder = 1
        let taskC = makeTask(title: "CardC-\(UUID().uuidString.prefix(8))", project: project, section: section)
        taskC.sortOrder = 2
        try controller.viewContext.save()

        let vm = BoardViewModel(context: controller.viewContext, project: project)
        vm.fetchColumns()

        // Move taskC to index 0 within the same column
        vm.moveCard(taskC, toColumn: section, atIndex: 0)

        #expect(taskC.sortOrder < taskA.sortOrder)
    }

    @Test("viewMode reflects the project viewMode value")
    func viewModeReflectsProject() async throws {
        let project = makeProject(name: "BoardViewMode")
        project.viewMode = ViewMode.board.rawValue
        try controller.viewContext.save()

        let vm = BoardViewModel(context: controller.viewContext, project: project)

        #expect(vm.viewMode == .board)

        project.viewMode = ViewMode.list.rawValue
        try controller.viewContext.save()

        let vm2 = BoardViewModel(context: controller.viewContext, project: project)
        #expect(vm2.viewMode == .list)
    }
}
