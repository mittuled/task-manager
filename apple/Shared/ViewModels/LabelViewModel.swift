import Foundation
import CoreData
import Observation

// MARK: - LabelViewModel (T141)

@Observable
final class LabelViewModel: @unchecked Sendable {

    private let context: NSManagedObjectContext

    var labels: [TMLabel] = []

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Fetch

    func fetchLabels() {
        let request = NSFetchRequest<TMLabel>(entityName: "TMLabel")
        request.sortDescriptors = [NSSortDescriptor(key: "createdAt", ascending: true)]

        do {
            labels = try context.fetch(request)
        } catch {
            labels = []
        }
    }

    // MARK: - Create

    @discardableResult
    func createLabel(name: String, colorHex: String) -> TMLabel {
        let label = TMLabel.create(in: context, name: name, colorHex: colorHex)
        try? context.save()
        return label
    }

    // MARK: - Update

    func updateLabel(_ label: TMLabel, name: String?, colorHex: String?) {
        if let name {
            label.name = name
        }
        if let colorHex {
            label.colorHex = colorHex
        }
        try? context.save()
    }

    // MARK: - Delete

    func deleteLabel(_ label: TMLabel) {
        context.delete(label)
        try? context.save()
    }

    // MARK: - Assign / Remove Label

    func assignLabel(_ label: TMLabel, to task: TMTask) {
        TMTaskLabel.link(task: task, label: label, in: context)
        try? context.save()
    }

    func removeLabel(_ label: TMLabel, from task: TMTask) {
        let taskLabels = task.labels as? Set<TMTaskLabel> ?? []
        if let linkToRemove = taskLabels.first(where: { $0.label == label }) {
            context.delete(linkToRemove)
            try? context.save()
        }
    }

    // MARK: - Task Count

    func taskCount(for label: TMLabel) -> Int {
        let taskLabels = label.taskLabels as? Set<TMTaskLabel> ?? []
        return taskLabels.count
    }

    // MARK: - Toggle Public

    func togglePublic(_ label: TMLabel) {
        label.isPublic.toggle()
        try? context.save()
    }
}
