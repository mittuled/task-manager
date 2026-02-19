import SwiftUI
import CoreData

// MARK: - ProjectDetailView (T098)

struct ProjectDetailView: View {
    let project: TMProject
    @State private var sectionVM: SectionViewModel

    init(project: TMProject, context: NSManagedObjectContext) {
        self.project = project
        _sectionVM = State(initialValue: SectionViewModel(context: context, project: project))
    }

    var body: some View {
        List {
            // Unsectioned tasks
            let unsectioned = project.sortedTasks.filter { $0.section == nil }
            if !unsectioned.isEmpty {
                Section("Tasks") {
                    ForEach(unsectioned, id: \.id) { task in
                        Text(task.title ?? "Untitled")
                    }
                }
            }

            // Sections with tasks
            ForEach(sectionVM.sections, id: \.id) { section in
                Section(section.name ?? "Untitled") {
                    let tasks = section.sortedTasks
                    if tasks.isEmpty {
                        Text("No tasks")
                            .foregroundStyle(.secondary)
                    } else {
                        ForEach(tasks, id: \.id) { task in
                            Text(task.title ?? "Untitled")
                        }
                    }
                }
            }
        }
        .navigationTitle(project.name ?? "Project")
        .onAppear { sectionVM.fetchSections() }
    }
}
