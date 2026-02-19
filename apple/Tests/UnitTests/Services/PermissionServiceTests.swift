import Testing
import CoreData
@testable import TaskManagerShared

// T170: RED phase tests for PermissionService — role-based permission enforcement
// PermissionService does NOT exist yet; these tests must fail to compile.

@Suite("PermissionService Tests", .serialized)
struct PermissionServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "PermProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    /// Set up a shared project with an owner and a participant at the given role.
    private func makeSharedProject(
        ownerID: String = "owner-001",
        participantID: String = "participant-001",
        participantRole: MemberRole = .editor
    ) throws -> (project: TMProject, ownerID: String, participantID: String) {
        let project = makeProject(name: "Shared")
        project.isShared = true

        _ = TMProjectMembership.create(for: project, userID: ownerID, role: .owner, in: controller.viewContext)
        _ = TMProjectMembership.create(for: project, userID: participantID, role: participantRole, in: controller.viewContext)
        try controller.viewContext.save()

        return (project, ownerID, participantID)
    }

    // MARK: - Tests

    @Test("Owner can edit tasks in shared project")
    func ownerCanEditTasks() throws {
        let (project, ownerID, _) = try makeSharedProject()

        let service = PermissionService(context: controller.viewContext)
        let canEdit = service.canEditTask(userID: ownerID, in: project)

        #expect(canEdit == true)
    }

    @Test("Owner can delete project")
    func ownerCanDeleteProject() throws {
        let (project, ownerID, _) = try makeSharedProject()

        let service = PermissionService(context: controller.viewContext)
        let canDelete = service.canDeleteProject(userID: ownerID, in: project)

        #expect(canDelete == true)
    }

    @Test("Editor can edit tasks in shared project")
    func editorCanEditTasks() throws {
        let (project, _, participantID) = try makeSharedProject(participantRole: .editor)

        let service = PermissionService(context: controller.viewContext)
        let canEdit = service.canEditTask(userID: participantID, in: project)

        #expect(canEdit == true)
    }

    @Test("Editor cannot delete project")
    func editorCannotDeleteProject() throws {
        let (project, _, participantID) = try makeSharedProject(participantRole: .editor)

        let service = PermissionService(context: controller.viewContext)
        let canDelete = service.canDeleteProject(userID: participantID, in: project)

        #expect(canDelete == false)
    }

    @Test("Viewer cannot edit tasks")
    func viewerCannotEditTasks() throws {
        let (project, _, participantID) = try makeSharedProject(participantRole: .viewer)

        let service = PermissionService(context: controller.viewContext)
        let canEdit = service.canEditTask(userID: participantID, in: project)

        #expect(canEdit == false)
    }

    @Test("Viewer cannot manage members")
    func viewerCannotManageMembers() throws {
        let (project, _, participantID) = try makeSharedProject(participantRole: .viewer)

        let service = PermissionService(context: controller.viewContext)
        let canManage = service.canManageMembers(userID: participantID, in: project)

        #expect(canManage == false)
    }
}
