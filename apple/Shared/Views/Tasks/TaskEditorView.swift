import SwiftUI
import CoreData

// MARK: - TaskEditorView (T080)

struct TaskEditorView: View {

    @State private var viewModel: TaskEditorViewModel
    @Environment(\.dismiss) private var dismiss

    init(context: NSManagedObjectContext, task: TMTask? = nil) {
        if let task {
            _viewModel = State(initialValue: TaskEditorViewModel(context: context, task: task))
        } else {
            _viewModel = State(initialValue: TaskEditorViewModel(context: context))
        }
    }

    var body: some View {
        Form {
            Section("Title") {
                TextField("Task title", text: $viewModel.title)
            }

            Section("Type") {
                Picker("Item Type", selection: $viewModel.itemType) {
                    Text("Task").tag(ItemType.task)
                    Text("Note").tag(ItemType.note)
                }
                .pickerStyle(.segmented)
            }

            Section("Description") {
                TextEditor(text: .constant(""))
                    .frame(minHeight: 100)
            }
        }
        .toolbar {
            ToolbarItem(placement: .confirmationAction) {
                Button("Save") {
                    try? viewModel.save()
                    dismiss()
                }
            }
        }
    }
}
