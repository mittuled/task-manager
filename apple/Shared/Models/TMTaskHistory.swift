import Foundation
import CoreData

@objc(TMTaskHistory)
public class TMTaskHistory: NSManagedObject, @unchecked Sendable {

    // MARK: - Convenience Initializer

    public convenience init(context: NSManagedObjectContext) {
        // Always use coordinator-based lookup to avoid entity disambiguation with multiple containers
        if let coordinator = context.persistentStoreCoordinator,
           let entity = coordinator.managedObjectModel.entitiesByName["TMTaskHistory"] {
            self.init(entity: entity, insertInto: context)
            return
        }
        guard let entity = NSEntityDescription.entity(forEntityName: "TMTaskHistory", in: context) else {
            fatalError("TMTaskHistory entity not found in managed object model")
        }
        self.init(entity: entity, insertInto: context)
    }

    // MARK: - Attributes

    @NSManaged public var id: UUID?
    @NSManaged public var fieldChanged: String?
    @NSManaged public var oldValue: String?
    @NSManaged public var newValue: String?
    @NSManaged public var changedByID: String?
    @NSManaged public var changedByName: String?
    @NSManaged public var createdAt: Date?

    // MARK: - Relationships

    @NSManaged public var task: TMTask?
}
