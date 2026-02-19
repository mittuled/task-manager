import Foundation
import CoreData

// MARK: - TMComment Convenience Extensions (T028)

extension TMComment {

    // MARK: - Factory

    @discardableResult
    static func create(
        for task: TMTask,
        content: String,
        authorID: String,
        authorName: String,
        in context: NSManagedObjectContext
    ) -> TMComment {
        let comment = TMComment(context: context)
        comment.id = UUID()
        comment.content = content
        comment.authorID = authorID
        comment.authorName = authorName
        comment.createdAt = Date()
        comment.task = task
        return comment
    }
}
