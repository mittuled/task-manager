import SwiftUI
import CoreData

// MARK: - InboxView (T083)
// Displays tasks belonging to the Inbox project.

public struct InboxView: View {

    @State private var viewModel: TaskListViewModel

    public init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: TaskListViewModel(context: context))
    }

    public var body: some View {
        Group {
            if viewModel.tasks.isEmpty {
                ContentUnavailableView(
                    "Inbox is Empty",
                    systemImage: "tray",
                    description: Text("New tasks will appear here.")
                )
            } else {
                List(viewModel.tasks, id: \.id) { task in
                    TaskRowView(task: task) {
                        viewModel.toggleCompletion(for: task)
                    }
                }
            }
        }
        .navigationTitle("Inbox")
    }
}
