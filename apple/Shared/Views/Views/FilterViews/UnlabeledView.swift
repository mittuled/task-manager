import SwiftUI
import CoreData

// MARK: - UnlabeledView (T156)
// Displays tasks that have no labels assigned.

struct UnlabeledView: View {

    @State private var viewModel: TaskListViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: TaskListViewModel(context: context))
    }

    var body: some View {
        Group {
            if unlabeledTasks.isEmpty {
                ContentUnavailableView(
                    "No Unlabeled Tasks",
                    systemImage: "tag.slash",
                    description: Text("Tasks without labels will appear here.")
                )
            } else {
                List(unlabeledTasks, id: \.id) { task in
                    TaskRowView(task: task) {
                        viewModel.toggleCompletion(for: task)
                    }
                }
            }
        }
        .navigationTitle("Unlabeled")
        .onAppear { viewModel.fetchTasks() }
    }

    private var unlabeledTasks: [TMTask] {
        viewModel.tasks.filter { task in
            let taskLabels = task.labels as? Set<TMTaskLabel> ?? []
            return taskLabels.isEmpty
        }
    }
}
