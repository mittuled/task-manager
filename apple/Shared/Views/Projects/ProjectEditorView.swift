import SwiftUI
import CoreData

// MARK: - ProjectEditorView (T099)

struct ProjectEditorView: View {
    @Environment(\.dismiss) private var dismiss

    @State private var name: String
    @State private var colorHex: String
    @State private var icon: String

    private let viewModel: ProjectListViewModel
    private let existingProject: TMProject?

    init(viewModel: ProjectListViewModel, project: TMProject? = nil) {
        self.viewModel = viewModel
        self.existingProject = project
        _name = State(initialValue: project?.name ?? "")
        _colorHex = State(initialValue: project?.colorHex ?? "#4A90D9")
        _icon = State(initialValue: project?.icon ?? "folder")
    }

    private static let colorOptions = [
        "#4A90D9", "#E74C3C", "#2ECC71", "#F39C12",
        "#9B59B6", "#1ABC9C", "#E67E22", "#34495E",
    ]

    var body: some View {
        Form {
            TextField("Project Name", text: $name)

            Section("Color") {
                LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 4), spacing: 12) {
                    ForEach(Self.colorOptions, id: \.self) { hex in
                        Circle()
                            .fill(Color(hex: hex))
                            .frame(width: 30, height: 30)
                            .overlay(
                                Circle().stroke(Color.primary, lineWidth: colorHex == hex ? 2 : 0)
                            )
                            .onTapGesture { colorHex = hex }
                    }
                }
            }

            TextField("Icon", text: $icon)
        }
        .navigationTitle(existingProject == nil ? "New Project" : "Edit Project")
        .toolbar {
            ToolbarItem(placement: .confirmationAction) {
                Button("Save") {
                    save()
                    dismiss()
                }
                .disabled(name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            }
            ToolbarItem(placement: .cancellationAction) {
                Button("Cancel") { dismiss() }
            }
        }
    }

    private func save() {
        if let project = existingProject {
            project.name = name
            project.colorHex = colorHex
            project.icon = icon
            viewModel.updateProject(project)
        } else {
            viewModel.createProject(name: name, colorHex: colorHex, icon: icon)
        }
    }
}

private extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet(charactersIn: "#"))
        let scanner = Scanner(string: hex)
        var rgb: UInt64 = 0
        scanner.scanHexInt64(&rgb)
        self.init(
            red: Double((rgb >> 16) & 0xFF) / 255,
            green: Double((rgb >> 8) & 0xFF) / 255,
            blue: Double(rgb & 0xFF) / 255
        )
    }
}
