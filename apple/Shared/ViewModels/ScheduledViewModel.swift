import Foundation
import CoreData
import Observation

// MARK: - ScheduledViewModel (T132)

@Observable
final class ScheduledViewModel {

    private let context: NSManagedObjectContext
    private let calendar = Calendar.current

    var overdueTasks: [TMTask] = []
    var todayTasks: [TMTask] = []
    var upcomingTasks: [TMTask] = []

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Fetch

    func fetchScheduledTasks() {
        let request = TMTask.fetchRequest()
        request.predicate = NSPredicate(format: "dueDate != nil")
        request.sortDescriptors = [NSSortDescriptor(key: "dueDate", ascending: true)]

        guard let tasks = try? context.fetch(request) else { return }

        var overdue: [TMTask] = []
        var today: [TMTask] = []
        var upcoming: [TMTask] = []

        let now = Date()

        for task in tasks {
            guard let dueDate = task.dueDate else { continue }

            if calendar.isDateInToday(dueDate) {
                today.append(task)
            } else if dueDate < calendar.startOfDay(for: now) && !task.isCompleted {
                overdue.append(task)
            } else if dueDate > now && !calendar.isDateInToday(dueDate) {
                upcoming.append(task)
            }
        }

        overdueTasks = overdue
        todayTasks = today
        upcomingTasks = upcoming
    }

    // MARK: - Reschedule

    func rescheduleTask(_ task: TMTask, to newDate: Date) {
        task.dueDate = newDate
        task.modifiedAt = Date()
        try? context.save()
    }
}
