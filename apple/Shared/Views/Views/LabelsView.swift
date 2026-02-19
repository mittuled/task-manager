import SwiftUI
import CoreData

// MARK: - LabelsView (T144)
// SwiftUI view listing all labels with their task counts.

struct LabelsView: View {

    @State private var viewModel: LabelViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: LabelViewModel(context: context))
    }

    var body: some View {
        Group {
            if viewModel.labels.isEmpty {
                ContentUnavailableView(
                    "No Labels",
                    systemImage: "tag",
                    description: Text("Create labels to organize your tasks.")
                )
            } else {
                List(viewModel.labels, id: \.id) { label in
                    HStack {
                        Circle()
                            .fill(Color(hex: label.colorHex ?? "#000000"))
                            .frame(width: 12, height: 12)
                        Text(label.name ?? "Unnamed")
                        Spacer()
                        Text("\(viewModel.taskCount(for: label))")
                            .foregroundStyle(.secondary)
                            .font(.caption)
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
