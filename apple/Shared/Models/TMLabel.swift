import Foundation
import CoreData

@objc(TMLabel)
public class TMLabel: NSManagedObject, @unchecked Sendable {

    public convenience init(context: NSManagedObjectContext) {
        if let coordinator = context.persistentStoreCoordinator,
           let entity = coordinator.managedObjectModel.entitiesByName["TMLabel"] {
            self.init(entity: entity, insertInto: context)
            return
        }
        let entity = NSEntityDescription.entity(forEntityName: "TMLabel", in: context)!
        self.init(entity: entity, insertInto: context)
    }

    // MARK: - Attributes

    @NSManaged public var id: UUID?
    @NSManaged public var name: String?
    @NSManaged public var colorHex: String?
    @NSManaged public var isPublic: Bool
    @NSManaged public var sortOrder: Double
    @NSManaged public var ownerID: String?
    @NSManaged public var createdAt: Date?

    // MARK: - Relationships

    @NSManaged public var taskLabels: NSSet?
}
