import SwiftUI

// MARK: - SubtaskListView (T166)

struct SubtaskListView: View {

    @Bindable var viewModel: SubtaskViewModel
    @State private var newSubtaskTitle: String = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            // Progress header
            let prog = viewModel.progress
            if prog.total > 0 {
                Text("\(prog.completed)/\(prog.total) complete")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }

            // Subtask list
            ForEach(viewModel.subtasks, id: \.objectID) { subtask in
                HStack(spacing: 8) {
                    Button {
                        viewModel.toggleComplete(subtask)
                    } label: {
                        Image(systemName: subtask.isCompleted ? "checkmark.circle.fill" : "circle")
                            .foregroundStyle(subtask.isCompleted ? .green : .secondary)
                    }
                    .buttonStyle(.plain)

                    Text(subtask.title ?? "Untitled")
                        .strikethrough(subtask.isCompleted)
                        .lineLimit(1)

                    Spacer()

                    Button(role: .destructive) {
                        viewModel.removeSubtask(subtask)
                        viewModel.fetchSubtasks()
                    } label: {
                        Image(systemName: "trash")
                            .font(.caption)
                            .foregroundStyle(.red)
                    }
                    .buttonStyle(.plain)
                }
                .padding(.vertical, 2)
            }

            // Add subtask field
            HStack(spacing: 8) {
                Image(systemName: "plus.circle")
                    .foregroundStyle(.secondary)

                TextField("Add subtask...", text: $newSubtaskTitle)
                    .textFieldStyle(.plain)
                    .onSubmit {
                        addSubtask()
                    }
            }
            .padding(.vertical, 2)
        }
        .onAppear {
            viewModel.fetchSubtasks()
        }
    }

    private func addSubtask() {
        let title = newSubtaskTitle.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !title.isEmpty else { return }
        viewModel.addSubtask(title: title)
        viewModel.fetchSubtasks()
        newSubtaskTitle = ""
    }
}
