import Testing
import CoreData
@testable import TaskManagerShared

// T169: RED phase tests for ShareService — CKShare creation and participant management
// ShareService does NOT exist yet; these tests must fail to compile.

@Suite("ShareService Tests", .serialized)
struct ShareServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "SharedProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    // MARK: - Tests

    @Test("shareProject creates a CKShare and marks project as shared")
    func shareProjectMarksProjectAsShared() throws {
        let project = makeProject(name: "ToShare")
        try controller.viewContext.save()

        let service = ShareService(context: controller.viewContext)
        let sharedProject = try service.shareProject(project)

        #expect(sharedProject.isShared == true)

        // Verify owner membership was created
        let members = service.getMembers(for: sharedProject)
        #expect(members.count == 1)
        #expect(members.first?.role == MemberRole.owner.rawValue)
    }

    @Test("addParticipant adds a membership with editor role")
    func addParticipantWithEditorRole() throws {
        let project = makeProject(name: "EditorAdd")
        try controller.viewContext.save()

        let service = ShareService(context: controller.viewContext)
        let sharedProject = try service.shareProject(project)

        let membership = service.addParticipant(to: sharedProject, email: "editor@test.com", role: .editor)

        #expect(membership.role == MemberRole.editor.rawValue)
        #expect(membership.project == sharedProject)
    }

    @Test("addParticipant with viewer role creates viewer membership")
    func addParticipantWithViewerRole() throws {
        let project = makeProject(name: "ViewerAdd")
        try controller.viewContext.save()

        let service = ShareService(context: controller.viewContext)
        let sharedProject = try service.shareProject(project)

        let membership = service.addParticipant(to: sharedProject, email: "viewer@test.com", role: .viewer)

        #expect(membership.role == MemberRole.viewer.rawValue)
        #expect(membership.project == sharedProject)
    }

    @Test("removeParticipant removes membership from project")
    func removeParticipantRemovesMembership() throws {
        let project = makeProject(name: "RemoveParticipant")
        try controller.viewContext.save()

        let service = ShareService(context: controller.viewContext)
        let sharedProject = try service.shareProject(project)
        let membership = service.addParticipant(to: sharedProject, email: "toremove@test.com", role: .editor)
        try controller.viewContext.save()

        try service.removeParticipant(membership)
        try controller.viewContext.save()

        let members = service.getMembers(for: sharedProject)
        // Only owner should remain
        #expect(members.count == 1)
        #expect(members.first?.role == MemberRole.owner.rawValue)
    }

    @Test("getMembers returns all memberships for a project")
    func getMembersReturnsAllMemberships() throws {
        let project = makeProject(name: "AllMembers")
        try controller.viewContext.save()

        let service = ShareService(context: controller.viewContext)
        let sharedProject = try service.shareProject(project)
        _ = service.addParticipant(to: sharedProject, email: "member1@test.com", role: .editor)
        _ = service.addParticipant(to: sharedProject, email: "member2@test.com", role: .viewer)
        try controller.viewContext.save()

        let members = service.getMembers(for: sharedProject)

        // Owner + 2 added participants
        #expect(members.count == 3)
    }

    @Test("changeRole updates participant role from viewer to editor")
    func changeRoleUpdatesRole() throws {
        let project = makeProject(name: "ChangeRole")
        try controller.viewContext.save()

        let service = ShareService(context: controller.viewContext)
        let sharedProject = try service.shareProject(project)
        let membership = service.addParticipant(to: sharedProject, email: "upgrader@test.com", role: .viewer)
        try controller.viewContext.save()

        #expect(membership.role == MemberRole.viewer.rawValue)

        service.changeRole(for: membership, to: .editor)

        #expect(membership.role == MemberRole.editor.rawValue)
    }

    @Test("Cannot share already-shared project")
    func cannotShareAlreadySharedProject() throws {
        let project = makeProject(name: "AlreadyShared")
        try controller.viewContext.save()

        let service = ShareService(context: controller.viewContext)
        let sharedProject = try service.shareProject(project)

        #expect(sharedProject.isShared == true)

        // Sharing again should return error or the same project without duplicating
        #expect(throws: ShareServiceError.self) {
            try service.shareProject(sharedProject)
        }
    }

    @Test("Owner cannot be removed from shared project")
    func ownerCannotBeRemoved() throws {
        let project = makeProject(name: "OwnerProtect")
        try controller.viewContext.save()

        let service = ShareService(context: controller.viewContext)
        let sharedProject = try service.shareProject(project)

        let members = service.getMembers(for: sharedProject)
        let ownerMembership = try #require(members.first { $0.role == MemberRole.owner.rawValue })

        #expect(throws: ShareServiceError.self) {
            try service.removeParticipant(ownerMembership)
        }
    }
}
