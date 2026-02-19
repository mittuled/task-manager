import SwiftUI

// MARK: - ScheduledView (T130)

/// Displays tasks grouped by Overdue, Today, and Upcoming sections.
struct ScheduledView: View {
    @State private var viewModel: ScheduledViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: ScheduledViewModel(context: context))
    }

    var body: some View {
        List {
            if !viewModel.overdueTasks.isEmpty {
                Section("Overdue") {
                    ForEach(viewModel.overdueTasks, id: \.objectID) { task in
                        taskRow(task, tint: .red)
                    }
                }
            }

            if !viewModel.todayTasks.isEmpty {
                Section("Today") {
                    ForEach(viewModel.todayTasks, id: \.objectID) { task in
                        taskRow(task, tint: .blue)
                    }
                }
            }

            if !viewModel.upcomingTasks.isEmpty {
                Section("Upcoming") {
                    ForEach(viewModel.upcomingTasks, id: \.objectID) { task in
                        taskRow(task, tint: .secondary)
                    }
                }
            }

            if viewModel.overdueTasks.isEmpty && viewModel.todayTasks.isEmpty && viewModel.upcomingTasks.isEmpty {
                ContentUnavailableView(
                    "No Scheduled Tasks",
                    systemImage: "calendar",
                    description: Text("Tasks with due dates will appear here.")
                )
            }
        }
        .navigationTitle("Scheduled")
        .onAppear {
            viewModel.fetchScheduledTasks()
        }
    }

    @ViewBuilder
    private func taskRow(_ task: TMTask, tint: Color) -> some View {
        HStack {
            Image(systemName: task.isCompleted ? "checkmark.circle.fill" : "circle")
                .foregroundStyle(tint)

            VStack(alignment: .leading, spacing: 2) {
                Text(task.title ?? "Untitled")
                    .strikethrough(task.isCompleted)
                if let due = task.dueDate {
                    Text(due, style: .date)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }
        }
    }
}

import CoreData
