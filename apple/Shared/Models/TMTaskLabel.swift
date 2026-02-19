import Foundation
import CoreData

@objc(TMTaskLabel)
public class TMTaskLabel: NSManagedObject, @unchecked Sendable {

    public convenience init(context: NSManagedObjectContext) {
        if let coordinator = context.persistentStoreCoordinator,
           let entity = coordinator.managedObjectModel.entitiesByName["TMTaskLabel"] {
            self.init(entity: entity, insertInto: context)
            return
        }
        let entity = NSEntityDescription.entity(forEntityName: "TMTaskLabel", in: context)!
        self.init(entity: entity, insertInto: context)
    }

    // MARK: - Attributes

    @NSManaged public var id: UUID?

    // MARK: - Relationships

    @NSManaged public var task: TMTask?
    @NSManaged public var label: TMLabel?
}
