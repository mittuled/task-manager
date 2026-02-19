import SwiftUI
import CoreData

// MARK: - Quick Add View (T113)

struct QuickAddView: View {

    @Environment(\.dismiss) private var dismiss
    @State private var viewModel: QuickAddViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: QuickAddViewModel(context: context))
    }

    var body: some View {
        VStack(spacing: 12) {
            TextField(
                "Add task... (e.g. Buy milk tomorrow !1 @shopping #personal)",
                text: $viewModel.input
            )
            .textFieldStyle(.roundedBorder)
            .onSubmit {
                try? viewModel.createTask()
                if !viewModel.keepAdding { dismiss() }
            }

            // Parsing preview
            let parsed = viewModel.parsed
            if !parsed.title.isEmpty {
                HStack {
                    Text(parsed.title).bold()
                    if let p = parsed.priority {
                        Text("P\(p.rawValue)").foregroundStyle(.red)
                    }
                    ForEach(parsed.labelNames, id: \.self) {
                        Text("@\($0)").foregroundStyle(.blue)
                    }
                    if let proj = parsed.projectName {
                        Text("#\(proj)").foregroundStyle(.green)
                    }
                    if let dt = parsed.dueDateText {
                        Text(dt).foregroundStyle(.orange)
                    }
                }
                .font(.caption)
            }

            Toggle("Keep adding", isOn: $viewModel.keepAdding)
        }
        .padding()
        .frame(minWidth: 400)
    }
}
