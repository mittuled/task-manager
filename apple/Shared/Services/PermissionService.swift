import Foundation
import CoreData

// MARK: - PermissionService (T178)

/// Enforces role-based permissions for shared projects.
final class PermissionService {

    private let context: NSManagedObjectContext

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Permission Checks

    /// Returns true if the user can edit tasks in the project (owner or editor).
    func canEditTask(userID: String, in project: TMProject) -> Bool {
        guard let role = findRole(userID: userID, in: project) else { return false }
        return role == .owner || role == .editor
    }

    /// Returns true if the user can delete the project (owner only).
    func canDeleteProject(userID: String, in project: TMProject) -> Bool {
        guard let role = findRole(userID: userID, in: project) else { return false }
        return role == .owner
    }

    /// Returns true if the user can manage members (owner only).
    func canManageMembers(userID: String, in project: TMProject) -> Bool {
        guard let role = findRole(userID: userID, in: project) else { return false }
        return role == .owner
    }

    // MARK: - Private

    private func findRole(userID: String, in project: TMProject) -> MemberRole? {
        let request = NSFetchRequest<TMProjectMembership>(entityName: "TMProjectMembership")
        request.predicate = NSPredicate(format: "project == %@ AND userID == %@", project, userID)
        request.fetchLimit = 1
        guard let membership = (try? context.fetch(request))?.first else { return nil }
        return membership.roleValue
    }
}
