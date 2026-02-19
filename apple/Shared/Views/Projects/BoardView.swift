import SwiftUI
import CoreData

// MARK: - BoardView (T157)
// Kanban-style board view for a project, displaying sections as columns.

struct BoardView: View {

    let project: TMProject
    @State private var viewModel: BoardViewModel

    init(project: TMProject, context: NSManagedObjectContext) {
        self.project = project
        _viewModel = State(initialValue: BoardViewModel(context: context, project: project))
    }

    var body: some View {
        ScrollView(.horizontal) {
            HStack(alignment: .top, spacing: 16) {
                ForEach(viewModel.columns) { column in
                    BoardColumnView(column: column)
                }
            }
            .padding()
        }
        .navigationTitle(project.name ?? "Board")
        .onAppear { viewModel.fetchColumns() }
    }
}

// MARK: - BoardColumnView

private struct BoardColumnView: View {

    let column: BoardColumn

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(column.section.name ?? "Untitled")
                .font(.headline)
                .padding(.horizontal, 4)

            if column.tasks.isEmpty {
                Text("No tasks")
                    .foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, alignment: .center)
                    .padding(.vertical, 20)
            } else {
                ForEach(column.tasks, id: \.id) { task in
                    BoardCardView(task: task)
                }
            }
        }
        .frame(width: 260)
        .padding()
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 12))
    }
}

// MARK: - BoardCardView

private struct BoardCardView: View {

    let task: TMTask

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(task.title ?? "Untitled")
                .font(.body)

            if let dueDate = task.dueDate {
                Text(dueDate, style: .date)
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
        .padding(8)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.background, in: RoundedRectangle(cornerRadius: 8))
        .shadow(color: .black.opacity(0.05), radius: 2, y: 1)
    }
}
