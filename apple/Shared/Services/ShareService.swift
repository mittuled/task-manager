import Foundation
import CoreData

// MARK: - ShareServiceError (T175)

enum ShareServiceError: Error {
    case alreadyShared
    case cannotRemoveOwner
}

// MARK: - ShareService (T175)

/// Manages CKShare creation and participant management for shared projects.
final class ShareService {

    private let context: NSManagedObjectContext

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Share Project

    /// Marks a project as shared and creates owner membership.
    /// Throws `ShareServiceError.alreadyShared` if project is already shared.
    @discardableResult
    func shareProject(_ project: TMProject) throws -> TMProject {
        guard !project.isShared else {
            throw ShareServiceError.alreadyShared
        }
        project.isShared = true
        project.modifiedAt = Date()

        // Create owner membership
        let membership = TMProjectMembership.create(
            for: project,
            userID: "owner",
            role: .owner,
            in: context
        )
        membership.invitationStatusValue = .accepted

        return project
    }

    // MARK: - Participant Management

    /// Adds a participant to a shared project with the given role.
    @discardableResult
    func addParticipant(to project: TMProject, email: String, role: MemberRole) -> TMProjectMembership {
        let membership = TMProjectMembership.create(
            for: project,
            userID: email,
            role: role,
            in: context
        )
        membership.invitationStatusValue = .pending
        return membership
    }

    /// Removes a participant membership. Throws if the membership is an owner.
    func removeParticipant(_ membership: TMProjectMembership) throws {
        guard membership.roleValue != .owner else {
            throw ShareServiceError.cannotRemoveOwner
        }
        context.delete(membership)
    }

    /// Returns all memberships for a project, excluding any pending deletions.
    func getMembers(for project: TMProject) -> [TMProjectMembership] {
        let request = NSFetchRequest<TMProjectMembership>(entityName: "TMProjectMembership")
        request.predicate = NSPredicate(format: "project == %@", project)
        let results = (try? context.fetch(request)) ?? []
        return results.filter { !$0.isDeleted }
    }

    /// Changes the role of a membership.
    func changeRole(for membership: TMProjectMembership, to role: MemberRole) {
        membership.roleValue = role
    }
}
