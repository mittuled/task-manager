import Testing
import CoreData
@testable import TaskManagerShared

// T171: RED phase tests for InAppNotificationService — notification creation and management
// InAppNotificationService does NOT exist yet; these tests must fail to compile.

@Suite("InAppNotificationService Tests", .serialized)
struct InAppNotificationServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeService() -> InAppNotificationService {
        InAppNotificationService(context: controller.viewContext)
    }

    // MARK: - Tests

    @Test("Creates invitation notification when project is shared")
    func createInvitationNotification() throws {
        let service = makeService()

        let notification = service.createNotification(
            type: .invitation,
            actorID: "owner-001",
            actorName: "Alice",
            targetType: "project",
            targetID: UUID().uuidString,
            message: "Alice invited you to project 'Roadmap'"
        )

        #expect(notification.type == NotificationType.invitation.rawValue)
        #expect(notification.actorName == "Alice")
        #expect(notification.isRead == false)
    }

    @Test("Creates assignment notification when task is assigned")
    func createAssignmentNotification() throws {
        let service = makeService()

        let notification = service.createNotification(
            type: .taskAssigned,
            actorID: "editor-001",
            actorName: "Bob",
            targetType: "task",
            targetID: UUID().uuidString,
            message: "Bob assigned you to 'Fix login bug'"
        )

        #expect(notification.type == NotificationType.taskAssigned.rawValue)
        #expect(notification.targetType == "task")
    }

    @Test("Creates completion notification when task is completed")
    func createCompletionNotification() throws {
        let service = makeService()

        let notification = service.createNotification(
            type: .taskCompleted,
            actorID: "editor-001",
            actorName: "Carol",
            targetType: "task",
            targetID: UUID().uuidString,
            message: "Carol completed 'Design review'"
        )

        #expect(notification.type == NotificationType.taskCompleted.rawValue)
    }

    @Test("Creates comment notification when comment is added")
    func createCommentNotification() throws {
        let service = makeService()

        let notification = service.createNotification(
            type: .commentAdded,
            actorID: "viewer-001",
            actorName: "Dave",
            targetType: "comment",
            targetID: UUID().uuidString,
            message: "Dave commented on 'API integration'"
        )

        #expect(notification.type == NotificationType.commentAdded.rawValue)
        #expect(notification.actorID == "viewer-001")
    }

    @Test("Fetches unread notifications for a user")
    func fetchUnreadNotifications() throws {
        let service = makeService()
        let userID = "user-\(UUID().uuidString.prefix(8))"

        // Create multiple notifications for this user
        let n1 = service.createNotification(
            type: .invitation,
            actorID: "actor-001",
            actorName: "Alice",
            targetType: "project",
            targetID: UUID().uuidString,
            message: "Invite 1"
        )
        n1.recipientID = userID

        let n2 = service.createNotification(
            type: .taskAssigned,
            actorID: "actor-002",
            actorName: "Bob",
            targetType: "task",
            targetID: UUID().uuidString,
            message: "Assignment 1"
        )
        n2.recipientID = userID

        try controller.viewContext.save()

        let unread = service.fetchUnread(for: userID)
        #expect(unread.count == 2)
    }

    @Test("Mark notification as read")
    func markNotificationAsRead() throws {
        let service = makeService()
        let userID = "user-\(UUID().uuidString.prefix(8))"

        let notification = service.createNotification(
            type: .invitation,
            actorID: "actor-001",
            actorName: "Alice",
            targetType: "project",
            targetID: UUID().uuidString,
            message: "Please join my project"
        )
        notification.recipientID = userID
        try controller.viewContext.save()

        #expect(notification.isRead == false)

        service.markRead(notification)

        #expect(notification.isRead == true)

        // Unread count should be zero
        let count = service.unreadCount(for: userID)
        #expect(count == 0)
    }

    @Test("Notification preferences filter out disabled types")
    func notificationPreferencesFilterDisabledTypes() throws {
        let service = makeService()
        let userID = "user-\(UUID().uuidString.prefix(8))"

        // Create notifications of different types
        let n1 = service.createNotification(
            type: .invitation,
            actorID: "actor-001",
            actorName: "Alice",
            targetType: "project",
            targetID: UUID().uuidString,
            message: "Invite"
        )
        n1.recipientID = userID

        let n2 = service.createNotification(
            type: .commentAdded,
            actorID: "actor-002",
            actorName: "Bob",
            targetType: "comment",
            targetID: UUID().uuidString,
            message: "Comment"
        )
        n2.recipientID = userID
        try controller.viewContext.save()

        // Disable comment notifications for this user
        let preferences = NotificationPreferences(disabledTypes: [.commentAdded])
        let filtered = service.fetchUnread(for: userID, preferences: preferences)

        // Only invitation should be returned, comment is filtered out
        #expect(filtered.count == 1)
        #expect(filtered.first?.type == NotificationType.invitation.rawValue)
    }
}
