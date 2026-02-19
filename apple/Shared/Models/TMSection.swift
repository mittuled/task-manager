import Foundation
import CoreData

@objc(TMSection)
public class TMSection: NSManagedObject, @unchecked Sendable {

    public convenience init(context: NSManagedObjectContext) {
        if let coordinator = context.persistentStoreCoordinator,
           let entity = coordinator.managedObjectModel.entitiesByName["TMSection"] {
            self.init(entity: entity, insertInto: context)
            return
        }
        let entity = NSEntityDescription.entity(forEntityName: "TMSection", in: context)!
        self.init(entity: entity, insertInto: context)
    }

    // MARK: - Attributes

    @NSManaged public var id: UUID?
    @NSManaged public var name: String?
    @NSManaged public var sortOrder: Double
    @NSManaged public var createdAt: Date?

    // MARK: - Relationships

    @NSManaged public var project: TMProject?
    @NSManaged public var tasks: NSSet?
}
