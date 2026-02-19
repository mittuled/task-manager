import CloudKit
import OSLog

// T052: CloudKit subscription management service

public final class CloudKitSubscriptionService {
    public let container: any CloudKitContainerProtocol

    public init(container: any CloudKitContainerProtocol) {
        self.container = container
    }

    public var privateDatabaseSubscription: CKDatabaseSubscription? {
        let subscription = CKDatabaseSubscription(subscriptionID: "private-db-changes")
        let notificationInfo = CKSubscription.NotificationInfo()
        notificationInfo.shouldSendContentAvailable = true
        subscription.notificationInfo = notificationInfo
        return subscription
    }

    public var sharedDatabaseSubscription: CKDatabaseSubscription? {
        let subscription = CKDatabaseSubscription(subscriptionID: "shared-db-changes")
        let notificationInfo = CKSubscription.NotificationInfo()
        notificationInfo.shouldSendContentAvailable = true
        subscription.notificationInfo = notificationInfo
        return subscription
    }

    public func zoneSubscription(for zoneID: CKRecordZone.ID) -> CKRecordZoneSubscription? {
        let subscription = CKRecordZoneSubscription(zoneID: zoneID, subscriptionID: "zone-\(zoneID.zoneName)")
        let notificationInfo = CKSubscription.NotificationInfo()
        notificationInfo.shouldSendContentAvailable = true
        subscription.notificationInfo = notificationInfo
        return subscription
    }

    public func subscribe() async throws {
        Logger.sync.info("Setting up CloudKit subscriptions")
        if let privateSub = privateDatabaseSubscription {
            let _ = try await container.privateDatabase.save(privateSub)
        }
        if let sharedSub = sharedDatabaseSubscription {
            let _ = try await container.sharedDatabase.save(sharedSub)
        }
        Logger.sync.info("CloudKit subscriptions configured")
    }
}
