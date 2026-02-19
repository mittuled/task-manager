import Foundation
import Observation

@Observable
public final class UserProfileViewModel {

    private let authService: AuthenticationService

    public var displayName: String
    public var userID: String? { authService.currentUserID }
    public var isSignedIn: Bool { authService.isSignedIn }

    public init(authenticationService: AuthenticationService) {
        self.authService = authenticationService
        self.displayName = "User"
    }

    public func signOut() {
        authService.signOut()
    }
}
