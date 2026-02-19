import Foundation
import CoreData

// MARK: - NotificationPreferences (T181)

/// User preferences for notification filtering.
struct NotificationPreferences: Sendable {
    let disabledTypes: [NotificationType]

    init(disabledTypes: [NotificationType] = []) {
        self.disabledTypes = disabledTypes
    }
}

// MARK: - InAppNotificationService (T181)

/// Creates and manages in-app notifications.
final class InAppNotificationService {

    private let context: NSManagedObjectContext

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Create

    /// Creates a new notification entity.
    @discardableResult
    func createNotification(
        type: NotificationType,
        actorID: String,
        actorName: String,
        targetType: String,
        targetID: String,
        message: String
    ) -> TMNotification {
        TMNotification.create(
            in: context,
            type: type.rawValue,
            actorID: actorID,
            actorName: actorName,
            targetType: targetType,
            targetID: targetID,
            message: message
        )
    }

    // MARK: - Fetch

    /// Fetches all unread notifications for a user.
    func fetchUnread(for userID: String) -> [TMNotification] {
        let request = NSFetchRequest<TMNotification>(entityName: "TMNotification")
        request.predicate = NSPredicate(format: "recipientID == %@ AND isRead == NO", userID)
        request.sortDescriptors = [NSSortDescriptor(key: "createdAt", ascending: false)]
        return (try? context.fetch(request)) ?? []
    }

    /// Fetches unread notifications filtered by user preferences.
    func fetchUnread(for userID: String, preferences: NotificationPreferences) -> [TMNotification] {
        let all = fetchUnread(for: userID)
        guard !preferences.disabledTypes.isEmpty else { return all }
        let disabledRawValues = Set(preferences.disabledTypes.map(\.rawValue))
        return all.filter { notification in
            guard let type = notification.type else { return true }
            return !disabledRawValues.contains(type)
        }
    }

    // MARK: - Mark Read

    /// Marks a notification as read.
    func markRead(_ notification: TMNotification) {
        notification.isRead = true
    }

    // MARK: - Count

    /// Returns the count of unread notifications for a user.
    func unreadCount(for userID: String) -> Int {
        let request = NSFetchRequest<TMNotification>(entityName: "TMNotification")
        request.predicate = NSPredicate(format: "recipientID == %@ AND isRead == NO", userID)
        return (try? context.count(for: request)) ?? 0
    }
}
