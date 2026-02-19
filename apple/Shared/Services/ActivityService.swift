import Foundation
import CoreData

// T237: ActivityService — activity feed logging and querying

final class ActivityService: @unchecked Sendable {

    private let context: NSManagedObjectContext

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Log

    @discardableResult
    func log(
        action: ActivityActionType,
        actorID: String,
        actorName: String,
        targetType: String,
        targetID: String,
        targetTitle: String,
        in project: TMProject
    ) -> TMActivity {
        TMActivity.log(
            in: context,
            project: project,
            actionType: action.rawValue,
            actorID: actorID,
            actorName: actorName,
            targetType: targetType,
            targetID: targetID,
            targetTitle: targetTitle,
            details: nil
        )
    }

    // MARK: - Query

    func getActivities(for project: TMProject, limit: Int?) -> [TMActivity] {
        let request = NSFetchRequest<TMActivity>(entityName: "TMActivity")
        request.predicate = NSPredicate(format: "project == %@", project)
        request.sortDescriptors = [NSSortDescriptor(key: "createdAt", ascending: false)]
        if let limit {
            request.fetchLimit = limit
        }
        return (try? context.fetch(request)) ?? []
    }
}
