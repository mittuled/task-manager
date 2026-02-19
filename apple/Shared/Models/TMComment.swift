import Foundation
import CoreData

@objc(TMComment)
public class TMComment: NSManagedObject, @unchecked Sendable {

    public convenience init(context: NSManagedObjectContext) {
        if let coordinator = context.persistentStoreCoordinator,
           let entity = coordinator.managedObjectModel.entitiesByName["TMComment"] {
            self.init(entity: entity, insertInto: context)
            return
        }
        let entity = NSEntityDescription.entity(forEntityName: "TMComment", in: context)!
        self.init(entity: entity, insertInto: context)
    }

    // MARK: - Attributes

    @NSManaged public var id: UUID?
    @NSManaged public var content: String?
    @NSManaged public var authorID: String?
    @NSManaged public var authorName: String?
    @NSManaged public var createdAt: Date?

    // MARK: - Relationships

    @NSManaged public var task: TMTask?
}
