import SwiftUI
import CoreData

// MARK: - RepeatingView (T156)
// Displays recurring tasks (tasks with a recurrence rule).

struct RepeatingView: View {

    @State private var viewModel: TaskListViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: TaskListViewModel(context: context))
    }

    var body: some View {
        Group {
            if repeatingTasks.isEmpty {
                ContentUnavailableView(
                    "No Repeating Tasks",
                    systemImage: "repeat",
                    description: Text("Tasks with recurrence rules will appear here.")
                )
            } else {
                List(repeatingTasks, id: \.id) { task in
                    TaskRowView(task: task) {
                        viewModel.toggleCompletion(for: task)
                    }
                }
            }
        }
        .navigationTitle("Repeating")
        .onAppear { viewModel.fetchTasks() }
    }

    private var repeatingTasks: [TMTask] {
        viewModel.tasks.filter { $0.recurrenceRule != nil }
    }
}
