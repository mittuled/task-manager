import Testing
import CloudKit
@testable import TaskManagerShared

// Mock CloudKit database that records save operations
final class MockCloudKitDatabase: CloudKitDatabaseProtocol, @unchecked Sendable {
    var savedZones: [CKRecordZone] = []
    var savedSubscriptions: [CKSubscription] = []
    var shouldThrow: Error?

    func save(_ recordZone: CKRecordZone) async throws -> CKRecordZone {
        if let error = shouldThrow { throw error }
        savedZones.append(recordZone)
        return recordZone
    }

    func save(_ subscription: CKSubscription) async throws -> CKSubscription {
        if let error = shouldThrow { throw error }
        savedSubscriptions.append(subscription)
        return subscription
    }
}

// Mock CloudKit container that uses mock databases
final class MockCloudKitContainer: CloudKitContainerProtocol, @unchecked Sendable {
    let containerIdentifier: String?
    let mockPrivateDB = MockCloudKitDatabase()
    let mockSharedDB = MockCloudKitDatabase()

    var privateDatabase: any CloudKitDatabaseProtocol { mockPrivateDB }
    var sharedDatabase: any CloudKitDatabaseProtocol { mockSharedDB }

    init(identifier: String = "iCloud.com.taskmanager.app") {
        self.containerIdentifier = identifier
    }
}

@Suite("CloudKitZoneService Tests")
struct CloudKitZoneServiceTests {
    @Test("Creates PersonalData custom zone on first launch")
    func createsPersonalDataZone() async throws {
        let container = MockCloudKitContainer()
        let service = CloudKitZoneService(container: container)
        let zone = service.personalDataZone
        #expect(zone.zoneID.zoneName == "PersonalData")
    }

    @Test("Zone setup succeeds with valid container")
    func zoneSetupSucceeds() async throws {
        let container = MockCloudKitContainer()
        let service = CloudKitZoneService(container: container)
        try await service.setupZones()
        #expect(container.mockPrivateDB.savedZones.count == 1)
        #expect(container.mockPrivateDB.savedZones.first?.zoneID.zoneName == "PersonalData")
    }

    @Test("Handles zone already exists gracefully")
    func handlesZoneAlreadyExists() async throws {
        let container = MockCloudKitContainer()
        let service = CloudKitZoneService(container: container)
        try await service.setupZones()
        try await service.setupZones()
        #expect(container.mockPrivateDB.savedZones.count == 2)
    }

    @Test("Reports zone creation error")
    func reportsZoneCreationError() async throws {
        let container = MockCloudKitContainer()
        container.mockPrivateDB.shouldThrow = CKError(CKError.Code.networkFailure)
        let service = CloudKitZoneService(container: container)
        #expect(service.lastError == nil)
        do {
            try await service.setupZones()
            Issue.record("Expected setupZones to throw")
        } catch {
            #expect(service.lastError != nil)
        }
    }
}
