import Foundation
import CoreData

// MARK: - TMProjectMembership Convenience Extensions (T028)

extension TMProjectMembership {

    // MARK: - Enum Mapping

    var roleValue: MemberRole {
        get { MemberRole(rawValue: role) ?? .viewer }
        set { role = newValue.rawValue }
    }

    var invitationStatusValue: InvitationStatus {
        get { InvitationStatus(rawValue: invitationStatus) ?? .pending }
        set { invitationStatus = newValue.rawValue }
    }

    // MARK: - Factory

    @discardableResult
    static func create(
        for project: TMProject,
        userID: String,
        role: MemberRole,
        in context: NSManagedObjectContext
    ) -> TMProjectMembership {
        let membership = TMProjectMembership(context: context)
        membership.id = UUID()
        membership.userID = userID
        membership.roleValue = role
        membership.invitationStatusValue = .pending
        membership.joinedAt = Date()
        membership.project = project
        return membership
    }
}
