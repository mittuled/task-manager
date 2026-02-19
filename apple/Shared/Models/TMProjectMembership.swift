import Foundation
import CoreData

@objc(TMProjectMembership)
public class TMProjectMembership: NSManagedObject, @unchecked Sendable {

    public convenience init(context: NSManagedObjectContext) {
        if let coordinator = context.persistentStoreCoordinator,
           let entity = coordinator.managedObjectModel.entitiesByName["TMProjectMembership"] {
            self.init(entity: entity, insertInto: context)
            return
        }
        let entity = NSEntityDescription.entity(forEntityName: "TMProjectMembership", in: context)!
        self.init(entity: entity, insertInto: context)
    }

    // MARK: - Attributes

    @NSManaged public var id: UUID?
    @NSManaged public var userID: String?
    @NSManaged public var userEmail: String?
    @NSManaged public var displayName: String?
    @NSManaged public var role: Int16
    @NSManaged public var invitationStatus: Int16
    @NSManaged public var joinedAt: Date?

    // MARK: - Relationships

    @NSManaged public var project: TMProject?
}
