import SwiftUI
import CoreData

// MARK: - TodayView (T131)

/// Shows tasks that are due today.
struct TodayView: View {
    @State private var viewModel: ScheduledViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: ScheduledViewModel(context: context))
    }

    var body: some View {
        List {
            if viewModel.todayTasks.isEmpty {
                ContentUnavailableView(
                    "Nothing Due Today",
                    systemImage: "sun.max",
                    description: Text("Tasks due today will appear here.")
                )
            } else {
                ForEach(viewModel.todayTasks, id: \.objectID) { task in
                    HStack {
                        Image(systemName: task.isCompleted ? "checkmark.circle.fill" : "circle")
                            .foregroundStyle(.blue)

                        VStack(alignment: .leading, spacing: 2) {
                            Text(task.title ?? "Untitled")
                                .strikethrough(task.isCompleted)
                            if let due = task.dueDate {
                                Text(due, style: .time)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }
                    }
                }
            }
        }
        .navigationTitle("Today")
        .onAppear {
            viewModel.fetchScheduledTasks()
        }
    }
}
