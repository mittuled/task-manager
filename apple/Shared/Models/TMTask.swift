import Foundation
import CoreData

@objc(TMTask)
public class TMTask: NSManagedObject, @unchecked Sendable {

    // MARK: - Convenience Initializer

    public convenience init(context: NSManagedObjectContext) {
        // Always use coordinator-based lookup to avoid entity disambiguation with multiple containers
        if let coordinator = context.persistentStoreCoordinator,
           let entity = coordinator.managedObjectModel.entitiesByName["TMTask"] {
            self.init(entity: entity, insertInto: context)
            return
        }
        guard let entity = NSEntityDescription.entity(forEntityName: "TMTask", in: context) else {
            fatalError("TMTask entity not found in managed object model")
        }
        self.init(entity: entity, insertInto: context)
    }

    // MARK: - Attributes

    @NSManaged public var id: UUID?
    @NSManaged public var title: String?
    @NSManaged public var taskDescription: String?
    @NSManaged public var itemType: Int16
    @NSManaged public var isCompleted: Bool
    @NSManaged public var completedAt: Date?
    @NSManaged public var priority: Int16
    @NSManaged public var dueDate: Date?
    @NSManaged public var hasTime: Bool
    @NSManaged public var deadline: Date?
    @NSManaged public var recurrenceRule: String?
    @NSManaged public var recurrenceEndType: Int16
    @NSManaged public var recurrenceEndValue: String?
    @NSManaged public var isPinned: Bool
    @NSManaged public var sortOrder: Double
    @NSManaged public var createdAt: Date?
    @NSManaged public var modifiedAt: Date?
    @NSManaged public var creatorID: String?

    // MARK: - Relationships

    @NSManaged public var project: TMProject?
    @NSManaged public var section: TMSection?
    @NSManaged public var parentTask: TMTask?
    @NSManaged public var subTasks: NSSet?
    @NSManaged public var labels: NSSet?
    @NSManaged public var reminders: NSSet?
    @NSManaged public var attachments: NSSet?
    @NSManaged public var comments: NSSet?
    @NSManaged public var history: NSSet?
}
