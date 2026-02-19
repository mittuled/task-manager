import Foundation
import CoreData

// MARK: - TMActivity Convenience Extensions (T028)

extension TMActivity {

    // MARK: - Factory

    @discardableResult
    static func log(
        in context: NSManagedObjectContext,
        project: TMProject,
        actionType: String,
        actorID: String,
        actorName: String,
        targetType: String,
        targetID: String,
        targetTitle: String,
        details: String?
    ) -> TMActivity {
        let activity = TMActivity(context: context)
        activity.id = UUID()
        activity.actionType = actionType
        activity.actorID = actorID
        activity.actorName = actorName
        activity.targetType = targetType
        activity.targetID = targetID
        activity.targetTitle = targetTitle
        activity.details = details
        activity.createdAt = Date()
        activity.project = project
        return activity
    }
}
