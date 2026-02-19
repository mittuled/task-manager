import Foundation
import CoreData

// MARK: - TMAttachment Convenience Extensions (T027)

extension TMAttachment {

    // MARK: - Enum Mapping

    var attachmentTypeValue: AttachmentType {
        get { AttachmentType(rawValue: attachmentType) ?? .file }
        set { attachmentType = newValue.rawValue }
    }

    // MARK: - Factory

    @discardableResult
    static func create(
        for task: TMTask,
        name: String,
        type: AttachmentType,
        in context: NSManagedObjectContext
    ) -> TMAttachment {
        let attachment = TMAttachment(context: context)
        attachment.id = UUID()
        attachment.name = name
        attachment.attachmentTypeValue = type
        attachment.createdAt = Date()
        attachment.task = task
        return attachment
    }
}
