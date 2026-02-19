import SwiftUI
import CoreData

// MARK: - LabelManagerView (T142)
// SwiftUI view for creating, editing, and deleting labels.

struct LabelManagerView: View {

    @State private var viewModel: LabelViewModel
    @State private var newLabelName = ""
    @State private var newLabelColor = "#FF0000"
    @State private var editingLabel: TMLabel?
    @State private var editName = ""
    @State private var editColor = ""

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: LabelViewModel(context: context))
    }

    var body: some View {
        List {
            Section("Create Label") {
                TextField("Label name", text: $newLabelName)
                TextField("Color hex", text: $newLabelColor)
                Button("Add Label") {
                    guard !newLabelName.isEmpty else { return }
                    viewModel.createLabel(name: newLabelName, colorHex: newLabelColor)
                    newLabelName = ""
                    newLabelColor = "#FF0000"
                    viewModel.fetchLabels()
                }
            }

            Section("Labels") {
                ForEach(viewModel.labels, id: \.id) { label in
                    HStack {
                        Circle()
                            .fill(Color(hex: label.colorHex ?? "#000000"))
                            .frame(width: 12, height: 12)
                        Text(label.name ?? "Unnamed")
                        Spacer()
                        Text("\(viewModel.taskCount(for: label)) tasks")
                            .foregroundStyle(.secondary)
                            .font(.caption)
                    }
                    .swipeActions(edge: .trailing) {
                        Button(role: .destructive) {
                            viewModel.deleteLabel(label)
                            viewModel.fetchLabels()
                        } label: {
                            Label("Delete", systemImage: "trash")
                        }
                    }
                }
            }
        }
        .navigationTitle("Labels")
        .onAppear {
            viewModel.fetchLabels()
        }
    }
}

// MARK: - Color Extension for Hex

private extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let r, g, b: Double
        switch hex.count {
        case 6:
            r = Double((int >> 16) & 0xFF) / 255.0
            g = Double((int >> 8) & 0xFF) / 255.0
            b = Double(int & 0xFF) / 255.0
        default:
            r = 0; g = 0; b = 0
        }
        self.init(red: r, green: g, blue: b)
    }
}
