import SwiftUI
import CoreData

// MARK: - Quick Find View (T116)

struct QuickFindView: View {

    @Environment(\.dismiss) private var dismiss
    @State private var viewModel: QuickFindViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: QuickFindViewModel(context: context))
    }

    var body: some View {
        VStack(spacing: 8) {
            TextField("Search tasks and projects...", text: $viewModel.query)
                .textFieldStyle(.roundedBorder)

            if viewModel.results.isEmpty && !viewModel.query.isEmpty {
                Text("No results found")
                    .foregroundStyle(.secondary)
                    .padding()
            } else {
                List(Array(viewModel.results.enumerated()), id: \.offset) { index, result in
                    HStack {
                        Image(systemName: result.type == .task ? "checkmark.circle" : "folder")
                            .foregroundStyle(.secondary)
                        Text(result.title)
                    }
                    .listRowBackground(
                        index == viewModel.selectedIndex ? Color.accentColor.opacity(0.2) : Color.clear
                    )
                }
            }
        }
        .padding()
        .frame(minWidth: 400, minHeight: 300)
    }
}
