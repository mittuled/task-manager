import Foundation
import CoreData

@objc(TMActivity)
public class TMActivity: NSManagedObject, @unchecked Sendable {

    public convenience init(context: NSManagedObjectContext) {
        if let coordinator = context.persistentStoreCoordinator,
           let entity = coordinator.managedObjectModel.entitiesByName["TMActivity"] {
            self.init(entity: entity, insertInto: context)
            return
        }
        let entity = NSEntityDescription.entity(forEntityName: "TMActivity", in: context)!
        self.init(entity: entity, insertInto: context)
    }

    // MARK: - Attributes

    @NSManaged public var id: UUID?
    @NSManaged public var actionType: String?
    @NSManaged public var actorID: String?
    @NSManaged public var actorName: String?
    @NSManaged public var targetType: String?
    @NSManaged public var targetID: String?
    @NSManaged public var targetTitle: String?
    @NSManaged public var details: String?
    @NSManaged public var createdAt: Date?

    // MARK: - Relationships

    @NSManaged public var project: TMProject?
}
