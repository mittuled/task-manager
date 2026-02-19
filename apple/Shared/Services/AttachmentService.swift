import Foundation
import CoreData

// T204: AttachmentService — add file/link attachments, delete, query, validate size

public final class AttachmentService: @unchecked Sendable {

    private let context: NSManagedObjectContext

    /// Maximum file size: 25 MB
    private static let maxFileSize = 25 * 1024 * 1024

    public init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Add File

    /// Creates a file attachment. Returns nil if data exceeds 25 MB.
    @discardableResult
    public func addFile(to task: TMTask, name: String, data: Data) -> TMAttachment? {
        guard data.count <= Self.maxFileSize else { return nil }
        let attachment = TMAttachment.create(for: task, name: name, type: .file, in: context)
        attachment.fileData = data
        return attachment
    }

    // MARK: - Add Link

    @discardableResult
    public func addLink(to task: TMTask, name: String, url: String) -> TMAttachment {
        let attachment = TMAttachment.create(for: task, name: name, type: .link, in: context)
        attachment.url = url
        return attachment
    }

    // MARK: - Delete

    public func delete(_ attachment: TMAttachment) {
        context.delete(attachment)
    }

    // MARK: - Query

    public func getAttachments(for task: TMTask) -> [TMAttachment] {
        let allAttachments = (task.attachments as? Set<TMAttachment>) ?? []
        return allAttachments.filter { !$0.isDeleted }
    }

    public func attachmentCount(for task: TMTask) -> Int {
        getAttachments(for: task).count
    }
}
