import Testing
import CoreData
@testable import TaskManagerShared

// T091: RED phase tests for SectionViewModel — create, edit, delete, reorder, fetch by project
// SectionViewModel does NOT exist yet; these tests must fail to compile.

@Suite("SectionViewModel Tests", .serialized)
struct SectionViewModelTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    /// Create a unique project for test isolation on the shared in-memory store.
    private func makeProject(name: String = "TestProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    // MARK: - Tests

    @Test("Creating a section adds it to the sections list")
    func createSectionAddsToList() async throws {
        let project = makeProject(name: "SectionCreate")
        try controller.viewContext.save()

        let vm = SectionViewModel(context: controller.viewContext, project: project)
        let sectionName = "NewSection-\(UUID().uuidString.prefix(8))"
        let section = vm.createSection(name: sectionName)
        vm.fetchSections()

        #expect(vm.sections.contains(where: { $0.id == section.id }))
        #expect(section.name == sectionName)
        #expect(section.project == project)
    }

    @Test("Editing a section name persists the change")
    func editSectionNamePersists() async throws {
        let project = makeProject(name: "SectionEdit")
        try controller.viewContext.save()

        let vm = SectionViewModel(context: controller.viewContext, project: project)
        let section = vm.createSection(name: "Original-\(UUID().uuidString.prefix(8))")

        let newName = "Renamed-\(UUID().uuidString.prefix(8))"
        section.name = newName
        vm.updateSection(section)

        // Re-fetch to confirm persistence
        vm.fetchSections()
        let found = vm.sections.first(where: { $0.id == section.id })
        #expect(found?.name == newName)
    }

    @Test("Deleting a section removes it from the list")
    func deleteSectionRemovesFromList() async throws {
        let project = makeProject(name: "SectionDelete")
        try controller.viewContext.save()

        let vm = SectionViewModel(context: controller.viewContext, project: project)
        let section = vm.createSection(name: "ToDelete-\(UUID().uuidString.prefix(8))")
        let sectionID = section.id
        vm.fetchSections()

        #expect(vm.sections.contains(where: { $0.id == sectionID }))

        vm.deleteSection(section)
        vm.fetchSections()

        #expect(!vm.sections.contains(where: { $0.id == sectionID }))
    }

    @Test("Reordering sections changes sortOrder within a project")
    func reorderSectionsChangesSortOrder() async throws {
        let project = makeProject(name: "SectionReorder")
        try controller.viewContext.save()

        let vm = SectionViewModel(context: controller.viewContext, project: project)
        let sectionA = vm.createSection(name: "SectionA-\(UUID().uuidString.prefix(8))")
        let sectionB = vm.createSection(name: "SectionB-\(UUID().uuidString.prefix(8))")
        let sectionC = vm.createSection(name: "SectionC-\(UUID().uuidString.prefix(8))")
        vm.fetchSections()

        // Move sectionC to index 0 (first position)
        vm.reorderSection(sectionC, to: 0)
        vm.fetchSections()

        let ids = vm.sections.map { $0.id }
        let indexC = ids.firstIndex(of: sectionC.id)
        let indexA = ids.firstIndex(of: sectionA.id)
        #expect(indexC != nil)
        #expect(indexA != nil)
        if let iC = indexC, let iA = indexA {
            #expect(iC < iA)
        }
    }

    @Test("Fetching sections returns only sections for the specified project")
    func fetchSectionsReturnsOnlyForProject() async throws {
        let projectA = makeProject(name: "ProjA-Sections")
        let projectB = makeProject(name: "ProjB-Sections")
        try controller.viewContext.save()

        // Create sections in projectA directly via the model extension
        let sectionInA1 = TMSection.create(in: controller.viewContext, name: "A1-\(UUID().uuidString.prefix(8))", project: projectA)
        let sectionInA2 = TMSection.create(in: controller.viewContext, name: "A2-\(UUID().uuidString.prefix(8))", project: projectA)
        let sectionInB = TMSection.create(in: controller.viewContext, name: "B1-\(UUID().uuidString.prefix(8))", project: projectB)
        try controller.viewContext.save()

        let vm = SectionViewModel(context: controller.viewContext, project: projectA)
        vm.fetchSections()

        #expect(vm.sections.contains(where: { $0.id == sectionInA1.id }))
        #expect(vm.sections.contains(where: { $0.id == sectionInA2.id }))
        #expect(!vm.sections.contains(where: { $0.id == sectionInB.id }))
    }
}
