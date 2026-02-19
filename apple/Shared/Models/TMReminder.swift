import Foundation
import CoreData

@objc(TMReminder)
public class TMReminder: NSManagedObject, @unchecked Sendable {

    public convenience init(context: NSManagedObjectContext) {
        if let coordinator = context.persistentStoreCoordinator,
           let entity = coordinator.managedObjectModel.entitiesByName["TMReminder"] {
            self.init(entity: entity, insertInto: context)
            return
        }
        let entity = NSEntityDescription.entity(forEntityName: "TMReminder", in: context)!
        self.init(entity: entity, insertInto: context)
    }

    // MARK: - Attributes

    @NSManaged public var id: UUID?
    @NSManaged public var reminderType: Int16
    @NSManaged public var absoluteTime: Date?
    @NSManaged public var relativeOffset: Int64
    @NSManaged public var isFired: Bool

    // MARK: - Relationships

    @NSManaged public var task: TMTask?
}
