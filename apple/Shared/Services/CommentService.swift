import Foundation
import CoreData

// T239: CommentService — comment CRUD with optional activity logging

final class CommentService: @unchecked Sendable {

    private let context: NSManagedObjectContext
    private let activityService: ActivityService?

    init(context: NSManagedObjectContext, activityService: ActivityService? = nil) {
        self.context = context
        self.activityService = activityService
    }

    // MARK: - Add

    @discardableResult
    func addComment(
        to task: TMTask,
        content: String,
        authorID: String,
        authorName: String
    ) -> TMComment {
        let comment = TMComment.create(
            for: task,
            content: content,
            authorID: authorID,
            authorName: authorName,
            in: context
        )

        // Log activity if task belongs to a shared project
        if let project = task.project, project.isShared, let activityService {
            activityService.log(
                action: .commented,
                actorID: authorID,
                actorName: authorName,
                targetType: "task",
                targetID: task.id?.uuidString ?? "",
                targetTitle: task.title ?? "",
                in: project
            )
        }

        return comment
    }

    // MARK: - Delete

    func deleteComment(_ comment: TMComment) {
        context.delete(comment)
    }

    // MARK: - Query

    func getComments(for task: TMTask) -> [TMComment] {
        let allComments = (task.comments as? Set<TMComment>) ?? []
        return allComments
            .filter { !$0.isDeleted }
            .sorted { ($0.createdAt ?? .distantPast) < ($1.createdAt ?? .distantPast) }
    }

    func commentCount(for task: TMTask) -> Int {
        let allComments = (task.comments as? Set<TMComment>) ?? []
        return allComments.filter { !$0.isDeleted }.count
    }
}
