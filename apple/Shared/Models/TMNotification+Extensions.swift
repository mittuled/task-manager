import Foundation
import CoreData

// MARK: - TMNotification Convenience Extensions (T028)

extension TMNotification {

    // MARK: - Computed Property Aliases

    /// Alias for `notificationType` to match the naming convention used by consumers.
    var type: String? {
        get { notificationType }
        set { notificationType = newValue }
    }

    // MARK: - Factory

    @discardableResult
    static func create(
        in context: NSManagedObjectContext,
        type: String,
        actorID: String,
        actorName: String,
        targetType: String,
        targetID: String,
        message: String
    ) -> TMNotification {
        let notification = TMNotification(context: context)
        notification.id = UUID()
        notification.notificationType = type
        notification.isRead = false
        notification.actorID = actorID
        notification.actorName = actorName
        notification.targetType = targetType
        notification.targetID = targetID
        notification.message = message
        notification.createdAt = Date()
        return notification
    }
}
