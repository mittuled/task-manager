import SwiftUI
import CoreData

// MARK: - LabelSelectorView (T143)
// SwiftUI multi-select label picker for assigning labels to a task.

struct LabelSelectorView: View {

    @State private var viewModel: LabelViewModel
    let task: TMTask

    init(context: NSManagedObjectContext, task: TMTask) {
        _viewModel = State(initialValue: LabelViewModel(context: context))
        self.task = task
    }

    var body: some View {
        List {
            ForEach(viewModel.labels, id: \.id) { (tmLabel: TMLabel) in
                Button {
                    toggleLabel(tmLabel)
                } label: {
                    HStack {
                        Circle()
                            .fill(isAssigned(tmLabel) ? Color.accentColor : Color.gray.opacity(0.3))
                            .frame(width: 12, height: 12)
                        Text(tmLabel.name ?? "Unnamed")
                        Spacer()
                        if isAssigned(tmLabel) {
                            Image(systemName: "checkmark")
                                .foregroundStyle(Color.accentColor)
                        }
                    }
                }
                .tint(.primary)
            }
        }
        .navigationTitle("Select Labels")
        .onAppear {
            viewModel.fetchLabels()
        }
    }

    // MARK: - Helpers

    private func isAssigned(_ label: TMLabel) -> Bool {
        let taskLabels = task.labels as? Set<TMTaskLabel> ?? []
        return taskLabels.contains(where: { $0.label == label })
    }

    private func toggleLabel(_ label: TMLabel) {
        if isAssigned(label) {
            viewModel.removeLabel(label, from: task)
        } else {
            viewModel.assignLabel(label, to: task)
        }
    }
}
