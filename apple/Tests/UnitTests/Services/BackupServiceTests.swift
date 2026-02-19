import Testing
import CoreData
@testable import TaskManagerShared

// T219: RED phase tests for BackupService — export, import, integrity, corrupt data
// BackupService does NOT exist yet; these tests must fail to compile.

@Suite("BackupService Tests", .serialized)
struct BackupServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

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

    @Test("exportToJSON exports all tasks and projects as JSON data")
    func exportToJSON() throws {
        let project = makeProject(name: "ExportProj")
        _ = makeTask(title: "ExportTask1", project: project)
        _ = makeTask(title: "ExportTask2", project: project)
        try controller.viewContext.save()

        let service = BackupService(context: controller.viewContext)
        let data = try service.exportData()

        #expect(!data.isEmpty)

        // Verify it's valid JSON
        let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]
        #expect(json != nil)
    }

    @Test("importFromJSON imports JSON data and creates entities")
    func importFromJSON() throws {
        // Create and export data first
        let project = makeProject(name: "ImportSrc")
        _ = makeTask(title: "ImportTask", project: project)
        try controller.viewContext.save()

        let service = BackupService(context: controller.viewContext)
        let exportedData = try service.exportData()

        // Import into a fresh context using a new in-memory controller
        let importController = PersistenceController(inMemory: true)
        let importService = BackupService(context: importController.viewContext)
        let importedCount = try importService.importData(exportedData)

        #expect(importedCount > 0)
    }

    @Test("integrityVerification verifies entity counts match expected values")
    func integrityVerification() throws {
        let project = makeProject(name: "IntegrityProj")
        _ = makeTask(title: "IntegrityTask", project: project)
        try controller.viewContext.save()

        let service = BackupService(context: controller.viewContext)
        let isValid = service.verifyIntegrity()

        #expect(isValid == true)
    }

    @Test("corruptDataHandling returns error for malformed JSON")
    func corruptDataHandling() throws {
        let corruptData = Data("{ not valid json [[[".utf8)

        let service = BackupService(context: controller.viewContext)
        #expect(throws: (any Error).self) {
            try service.importData(corruptData)
        }
    }

    @Test("exportIncludesAllEntities — exported JSON contains tasks, projects, sections")
    func exportIncludesAllEntities() throws {
        let project = makeProject(name: "AllEntProj")
        _ = makeSection(name: "AllEntSec", project: project)
        _ = makeTask(title: "AllEntTask", project: project)
        try controller.viewContext.save()

        let service = BackupService(context: controller.viewContext)
        let data = try service.exportData()

        let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]
        let jsonDict = try #require(json)

        #expect(jsonDict["tasks"] != nil)
        #expect(jsonDict["projects"] != nil)
        #expect(jsonDict["sections"] != nil)
    }

    @Test("importDoesNotDuplicateExisting — importing same data twice doesn't create duplicates")
    func importDoesNotDuplicateExisting() throws {
        let importController = PersistenceController(inMemory: true)
        let project = TMProject.create(in: importController.viewContext, name: "DupProj-\(UUID().uuidString.prefix(8))")
        let task = TMTask.create(in: importController.viewContext, title: "DupTask-\(UUID().uuidString.prefix(8))", project: project)
        try importController.viewContext.save()

        let service = BackupService(context: importController.viewContext)
        let data = try service.exportData()

        // Import the same data again
        let count1 = try service.importData(data)
        let count2 = try service.importData(data)

        // Second import should not create new entities (duplicates skipped)
        #expect(count2 == 0)
    }
}
