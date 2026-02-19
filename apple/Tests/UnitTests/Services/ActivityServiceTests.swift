import Testing
import CoreData
@testable import TaskManagerShared

// T233: RED phase tests for ActivityService — activity logging and querying

@Suite("ActivityService Tests", .serialized)
struct ActivityServiceTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Helpers

    private func makeProject(name: String = "ActivityProject") -> TMProject {
        TMProject.create(in: controller.viewContext, name: "\(name)-\(UUID().uuidString.prefix(8))")
    }

    private func makeTask(title: String = "Activity Task", project: TMProject? = nil) -> TMTask {
        let proj = project ?? makeProject()
        let task = TMTask.create(in: controller.viewContext, title: "\(title)-\(UUID().uuidString.prefix(8))", project: proj)
        return task
    }

    // MARK: - Tests

    @Test("log task creation creates activity with actionType created")
    func logTaskCreation() throws {
        let service = ActivityService(context: controller.viewContext)
        let project = makeProject()
        let task = makeTask(project: project)

        service.log(
            action: .created,
            actorID: "user-1",
            actorName: "Alice",
            targetType: "task",
            targetID: task.id?.uuidString ?? "",
            targetTitle: task.title ?? "",
            in: project
        )

        let activities = service.getActivities(for: project, limit: nil)
        #expect(activities.count == 1)
        #expect(activities.first?.actionType == "created")
    }

    @Test("log task completion creates activity with actionType completed")
    func logTaskCompletion() throws {
        let service = ActivityService(context: controller.viewContext)
        let project = makeProject()
        let task = makeTask(project: project)

        service.log(
            action: .completed,
            actorID: "user-1",
            actorName: "Alice",
            targetType: "task",
            targetID: task.id?.uuidString ?? "",
            targetTitle: task.title ?? "",
            in: project
        )

        let activities = service.getActivities(for: project, limit: nil)
        let completedActivities = activities.filter { $0.actionType == "completed" }
        #expect(completedActivities.count == 1)
    }

    @Test("log task assignment creates activity with actionType assigned")
    func logTaskAssignment() throws {
        let service = ActivityService(context: controller.viewContext)
        let project = makeProject()
        let task = makeTask(project: project)

        service.log(
            action: .assigned,
            actorID: "user-1",
            actorName: "Alice",
            targetType: "task",
            targetID: task.id?.uuidString ?? "",
            targetTitle: task.title ?? "",
            in: project
        )

        let activities = service.getActivities(for: project, limit: nil)
        let assignedActivities = activities.filter { $0.actionType == "assigned" }
        #expect(assignedActivities.count == 1)
    }

    @Test("log task move creates activity with actionType moved")
    func logTaskMove() throws {
        let service = ActivityService(context: controller.viewContext)
        let project = makeProject()
        let task = makeTask(project: project)

        service.log(
            action: .moved,
            actorID: "user-1",
            actorName: "Alice",
            targetType: "task",
            targetID: task.id?.uuidString ?? "",
            targetTitle: task.title ?? "",
            in: project
        )

        let activities = service.getActivities(for: project, limit: nil)
        let movedActivities = activities.filter { $0.actionType == "moved" }
        #expect(movedActivities.count == 1)
    }

    @Test("getActivities returns all activities for a project")
    func getActivitiesForProject() throws {
        let service = ActivityService(context: controller.viewContext)
        let project = makeProject()
        let task = makeTask(project: project)

        service.log(action: .created, actorID: "user-1", actorName: "Alice",
                     targetType: "task", targetID: task.id?.uuidString ?? "",
                     targetTitle: task.title ?? "", in: project)
        service.log(action: .completed, actorID: "user-2", actorName: "Bob",
                     targetType: "task", targetID: task.id?.uuidString ?? "",
                     targetTitle: task.title ?? "", in: project)
        service.log(action: .assigned, actorID: "user-1", actorName: "Alice",
                     targetType: "task", targetID: task.id?.uuidString ?? "",
                     targetTitle: task.title ?? "", in: project)

        let activities = service.getActivities(for: project, limit: nil)
        #expect(activities.count == 3)
    }

    @Test("activities ordered by date with most recent first")
    func activitiesOrderedByDate() throws {
        let service = ActivityService(context: controller.viewContext)
        let project = makeProject()
        let task = makeTask(project: project)

        // Create activities with staggered dates
        service.log(action: .created, actorID: "user-1", actorName: "Alice",
                     targetType: "task", targetID: task.id?.uuidString ?? "",
                     targetTitle: task.title ?? "", in: project)

        // Manually adjust date of most recent
        let activities1 = service.getActivities(for: project, limit: nil)
        activities1.first?.createdAt = Date().addingTimeInterval(-3600) // 1 hour ago

        service.log(action: .completed, actorID: "user-2", actorName: "Bob",
                     targetType: "task", targetID: task.id?.uuidString ?? "",
                     targetTitle: task.title ?? "", in: project)

        let activities = service.getActivities(for: project, limit: nil)
        #expect(activities.count == 2)

        // Most recent should be first
        if activities.count == 2 {
            let first = activities[0].createdAt ?? Date.distantPast
            let second = activities[1].createdAt ?? Date.distantPast
            #expect(first >= second)
        }
    }
}
