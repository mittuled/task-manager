import Foundation
import CoreData

@objc(TMProject)
public class TMProject: NSManagedObject, @unchecked Sendable {

    // MARK: - Convenience Initializer

    public convenience init(context: NSManagedObjectContext) {
        if let coordinator = context.persistentStoreCoordinator,
           let entity = coordinator.managedObjectModel.entitiesByName["TMProject"] {
            self.init(entity: entity, insertInto: context)
            return
        }
        let entity = NSEntityDescription.entity(forEntityName: "TMProject", in: context)!
        self.init(entity: entity, insertInto: context)
    }

    // MARK: - Attributes

    @NSManaged public var id: UUID?
    @NSManaged public var name: String?
    @NSManaged public var colorHex: String?
    @NSManaged public var icon: String?
    @NSManaged public var iconType: Int16
    @NSManaged public var viewMode: Int16
    @NSManaged public var isArchived: Bool
    @NSManaged public var isInbox: Bool
    @NSManaged public var isShared: Bool
    @NSManaged public var sortOrder: Double
    @NSManaged public var createdAt: Date?
    @NSManaged public var modifiedAt: Date?

    // MARK: - Relationships

    @NSManaged public var tasks: NSSet?
    @NSManaged public var sections: NSSet?
    @NSManaged public var parentProject: TMProject?
    @NSManaged public var childProjects: NSSet?
    @NSManaged public var memberships: NSSet?
    @NSManaged public var activities: NSSet?
}
