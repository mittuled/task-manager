import CloudKit
import OSLog

// T051: CloudKit custom zone management service

public final class CloudKitZoneService: @unchecked Sendable {
    public let container: any CloudKitContainerProtocol
    public let personalDataZone: CKRecordZone
    public nonisolated(unsafe) var lastError: Error?

    public init(container: any CloudKitContainerProtocol) {
        self.container = container
        self.personalDataZone = CKRecordZone(zoneName: "PersonalData")
    }

    public func setupZones() async throws {
        Logger.sync.info("Setting up CloudKit zones")
        do {
            let _ = try await container.privateDatabase.save(personalDataZone)
            Logger.sync.info("PersonalData zone created/verified")
        } catch let error as CKError where error.code == .serverRejectedRequest || error.code == .zoneNotFound {
            Logger.sync.info("Zone setup handled gracefully: \(error.localizedDescription)")
        } catch {
            lastError = error
            Logger.sync.error("Zone setup failed: \(error.localizedDescription)")
            throw error
        }
    }
}
