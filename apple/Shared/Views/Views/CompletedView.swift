import SwiftUI
import CoreData

// MARK: - CompletedView (T153)
// Displays completed tasks across all projects.

struct CompletedView: View {

    @State private var viewModel: TaskListViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: TaskListViewModel(context: context))
    }

    var body: some View {
        Group {
            if completedTasks.isEmpty {
                ContentUnavailableView(
                    "No Completed Tasks",
                    systemImage: "checkmark.circle",
                    description: Text("Tasks you complete will appear here.")
                )
            } else {
                List(completedTasks, id: \.id) { task in
                    TaskRowView(task: task) {
                        viewModel.toggleCompletion(for: task)
                    }
                }
            }
        }
        .navigationTitle("Completed")
        .onAppear { viewModel.fetchTasks() }
    }

    private var completedTasks: [TMTask] {
        viewModel.tasks.filter { $0.isCompleted }
    }
}
