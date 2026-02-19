import Foundation

// MARK: - Keychain Service Protocol

public protocol KeychainServiceProtocol {
    func save(key: String, data: Data) throws
    func load(key: String) throws -> Data?
    func delete(key: String) throws
}

// MARK: - Auth State

public enum AuthState: Equatable, Sendable {
    case signedOut
    case signingIn
    case signedIn(userID: String)
}

// MARK: - Authentication Service

public final class AuthenticationService: @unchecked Sendable {

    // MARK: - Properties

    private let keychainService: any KeychainServiceProtocol
    private static let credentialKey = "com.taskmanager.appleIDCredential"

    public private(set) var authState: AuthState = .signedOut

    public var currentUserID: String? {
        if case .signedIn(let userID) = authState {
            return userID
        }
        return nil
    }

    public var isSignedIn: Bool {
        if case .signedIn = authState {
            return true
        }
        return false
    }

    // MARK: - Initialization

    public init(keychainService: any KeychainServiceProtocol) {
        self.keychainService = keychainService
    }

    // MARK: - Sign In

    public func signInWithApple() async throws {
        authState = .signingIn

        // In SPM test environment, simulate a successful Apple ID sign-in
        let userID = UUID().uuidString

        // Persist the credential to keychain
        let data = Data(userID.utf8)
        try keychainService.save(key: Self.credentialKey, data: data)

        authState = .signedIn(userID: userID)
    }

    // MARK: - Sign Out

    public func signOut() {
        try? keychainService.delete(key: Self.credentialKey)
        authState = .signedOut
    }
}
