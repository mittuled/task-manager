import SwiftUI
import CoreData

// MARK: - AnytimeView (T156)
// Displays tasks with no due date.

struct AnytimeView: View {

    @State private var viewModel: TaskListViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: TaskListViewModel(context: context))
    }

    var body: some View {
        Group {
            if anytimeTasks.isEmpty {
                ContentUnavailableView(
                    "No Anytime Tasks",
                    systemImage: "infinity",
                    description: Text("Tasks without a due date will appear here.")
                )
            } else {
                List(anytimeTasks, id: \.id) { task in
                    TaskRowView(task: task) {
                        viewModel.toggleCompletion(for: task)
                    }
                }
            }
        }
        .navigationTitle("Anytime")
        .onAppear { viewModel.fetchTasks() }
    }

    private var anytimeTasks: [TMTask] {
        viewModel.tasks.filter { $0.dueDate == nil && !$0.isCompleted }
    }
}
