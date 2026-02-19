import Foundation
import CoreData

// MARK: - TMLabel Convenience Extensions (T027)

extension TMLabel {

    // MARK: - Factory

    @discardableResult
    static func create(
        in context: NSManagedObjectContext,
        name: String,
        colorHex: String
    ) -> TMLabel {
        let label = TMLabel(context: context)
        label.id = UUID()
        label.name = name
        label.colorHex = colorHex
        label.createdAt = Date()
        return label
    }
}
