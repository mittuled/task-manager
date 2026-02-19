import SwiftUI

// MARK: - SidebarProjectListView (T097)

public struct SidebarProjectListView: View {
    @State private var viewModel: ProjectListViewModel

    public init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: ProjectListViewModel(context: context))
    }

    public var body: some View {
        List {
            ForEach(viewModel.projects, id: \.id) { project in
                NavigationLink(value: project) {
                    HStack(spacing: 8) {
                        Circle()
                            .fill(Color(hex: project.colorHex ?? "#888888"))
                            .frame(width: 10, height: 10)

                        Text(project.name ?? "Untitled")

                        Spacer()

                        let prog = viewModel.progress(for: project)
                        if prog > 0 {
                            Text("\(Int(prog * 100))%")
                                .font(.caption2)
                                .foregroundStyle(.secondary)
                        }
                    }
                }
            }
            .onMove { source, destination in
                guard let first = source.first,
                      first < viewModel.projects.count else { return }
                let project = viewModel.projects[first]
                viewModel.reorderProject(project, to: destination)
            }
        }
        .onAppear { viewModel.fetchProjects() }
    }
}

import CoreData

// Color from hex helper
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
