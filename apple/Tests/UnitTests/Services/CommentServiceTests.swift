import Testing
import CoreData
@testable import TaskManagerShared

// T234: RED phase tests for CommentService — comment CRUD and activity logging

@Suite("CommentService Tests", .serialized)
struct CommentServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "CommentProject", isShared: Bool = false) -> TMProject {
        let project = TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
        project.isShared = isShared
        return project
    }

    private func makeTask(title: String = "Comment Task", project: TMProject? = nil) -> TMTask {
        let proj = project ?? makeProject()
        let task = TMTask.create(in: controller.viewContext, title: "\(title)-\(UUID().uuidString.prefix(8))", project: proj)
        return task
    }

    // MARK: - Tests

    @Test("addComment creates TMComment with content, author, and task")
    func addComment() throws {
        let service = CommentService(context: controller.viewContext)
        let task = makeTask()

        let comment = service.addComment(to: task, content: "Great work!", authorID: "user-1", authorName: "Alice")

        #expect(comment.content == "Great work!")
        #expect(comment.authorID == "user-1")
        #expect(comment.authorName == "Alice")
        #expect(comment.task == task)
        #expect(comment.id != nil)
        #expect(comment.createdAt != nil)
    }

    @Test("deleteComment removes comment from context")
    func deleteComment() throws {
        let service = CommentService(context: controller.viewContext)
        let task = makeTask()
        let comment = service.addComment(to: task, content: "Delete me", authorID: "user-1", authorName: "Alice")

        service.deleteComment(comment)

        let comments = service.getComments(for: task)
        #expect(comments.isEmpty)
    }

    @Test("getComments returns all comments for task ordered by date")
    func getCommentsForTask() throws {
        let service = CommentService(context: controller.viewContext)
        let task = makeTask()

        let c1 = service.addComment(to: task, content: "First", authorID: "user-1", authorName: "Alice")
        c1.createdAt = Date().addingTimeInterval(-200)
        let c2 = service.addComment(to: task, content: "Second", authorID: "user-2", authorName: "Bob")
        c2.createdAt = Date().addingTimeInterval(-100)
        let c3 = service.addComment(to: task, content: "Third", authorID: "user-1", authorName: "Alice")
        c3.createdAt = Date()

        let comments = service.getComments(for: task)

        #expect(comments.count == 3)
        // Should be ordered by date ascending (oldest first)
        if comments.count == 3 {
            #expect(comments[0].content == "First")
            #expect(comments[1].content == "Second")
            #expect(comments[2].content == "Third")
        }
    }

    @Test("commentCount returns correct count for a task")
    func commentCount() throws {
        let service = CommentService(context: controller.viewContext)
        let task = makeTask()

        _ = service.addComment(to: task, content: "Comment 1", authorID: "user-1", authorName: "Alice")
        _ = service.addComment(to: task, content: "Comment 2", authorID: "user-2", authorName: "Bob")

        let count = service.commentCount(for: task)

        #expect(count == 2)
    }

    @Test("addComment logs activity when adding comment in shared project")
    func addCommentNotifiesMembersIfShared() throws {
        let project = makeProject(isShared: true)
        let task = makeTask(project: project)
        let activityService = ActivityService(context: controller.viewContext)
        let service = CommentService(context: controller.viewContext, activityService: activityService)

        _ = service.addComment(to: task, content: "Shared comment", authorID: "user-1", authorName: "Alice")

        let activities = activityService.getActivities(for: project, limit: nil)
        let commentActivities = activities.filter { $0.actionType == "commented" }
        #expect(commentActivities.count == 1)
    }
}
