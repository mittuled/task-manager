import SwiftUI
import CoreData

// MARK: - TaskListView (T078)

struct TaskListView: View {

    @State private var viewModel: TaskListViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: TaskListViewModel(context: context))
    }

    var body: some View {
        Group {
            if viewModel.tasks.isEmpty {
                ContentUnavailableView(
                    "No Tasks",
                    systemImage: "checklist",
                    description: Text("Add a task to get started.")
                )
            } else {
                List(viewModel.tasks, id: \.id) { task in
                    TaskRowView(task: task) {
                        viewModel.toggleCompletion(for: task)
                    }
                }
            }
        }
        .onAppear {
            viewModel.fetchTasks()
        }
    }
}
