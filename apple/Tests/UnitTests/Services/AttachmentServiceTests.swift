import Testing
import CoreData
@testable import TaskManagerShared

// T202: RED phase tests for AttachmentService — add file, add link, delete, query, validation
// AttachmentService does NOT exist yet; these tests must fail to compile.

@Suite("AttachmentService Tests", .serialized)
struct AttachmentServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "AttachProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeTask(title: String = "Attach Task") -> TMTask {
        let project = makeProject()
        return TMTask.create(in: controller.viewContext, title: "\(title)-\(UUID().uuidString.prefix(8))", project: project)
    }

    // MARK: - Tests

    @Test("addFile creates attachment with type .file and fileData")
    func addFileAttachment() throws {
        let service = AttachmentService(context: controller.viewContext)
        let task = makeTask()
        let data = Data("Hello file".utf8)

        let attachment = try #require(service.addFile(to: task, name: "readme.txt", data: data))

        #expect(attachment.attachmentTypeValue == .file)
        #expect(attachment.fileData == data)
        #expect(attachment.name == "readme.txt")
        #expect(attachment.task == task)
        #expect(attachment.id != nil)
        #expect(attachment.createdAt != nil)
    }

    @Test("addLink creates attachment with type .link and url")
    func addLinkAttachment() throws {
        let service = AttachmentService(context: controller.viewContext)
        let task = makeTask()

        let attachment = service.addLink(to: task, name: "Google", url: "https://google.com")

        #expect(attachment.attachmentTypeValue == .link)
        #expect(attachment.url == "https://google.com")
        #expect(attachment.name == "Google")
        #expect(attachment.task == task)
        #expect(attachment.id != nil)
    }

    @Test("delete removes attachment from context")
    func deleteAttachment() throws {
        let service = AttachmentService(context: controller.viewContext)
        let task = makeTask()
        let attachment = service.addLink(to: task, name: "Link", url: "https://example.com")

        service.delete(attachment)

        let remaining = service.getAttachments(for: task)
        #expect(remaining.isEmpty)
    }

    @Test("getAttachments returns all attachments for a task")
    func getAttachmentsForTask() throws {
        let service = AttachmentService(context: controller.viewContext)
        let task = makeTask()
        service.addLink(to: task, name: "Link1", url: "https://a.com")
        service.addLink(to: task, name: "Link2", url: "https://b.com")
        let data = Data("small".utf8)
        service.addFile(to: task, name: "file.txt", data: data)

        let attachments = service.getAttachments(for: task)

        #expect(attachments.count == 3)
    }

    @Test("addFile rejects file data over 25MB and returns nil")
    func fileSizeValidation() throws {
        let service = AttachmentService(context: controller.viewContext)
        let task = makeTask()
        let oversized = Data(repeating: 0, count: 25 * 1024 * 1024 + 1)

        let attachment = service.addFile(to: task, name: "huge.bin", data: oversized)

        #expect(attachment == nil)
    }

    @Test("attachmentCount returns correct count for a task")
    func attachmentCount() throws {
        let service = AttachmentService(context: controller.viewContext)
        let task = makeTask()

        #expect(service.attachmentCount(for: task) == 0)

        service.addLink(to: task, name: "L1", url: "https://x.com")
        service.addLink(to: task, name: "L2", url: "https://y.com")

        #expect(service.attachmentCount(for: task) == 2)
    }
}
