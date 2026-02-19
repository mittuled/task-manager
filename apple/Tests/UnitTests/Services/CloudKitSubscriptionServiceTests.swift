import Testing
import CloudKit
@testable import TaskManagerShared

@Suite("CloudKitSubscriptionService Tests")
struct CloudKitSubscriptionServiceTests {
    @Test("Creates database subscription for private database")
    func createsDatabaseSubscription() async throws {
        let container = MockCloudKitContainer()
        let service = CloudKitSubscriptionService(container: container)
        let subscription = service.privateDatabaseSubscription
        #expect(subscription != nil)
    }

    @Test("Creates zone subscription for specific project zone")
    func createsZoneSubscription() async throws {
        let container = MockCloudKitContainer()
        let service = CloudKitSubscriptionService(container: container)
        let zoneID = CKRecordZone.ID(zoneName: "PersonalData", ownerName: CKCurrentUserDefaultName)
        let subscription = service.zoneSubscription(for: zoneID)
        #expect(subscription != nil)
    }

    @Test("Subscription includes silent notification info")
    func subscriptionIncludesSilentNotification() async throws {
        let container = MockCloudKitContainer()
        let service = CloudKitSubscriptionService(container: container)
        let subscription = service.privateDatabaseSubscription
        #expect(subscription?.notificationInfo?.shouldSendContentAvailable == true)
    }

    @Test("Subscribes to shared database changes")
    func subscribesToSharedDatabase() async throws {
        let container = MockCloudKitContainer()
        let service = CloudKitSubscriptionService(container: container)
        let subscription = service.sharedDatabaseSubscription
        #expect(subscription != nil)
    }
}
