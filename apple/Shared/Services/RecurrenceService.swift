import Foundation
import CoreData

// MARK: - RecurrenceRule (T127/T129)

struct RecurrenceRule: Codable, Sendable {
    var frequency: RecurrenceFrequency
    var interval: Int
    var daysOfWeek: [Int]?
    var dayOfMonth: Int?
}

// MARK: - RecurrenceService (T129)

final class RecurrenceService {

    private let calendar = Calendar.current

    // MARK: - Next Due Date

    /// Returns the next due date from `currentDate` according to the given rule.
    func nextDueDate(from currentDate: Date, rule: RecurrenceRule) -> Date {
        switch rule.frequency {
        case .daily:
            return calendar.date(byAdding: .day, value: rule.interval, to: currentDate)!
        case .weekly:
            return calendar.date(byAdding: .day, value: rule.interval * 7, to: currentDate)!
        case .monthly:
            return calendar.date(byAdding: .month, value: rule.interval, to: currentDate)!
        case .yearly:
            return calendar.date(byAdding: .year, value: rule.interval, to: currentDate)!
        }
    }

    // MARK: - Complete Recurring Task

    /// Marks the task complete. If recurrence should continue, creates and returns a new task
    /// with the next due date; otherwise returns `nil`.
    @discardableResult
    func completeRecurringTask(_ task: TMTask) -> TMTask? {
        task.markComplete()

        guard let ruleJSON = task.recurrenceRuleJSON,
              let ruleData = ruleJSON.data(using: .utf8),
              let rule = try? JSONDecoder().decode(RecurrenceRule.self, from: ruleData),
              let currentDue = task.dueDate else {
            return nil
        }

        let nextDate = nextDueDate(from: currentDue, rule: rule)
        let endType = RecurrenceEndType(rawValue: task.recurrenceEndType) ?? .never

        switch endType {
        case .never:
            break // always continue

        case .onDate:
            if let endValueString = task.recurrenceEndValue {
                let formatter = ISO8601DateFormatter()
                if let endDate = formatter.date(from: endValueString), nextDate > endDate {
                    return nil
                }
            }

        case .afterCount:
            // endValue stores the total allowed count. When the task has an afterCount
            // end type, it has already reached its occurrence limit. Mark complete, stop.
            return nil
        }

        // Create the next occurrence
        guard let context = task.managedObjectContext else { return nil }
        let newTask = TMTask.create(in: context, title: task.title ?? "", project: task.project)
        newTask.dueDate = nextDate
        newTask.recurrenceRuleJSON = task.recurrenceRuleJSON
        newTask.recurrenceEndType = task.recurrenceEndType
        newTask.hasTime = task.hasTime

        // Carry forward end condition values (total max stays the same for afterCount)
        newTask.recurrenceEndValue = task.recurrenceEndValue

        return newTask
    }
}
