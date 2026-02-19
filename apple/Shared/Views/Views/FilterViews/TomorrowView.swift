import SwiftUI
import CoreData

// MARK: - TomorrowView (T156)
// Displays tasks due tomorrow.

struct TomorrowView: View {

    @State private var viewModel: TaskListViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: TaskListViewModel(context: context))
    }

    var body: some View {
        Group {
            if tomorrowTasks.isEmpty {
                ContentUnavailableView(
                    "No Tasks Due Tomorrow",
                    systemImage: "sun.max",
                    description: Text("Tasks due tomorrow will appear here.")
                )
            } else {
                List(tomorrowTasks, id: \.id) { task in
                    TaskRowView(task: task) {
                        viewModel.toggleCompletion(for: task)
                    }
                }
            }
        }
        .navigationTitle("Tomorrow")
        .onAppear { viewModel.fetchTasks() }
    }

    private var tomorrowTasks: [TMTask] {
        viewModel.tasks.filter { task in
            guard let dueDate = task.dueDate else { return false }
            return Calendar.current.isDateInTomorrow(dueDate)
        }
    }
}
