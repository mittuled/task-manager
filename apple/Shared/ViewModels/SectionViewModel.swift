import Foundation
import CoreData
import Observation

// MARK: - SectionViewModel (T096)

@Observable
final class SectionViewModel: @unchecked Sendable {

    private let context: NSManagedObjectContext
    private let project: TMProject

    var sections: [TMSection] = []

    init(context: NSManagedObjectContext, project: TMProject) {
        self.context = context
        self.project = project
    }

    // MARK: - Fetch

    func fetchSections() {
        let request = NSFetchRequest<TMSection>(entityName: "TMSection")
        request.predicate = NSPredicate(format: "project == %@", project)
        request.sortDescriptors = [NSSortDescriptor(key: "sortOrder", ascending: true)]

        do {
            sections = try context.fetch(request)
        } catch {
            sections = []
        }
    }

    // MARK: - Create

    @discardableResult
    func createSection(name: String) -> TMSection {
        let section = TMSection.create(in: context, name: name, project: project)

        // Set sortOrder to current count of sections for this project
        fetchSections()
        section.sortOrder = Double(sections.count)

        try? context.save()
        return section
    }

    // MARK: - Update

    func updateSection(_ section: TMSection) {
        try? context.save()
    }

    // MARK: - Delete

    func deleteSection(_ section: TMSection) {
        context.delete(section)
        try? context.save()
    }

    // MARK: - Reorder

    func reorderSection(_ section: TMSection, to index: Int) {
        fetchSections()
        var ordered = sections.filter { $0.id != section.id }
        let targetIndex = min(index, ordered.count)
        ordered.insert(section, at: targetIndex)
        for (i, s) in ordered.enumerated() {
            s.sortOrder = Double(i)
        }
        try? context.save()
    }
}
