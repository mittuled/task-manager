import Testing
import CoreData
@testable import TaskManagerShared

// T106: RED phase tests for QuickAddParser — parse raw input into structured quick-add components
// QuickAddParser does NOT exist yet; these tests must fail to compile.

@Suite("QuickAddParser Tests", .serialized)
struct QuickAddParserTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Tests

    @Test("Plain title with no modifiers parses title only")
    func plainTitleParsesCorrectly() async throws {
        let parser = QuickAddParser()
        let result = parser.parse("Buy groceries")

        #expect(result.title == "Buy groceries")
        #expect(result.priority == nil)
        #expect(result.labelNames.isEmpty)
        #expect(result.projectName == nil)
        #expect(result.dueDate == nil)
        #expect(result.dueDateText == nil)
    }

    @Test("Priority !1 extracts high priority")
    func priorityBangOneExtractsHigh() async throws {
        let parser = QuickAddParser()
        let result = parser.parse("Fix bug !1")

        #expect(result.title == "Fix bug")
        #expect(result.priority == .high)
        #expect(result.labelNames.isEmpty)
        #expect(result.projectName == nil)
    }

    @Test("Priority !2 extracts medium priority")
    func priorityBangTwoExtractsMedium() async throws {
        let parser = QuickAddParser()
        let result = parser.parse("Review PR !2")

        #expect(result.title == "Review PR")
        #expect(result.priority == .medium)
    }

    @Test("Single label extraction with @ prefix")
    func singleLabelExtraction() async throws {
        let parser = QuickAddParser()
        let result = parser.parse("Meeting notes @work")

        #expect(result.title == "Meeting notes")
        #expect(result.labelNames == ["work"])
        #expect(result.priority == nil)
        #expect(result.projectName == nil)
    }

    @Test("Multiple labels extracted in order")
    func multipleLabelsExtracted() async throws {
        let parser = QuickAddParser()
        let result = parser.parse("Task @work @urgent")

        #expect(result.title == "Task")
        #expect(result.labelNames == ["work", "urgent"])
    }

    @Test("Project extraction with # prefix")
    func projectExtraction() async throws {
        let parser = QuickAddParser()
        let result = parser.parse("Design mockups #website")

        #expect(result.title == "Design mockups")
        #expect(result.projectName == "website")
        #expect(result.labelNames.isEmpty)
    }

    @Test("Date extraction for tomorrow keyword")
    func dateExtractionTomorrow() async throws {
        let parser = QuickAddParser()
        let result = parser.parse("Buy milk tomorrow")

        #expect(result.title == "Buy milk")
        #expect(result.dueDateText == "tomorrow")

        let tomorrow = Calendar.current.date(byAdding: .day, value: 1, to: Calendar.current.startOfDay(for: Date()))!
        let resultDay = Calendar.current.startOfDay(for: try #require(result.dueDate))
        #expect(resultDay == tomorrow)
    }

    @Test("Combined parsing extracts all components")
    func combinedParsingExtractsAllComponents() async throws {
        let parser = QuickAddParser()
        let result = parser.parse("Buy groceries tomorrow !1 @shopping #personal")

        #expect(result.title == "Buy groceries")
        #expect(result.priority == .high)
        #expect(result.labelNames == ["shopping"])
        #expect(result.projectName == "personal")
        #expect(result.dueDateText == "tomorrow")

        let tomorrow = Calendar.current.date(byAdding: .day, value: 1, to: Calendar.current.startOfDay(for: Date()))!
        let resultDay = Calendar.current.startOfDay(for: try #require(result.dueDate))
        #expect(resultDay == tomorrow)
    }
}
