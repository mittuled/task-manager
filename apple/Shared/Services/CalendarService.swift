import Foundation
import CoreData

// T231: CalendarService — testable calendar event management (no EventKit dependency)

struct CalendarEvent {
    let id: UUID
    let title: String
    let startDate: Date
    let endDate: Date
    let isAllDay: Bool

    init(id: UUID, title: String, startDate: Date, endDate: Date, isAllDay: Bool) {
        self.id = id
        self.title = title
        self.startDate = startDate
        self.endDate = endDate
        self.isAllDay = isAllDay
    }
}

final class CalendarService: @unchecked Sendable {

    private var events: [CalendarEvent] = []

    init() {}

    // MARK: - Add

    func addEvent(_ event: CalendarEvent) {
        events.append(event)
    }

    // MARK: - Fetch

    func fetchEvents(from start: Date, to end: Date) -> [CalendarEvent] {
        events.filter { $0.startDate >= start && $0.startDate <= end }
    }

    // MARK: - Create from Task

    func createEvent(from task: TMTask) -> CalendarEvent? {
        guard let dueDate = task.dueDate else { return nil }
        let title = task.title ?? "Untitled Task"
        let event = CalendarEvent(
            id: UUID(),
            title: title,
            startDate: dueDate,
            endDate: dueDate.addingTimeInterval(3600), // default 1 hour duration
            isAllDay: false
        )
        addEvent(event)
        return event
    }
}
