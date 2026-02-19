import Testing
import CoreData
@testable import TaskManagerShared

// T107: RED phase tests for SearchService — search Core Data entities by query string
// SearchService does NOT exist yet; these tests must fail to compile.

@Suite("SearchService Tests", .serialized)
struct SearchServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "TestProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeTask(title: String = "TestTask", project: TMProject? = nil) -> TMTask {
        let proj = project ?? makeProject(name: "DefaultProj")
        return TMTask.create(in: controller.viewContext, title: "\(title)-\(UUID().uuidString.prefix(8))", project: proj)
    }

    // MARK: - Tests

    @Test("Search tasks by title returns matching tasks")
    func searchTasksByTitle() async throws {
        let suffix = UUID().uuidString.prefix(8)
        let project = makeProject(name: "SearchProj")
        _ = TMTask.create(in: controller.viewContext, title: "BuyGroceries-\(suffix)", project: project)
        _ = TMTask.create(in: controller.viewContext, title: "BuyMilk-\(suffix)", project: project)
        _ = TMTask.create(in: controller.viewContext, title: "FixBug-\(suffix)", project: project)
        try controller.viewContext.save()

        let service = SearchService(context: controller.viewContext)
        let results = service.search(query: "Buy")

        let matching = results.filter { $0.title.contains(String(suffix)) }
        #expect(matching.count == 2)
        #expect(matching.allSatisfy { $0.type == .task })
    }

    @Test("Search projects by name returns matching projects")
    func searchProjectsByName() async throws {
        let suffix = UUID().uuidString.prefix(8)
        _ = TMProject.create(in: controller.viewContext, name: "WebsiteRedesign-\(suffix)")
        _ = TMProject.create(in: controller.viewContext, name: "MobileApp-\(suffix)")
        try controller.viewContext.save()

        let service = SearchService(context: controller.viewContext)
        let results = service.search(query: "WebsiteRedesign-\(suffix)")

        #expect(results.count == 1)
        let result = try #require(results.first)
        #expect(result.type == .project)
        #expect(result.title.contains("WebsiteRedesign"))
    }

    @Test("Search is case insensitive")
    func searchIsCaseInsensitive() async throws {
        let suffix = UUID().uuidString.prefix(8)
        let project = makeProject(name: "CaseProj")
        _ = TMTask.create(in: controller.viewContext, title: "IMPORTANTMeeting-\(suffix)", project: project)
        try controller.viewContext.save()

        let service = SearchService(context: controller.viewContext)
        let results = service.search(query: "importantmeeting-\(suffix)")

        #expect(results.count == 1)
        let result = try #require(results.first)
        #expect(result.title.contains("IMPORTANTMeeting"))
    }

    @Test("Empty query returns empty results")
    func emptyQueryReturnsEmpty() async throws {
        let service = SearchService(context: controller.viewContext)
        let results = service.search(query: "")

        #expect(results.isEmpty)
    }

    @Test("No matches returns empty results")
    func noMatchesReturnsEmpty() async throws {
        let service = SearchService(context: controller.viewContext)
        let results = service.search(query: "xyznonexistent-\(UUID().uuidString)")

        #expect(results.isEmpty)
    }

    @Test("Results include both tasks and projects matching query")
    func resultsGroupedByType() async throws {
        let suffix = UUID().uuidString.prefix(8)
        let project = makeProject(name: "DesignSystem-\(suffix)")
        _ = TMTask.create(in: controller.viewContext, title: "DesignMockup-\(suffix)", project: project)
        try controller.viewContext.save()

        let service = SearchService(context: controller.viewContext)
        let results = service.search(query: "Design")

        let matching = results.filter { $0.title.contains(String(suffix)) }
        #expect(matching.count == 2)

        let types = Set(matching.map { $0.type })
        #expect(types.contains(.task))
        #expect(types.contains(.project))
    }
}
