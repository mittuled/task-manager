import Testing
import Foundation
@testable import TaskManagerShared

// T059: Tests for AuthenticationService — sign in, sign out, state management, keychain storage

// MARK: - Mock Keychain Service

final class MockKeychainService: KeychainServiceProtocol, @unchecked Sendable {
    var storage: [String: Data] = [:]
    var saveCallCount = 0
    var loadCallCount = 0
    var deleteCallCount = 0
    var shouldThrow: Error?

    func save(key: String, data: Data) throws {
        if let error = shouldThrow { throw error }
        saveCallCount += 1
        storage[key] = data
    }

    func load(key: String) throws -> Data? {
        if let error = shouldThrow { throw error }
        loadCallCount += 1
        return storage[key]
    }

    func delete(key: String) throws {
        if let error = shouldThrow { throw error }
        deleteCallCount += 1
        storage.removeValue(forKey: key)
    }
}

// MARK: - Tests

@Suite("AuthenticationService Tests")
struct AuthenticationServiceTests {

    @Test("Initial state is signed out")
    func initialStateIsSignedOut() {
        let keychain = MockKeychainService()
        let service = AuthenticationService(keychainService: keychain)
        #expect(service.authState == .signedOut)
    }

    @Test("Sign in transitions to signing in then signed in")
    func signInTransitionsCorrectly() async throws {
        let keychain = MockKeychainService()
        let service = AuthenticationService(keychainService: keychain)

        // Before sign in, state should be signed out
        #expect(service.authState == .signedOut)

        // Perform sign in (uses mocked Apple ID flow)
        try await service.signInWithApple()

        // After successful sign in, state should be signed in with a user ID
        if case .signedIn(let userID) = service.authState {
            #expect(!userID.isEmpty)
        } else {
            Issue.record("Expected authState to be .signedIn after successful sign in, got \(service.authState)")
        }

        // Keychain should have been used to persist credentials
        #expect(keychain.saveCallCount > 0)
    }

    @Test("Sign out clears user state")
    func signOutClearsUserState() async throws {
        let keychain = MockKeychainService()
        let service = AuthenticationService(keychainService: keychain)

        // Sign in first
        try await service.signInWithApple()
        #expect(service.authState != .signedOut)

        // Now sign out
        service.signOut()

        // State should return to signed out
        #expect(service.authState == .signedOut)

        // Keychain credentials should have been deleted
        #expect(keychain.deleteCallCount > 0)
    }

    @Test("Current user ID returns nil when signed out")
    func currentUserIDNilWhenSignedOut() {
        let keychain = MockKeychainService()
        let service = AuthenticationService(keychainService: keychain)
        #expect(service.currentUserID == nil)
    }

    @Test("Current user ID returns ID when signed in")
    func currentUserIDReturnsIDWhenSignedIn() async throws {
        let keychain = MockKeychainService()
        let service = AuthenticationService(keychainService: keychain)

        try await service.signInWithApple()

        #expect(service.currentUserID != nil)
        #expect(service.isSignedIn == true)

        // The currentUserID should match the user ID in the authState
        if case .signedIn(let userID) = service.authState {
            #expect(service.currentUserID == userID)
        } else {
            Issue.record("Expected authState to be .signedIn")
        }
    }
}
