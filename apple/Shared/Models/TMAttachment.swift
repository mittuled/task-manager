import Foundation
import CoreData

@objc(TMAttachment)
public class TMAttachment: NSManagedObject, @unchecked Sendable {

    public convenience init(context: NSManagedObjectContext) {
        if let coordinator = context.persistentStoreCoordinator,
           let entity = coordinator.managedObjectModel.entitiesByName["TMAttachment"] {
            self.init(entity: entity, insertInto: context)
            return
        }
        let entity = NSEntityDescription.entity(forEntityName: "TMAttachment", in: context)!
        self.init(entity: entity, insertInto: context)
    }

    // MARK: - Attributes

    @NSManaged public var id: UUID?
    @NSManaged public var name: String?
    @NSManaged public var attachmentType: Int16
    @NSManaged public var url: String?
    @NSManaged public var fileData: Data?
    @NSManaged public var createdAt: Date?

    // MARK: - Relationships

    @NSManaged public var task: TMTask?
}
