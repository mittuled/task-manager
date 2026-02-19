import Testing
import CoreData
@testable import TaskManagerShared

// T090: RED phase tests for ProjectListViewModel — create, edit, delete, archive, progress, reorder
// ProjectListViewModel does NOT exist yet; these tests must fail to compile.

@Suite("ProjectListViewModel Tests", .serialized)
struct ProjectListViewModelTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    /// Create a unique project for test isolation on the shared in-memory store.
    private func makeProject(name: String = "TestProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    // MARK: - Tests

    @Test("Creating a project adds it to the projects list")
    func createProjectAddsToList() async throws {
        let vm = ProjectListViewModel(context: controller.viewContext)
        let name = "NewProject-\(UUID().uuidString.prefix(8))"

        let project = vm.createProject(name: name, colorHex: "#FF5733", icon: "folder")
        vm.fetchProjects()

        #expect(vm.projects.contains(where: { $0.id == project.id }))
        #expect(project.name == name)
        #expect(project.colorHex == "#FF5733")
        #expect(project.icon == "folder")
    }

    @Test("Editing a project name persists the change")
    func editProjectNamePersists() async throws {
        let vm = ProjectListViewModel(context: controller.viewContext)
        let project = vm.createProject(name: "Original-\(UUID().uuidString.prefix(8))", colorHex: "#000000", icon: "star")

        let newName = "Renamed-\(UUID().uuidString.prefix(8))"
        project.name = newName
        vm.updateProject(project)

        // Re-fetch to confirm persistence
        vm.fetchProjects()
        let found = vm.projects.first(where: { $0.id == project.id })
        #expect(found?.name == newName)
    }

    @Test("Deleting a project removes it from the list")
    func deleteProjectRemovesFromList() async throws {
        let vm = ProjectListViewModel(context: controller.viewContext)
        let project = vm.createProject(name: "ToDelete-\(UUID().uuidString.prefix(8))", colorHex: "#000000", icon: "trash")
        let projectID = project.id
        vm.fetchProjects()

        #expect(vm.projects.contains(where: { $0.id == projectID }))

        vm.deleteProject(project)
        vm.fetchProjects()

        #expect(!vm.projects.contains(where: { $0.id == projectID }))
    }

    @Test("Archiving a project sets isArchived to true")
    func archiveProjectSetsFlag() async throws {
        let vm = ProjectListViewModel(context: controller.viewContext)
        let project = vm.createProject(name: "Archivable-\(UUID().uuidString.prefix(8))", colorHex: "#123456", icon: "archivebox")

        #expect(project.isArchived == false)

        vm.archiveProject(project)

        #expect(project.isArchived == true)
    }

    @Test("Unarchiving a project sets isArchived to false")
    func unarchiveProjectClearsFlag() async throws {
        let vm = ProjectListViewModel(context: controller.viewContext)
        let project = vm.createProject(name: "Unarchivable-\(UUID().uuidString.prefix(8))", colorHex: "#123456", icon: "archivebox")
        vm.archiveProject(project)
        #expect(project.isArchived == true)

        vm.unarchiveProject(project)

        #expect(project.isArchived == false)
    }

    @Test("Progress calculation returns correct ratio of completed tasks")
    func progressCalculationReturnsCorrectRatio() async throws {
        let vm = ProjectListViewModel(context: controller.viewContext)
        let project = vm.createProject(name: "Progress-\(UUID().uuidString.prefix(8))", colorHex: "#000000", icon: "chart.bar")

        let task1 = TMTask.create(in: controller.viewContext, title: "Task1", project: project)
        let task2 = TMTask.create(in: controller.viewContext, title: "Task2", project: project)
        let task3 = TMTask.create(in: controller.viewContext, title: "Task3", project: project)
        task1.markComplete()
        task2.markComplete()
        try controller.viewContext.save()

        let progress = vm.progress(for: project)

        // 2 of 3 completed = ~0.666
        #expect(progress > 0.65)
        #expect(progress < 0.68)
    }

    @Test("Reordering a project changes its sortOrder")
    func reorderProjectChangesSortOrder() async throws {
        let vm = ProjectListViewModel(context: controller.viewContext)
        let projectA = vm.createProject(name: "ProjA-\(UUID().uuidString.prefix(8))", colorHex: "#AA0000", icon: "a.circle")
        let projectB = vm.createProject(name: "ProjB-\(UUID().uuidString.prefix(8))", colorHex: "#BB0000", icon: "b.circle")
        let projectC = vm.createProject(name: "ProjC-\(UUID().uuidString.prefix(8))", colorHex: "#CC0000", icon: "c.circle")
        vm.fetchProjects()

        // Move projectC to index 0 (first position)
        vm.reorderProject(projectC, to: 0)
        vm.fetchProjects()

        let ids = vm.projects.map { $0.id }
        let indexC = ids.firstIndex(of: projectC.id)
        let indexA = ids.firstIndex(of: projectA.id)
        #expect(indexC != nil)
        #expect(indexA != nil)
        if let iC = indexC, let iA = indexA {
            #expect(iC < iA)
        }
    }

    @Test("Fetching projects excludes archived ones by default")
    func fetchExcludesArchived() async throws {
        let vm = ProjectListViewModel(context: controller.viewContext)
        let active = vm.createProject(name: "Active-\(UUID().uuidString.prefix(8))", colorHex: "#00FF00", icon: "checkmark")
        let archived = vm.createProject(name: "Archived-\(UUID().uuidString.prefix(8))", colorHex: "#FF0000", icon: "xmark")
        vm.archiveProject(archived)

        vm.fetchProjects()

        #expect(vm.projects.contains(where: { $0.id == active.id }))
        #expect(!vm.projects.contains(where: { $0.id == archived.id }))
    }

    @Test("Fetching all projects includes archived ones")
    func fetchAllIncludesArchived() async throws {
        let vm = ProjectListViewModel(context: controller.viewContext)
        let active = vm.createProject(name: "AllActive-\(UUID().uuidString.prefix(8))", colorHex: "#00FF00", icon: "checkmark")
        let archived = vm.createProject(name: "AllArchived-\(UUID().uuidString.prefix(8))", colorHex: "#FF0000", icon: "xmark")
        vm.archiveProject(archived)

        vm.fetchAllProjects()

        #expect(vm.projects.contains(where: { $0.id == active.id }))
        #expect(vm.projects.contains(where: { $0.id == archived.id }))
    }
}
