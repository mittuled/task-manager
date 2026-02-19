import Foundation
import CoreData

// MARK: - TMTaskLabel Convenience Extensions (T027)

extension TMTaskLabel {

    // MARK: - Factory

    @discardableResult
    static func link(
        task: TMTask,
        label: TMLabel,
        in context: NSManagedObjectContext
    ) -> TMTaskLabel {
        let taskLabel = TMTaskLabel(context: context)
        taskLabel.id = UUID()
        taskLabel.task = task
        taskLabel.label = label
        return taskLabel
    }
}
