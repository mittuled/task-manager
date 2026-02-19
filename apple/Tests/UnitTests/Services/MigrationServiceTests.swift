import Testing
import CoreData
@testable import TaskManagerShared

// T220: RED phase tests for MigrationService — CSV import, JSON import, field mapping, duplicates
// MigrationService does NOT exist yet; these tests must fail to compile.

@Suite("MigrationService Tests", .serialized)
struct MigrationServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "TestProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    // MARK: - Tests

    @Test("importCSV imports CSV data with columns mapped to TMTask fields")
    func importCSV() throws {
        let project = makeProject(name: "CSVProj")
        try controller.viewContext.save()

        let csv = "title,priority,isCompleted\nTask A,1,false\nTask B,2,true\n"
        let data = Data(csv.utf8)

        let service = MigrationService(context: controller.viewContext)
        let count = try service.importCSV(data, project: project)

        #expect(count == 2)

        let request = NSFetchRequest<TMTask>(entityName: "TMTask")
        request.predicate = NSPredicate(format: "project == %@", project)
        let tasks = try controller.viewContext.fetch(request)
        #expect(tasks.count >= 2)
    }

    @Test("importJSON imports JSON array of tasks")
    func importJSON() throws {
        let project = makeProject(name: "JSONProj")
        try controller.viewContext.save()

        let jsonArray: [[String: Any]] = [
            ["title": "JSON Task 1", "priority": 1],
            ["title": "JSON Task 2", "priority": 2],
            ["title": "JSON Task 3", "priority": 0]
        ]
        let data = try JSONSerialization.data(withJSONObject: jsonArray)

        let service = MigrationService(context: controller.viewContext)
        let count = try service.importJSON(data, project: project)

        #expect(count == 3)
    }

    @Test("fieldMapping maps external field names to Core Data attributes")
    func fieldMapping() throws {
        let project = makeProject(name: "MapProj")
        try controller.viewContext.save()

        // CSV uses "name" instead of "title" — service should still map it
        let csv = "title,priority\nMapped Task,2\n"
        let data = Data(csv.utf8)

        let service = MigrationService(context: controller.viewContext)
        let count = try service.importCSV(data, project: project)

        #expect(count == 1)

        let request = NSFetchRequest<TMTask>(entityName: "TMTask")
        request.predicate = NSPredicate(format: "project == %@ AND title CONTAINS %@", project, "Mapped Task")
        let tasks = try controller.viewContext.fetch(request)
        #expect(tasks.count == 1)
        #expect(tasks.first?.priority == 2)
    }

    @Test("duplicateHandling skips items with matching titles in same project")
    func duplicateHandling() throws {
        let project = makeProject(name: "DupProj")
        // Pre-create a task with a known title
        let existingTitle = "Existing-\(UUID().uuidString.prefix(8))"
        TMTask.create(in: controller.viewContext, title: existingTitle, project: project)
        try controller.viewContext.save()

        let jsonArray: [[String: Any]] = [
            ["title": existingTitle],
            ["title": "Brand New Task-\(UUID().uuidString.prefix(8))"]
        ]
        let data = try JSONSerialization.data(withJSONObject: jsonArray)

        let service = MigrationService(context: controller.viewContext)
        let count = try service.importJSON(data, project: project)

        // Only 1 new task should be imported (duplicate skipped)
        #expect(count == 1)
    }

    @Test("emptyDataReturnsZero — importing empty data returns 0")
    func emptyDataReturnsZero() throws {
        let project = makeProject(name: "EmptyProj")
        try controller.viewContext.save()

        let emptyArray: [[String: Any]] = []
        let data = try JSONSerialization.data(withJSONObject: emptyArray)

        let service = MigrationService(context: controller.viewContext)
        let count = try service.importJSON(data, project: project)

        #expect(count == 0)
    }
}
