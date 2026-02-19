import CloudKit

// Protocol abstractions for CloudKit services to enable testability.
// CKContainer and CKDatabase cannot be used in SPM test environments
// (no app entitlements), so we abstract them behind protocols.

public protocol CloudKitDatabaseProtocol: Sendable {
    func save(_ recordZone: CKRecordZone) async throws -> CKRecordZone
    func save(_ subscription: CKSubscription) async throws -> CKSubscription
}

public protocol CloudKitContainerProtocol: Sendable {
    var containerIdentifier: String? { get }
    var privateDatabase: any CloudKitDatabaseProtocol { get }
    var sharedDatabase: any CloudKitDatabaseProtocol { get }
}

// MARK: - CKDatabase Conformance

extension CKDatabase: CloudKitDatabaseProtocol {
    public func save(_ recordZone: CKRecordZone) async throws -> CKRecordZone {
        try await withCheckedThrowingContinuation { continuation in
            self.save(recordZone) { zone, error in
                if let error { continuation.resume(throwing: error) }
                else if let zone { continuation.resume(returning: zone) }
                else { continuation.resume(throwing: CKError(.internalError)) }
            }
        }
    }

    public func save(_ subscription: CKSubscription) async throws -> CKSubscription {
        try await withCheckedThrowingContinuation { continuation in
            self.save(subscription) { sub, error in
                if let error { continuation.resume(throwing: error) }
                else if let sub { continuation.resume(returning: sub) }
                else { continuation.resume(throwing: CKError(.internalError)) }
            }
        }
    }
}

// MARK: - CKContainer Conformance

extension CKContainer: CloudKitContainerProtocol {
    public var privateDatabase: any CloudKitDatabaseProtocol {
        privateCloudDatabase
    }

    public var sharedDatabase: any CloudKitDatabaseProtocol {
        sharedCloudDatabase
    }
}
