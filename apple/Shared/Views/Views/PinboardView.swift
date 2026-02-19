import SwiftUI
import CoreData

// MARK: - PinboardView (T154)
// Displays pinned tasks across all projects.

struct PinboardView: View {

    @State private var viewModel: TaskListViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: TaskListViewModel(context: context))
    }

    var body: some View {
        Group {
            if pinnedTasks.isEmpty {
                ContentUnavailableView(
                    "No Pinned Tasks",
                    systemImage: "pin",
                    description: Text("Pin tasks to quickly access them here.")
                )
            } else {
                List(pinnedTasks, id: \.id) { task in
                    TaskRowView(task: task) {
                        viewModel.toggleCompletion(for: task)
                    }
                }
            }
        }
        .navigationTitle("Pinboard")
        .onAppear { viewModel.fetchTasks() }
    }

    private var pinnedTasks: [TMTask] {
        viewModel.tasks.filter { $0.isPinned }
    }
}
