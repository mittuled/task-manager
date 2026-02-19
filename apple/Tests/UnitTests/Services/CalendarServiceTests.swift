import Testing
import CoreData
@testable import TaskManagerShared

// T230: RED phase tests for CalendarService — calendar event management with mock data

@Suite("CalendarService Tests", .serialized)
struct CalendarServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "CalendarProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeTask(title: String = "Calendar Task", dueDate: Date? = nil) -> TMTask {
        let project = makeProject()
        let task = TMTask.create(in: controller.viewContext, title: "\(title)-\(UUID().uuidString.prefix(8))", project: project)
        task.dueDate = dueDate
        return task
    }

    // MARK: - Tests

    @Test("fetchEvents returns empty array when no events exist")
    func fetchEventsReturnsEmptyForNoEvents() {
        let service = CalendarService()
        let start = Date()
        let end = start.addingTimeInterval(86400)

        let events = service.fetchEvents(from: start, to: end)

        #expect(events.isEmpty)
    }

    @Test("createEvent from task returns CalendarEvent with correct data")
    func createEventFromTaskReturnsEvent() throws {
        let service = CalendarService()
        let dueDate = Date().addingTimeInterval(3600)
        let task = makeTask(title: "Important Meeting", dueDate: dueDate)

        let event = try #require(service.createEvent(from: task))

        #expect(event.title.contains("Important Meeting"))
        #expect(event.startDate == dueDate)
        #expect(event.id != UUID(uuidString: "00000000-0000-0000-0000-000000000000"))
    }

    @Test("createEvent returns nil for task without dueDate")
    func createEventReturnsNilForTaskWithoutDueDate() {
        let service = CalendarService()
        let task = makeTask(dueDate: nil)

        let event = service.createEvent(from: task)

        #expect(event == nil)
    }

    @Test("fetchEvents filters events within start/end range")
    func fetchEventsForDateRange() {
        let service = CalendarService()
        let now = Date()

        let event1 = CalendarEvent(
            id: UUID(),
            title: "Event 1",
            startDate: now.addingTimeInterval(100),
            endDate: now.addingTimeInterval(200),
            isAllDay: false
        )
        let event2 = CalendarEvent(
            id: UUID(),
            title: "Event 2",
            startDate: now.addingTimeInterval(5000),
            endDate: now.addingTimeInterval(6000),
            isAllDay: false
        )
        let event3 = CalendarEvent(
            id: UUID(),
            title: "Event 3",
            startDate: now.addingTimeInterval(100_000),
            endDate: now.addingTimeInterval(100_100),
            isAllDay: false
        )

        service.addEvent(event1)
        service.addEvent(event2)
        service.addEvent(event3)

        // Fetch events in a range that includes event1 and event2 but not event3
        let events = service.fetchEvents(from: now, to: now.addingTimeInterval(10_000))

        #expect(events.count == 2)
    }

    @Test("event title matches task title")
    func eventHasCorrectTitle() throws {
        let service = CalendarService()
        let dueDate = Date().addingTimeInterval(7200)
        let task = makeTask(title: "Review PR", dueDate: dueDate)

        let event = try #require(service.createEvent(from: task))

        #expect(event.title == task.title)
    }
}
