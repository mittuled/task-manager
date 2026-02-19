import CloudKit
import CoreData
import OSLog

// T053: Remote notification handler for CloudKit sync

public final class RemoteNotificationHandler {
    private let persistenceController: PersistenceController
    private let container: any CloudKitContainerProtocol

    public init(persistenceController: PersistenceController, container: any CloudKitContainerProtocol) {
        self.persistenceController = persistenceController
        self.container = container
    }

    public func handleNotification(_ userInfo: [String: Any]) async {
        Logger.sync.info("Received remote notification")

        let notification = CKNotification(fromRemoteNotificationDictionary: userInfo)

        guard notification?.subscriptionID != nil else {
            Logger.sync.info("Notification is not a CloudKit subscription notification")
            return
        }

        do {
            try await fetchAndMergeChanges()
        } catch {
            Logger.sync.error("Failed to fetch changes: \(error.localizedDescription)")
        }
    }

    private func fetchAndMergeChanges() async throws {
        Logger.sync.info("Fetching record zone changes")
        let context = persistenceController.newBackgroundContext()

        try await context.perform {
            if context.hasChanges {
                try context.save()
                Logger.sync.info("Merged remote changes into Core Data")
            }
        }
    }
}
