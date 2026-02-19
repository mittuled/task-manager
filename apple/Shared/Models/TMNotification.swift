import Foundation
import CoreData

@objc(TMNotification)
public class TMNotification: NSManagedObject, @unchecked Sendable {

    public convenience init(context: NSManagedObjectContext) {
        if let coordinator = context.persistentStoreCoordinator,
           let entity = coordinator.managedObjectModel.entitiesByName["TMNotification"] {
            self.init(entity: entity, insertInto: context)
            return
        }
        let entity = NSEntityDescription.entity(forEntityName: "TMNotification", in: context)!
        self.init(entity: entity, insertInto: context)
    }

    // MARK: - Attributes

    @NSManaged public var id: UUID?
    @NSManaged public var notificationType: String?
    @NSManaged public var isRead: Bool
    @NSManaged public var actorID: String?
    @NSManaged public var actorName: String?
    @NSManaged public var targetType: String?
    @NSManaged public var targetID: String?
    @NSManaged public var message: String?
    @NSManaged public var createdAt: Date?
    @NSManaged public var recipientID: String?
}
