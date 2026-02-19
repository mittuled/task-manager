import SwiftUI
import CoreData

// MARK: - AllItemsView (T155)
// Displays all tasks grouped by project.

struct AllItemsView: View {

    @State private var viewModel: ProjectListViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: ProjectListViewModel(context: context))
    }

    var body: some View {
        Group {
            if viewModel.projects.isEmpty {
                ContentUnavailableView(
                    "No Projects",
                    systemImage: "folder",
                    description: Text("Create a project to get started.")
                )
            } else {
                List {
                    ForEach(viewModel.projects, id: \.id) { project in
                        Section(project.name ?? "Untitled") {
                            let tasks = project.sortedTasks
                            if tasks.isEmpty {
                                Text("No tasks")
                                    .foregroundStyle(.secondary)
                            } else {
                                ForEach(tasks, id: \.id) { task in
                                    Text(task.title ?? "Untitled")
                                }
                            }
                        }
                    }
                }
            }
        }
        .navigationTitle("All Items")
        .onAppear { viewModel.fetchProjects() }
    }
}
