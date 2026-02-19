import Foundation
import CoreData

@objc(TMUserSettings)
public class TMUserSettings: NSManagedObject, @unchecked Sendable {

    public convenience init(context: NSManagedObjectContext) {
        if let coordinator = context.persistentStoreCoordinator,
           let entity = coordinator.managedObjectModel.entitiesByName["TMUserSettings"] {
            self.init(entity: entity, insertInto: context)
            return
        }
        let entity = NSEntityDescription.entity(forEntityName: "TMUserSettings", in: context)!
        self.init(entity: entity, insertInto: context)
    }

    // MARK: - Attributes

    @NSManaged public var id: UUID?
    @NSManaged public var theme: Int16
    @NSManaged public var fontScale: Double
    @NSManaged public var isSlimMode: Bool
    @NSManaged public var homeView: String?
    @NSManaged public var clockFormat: Int16
    @NSManaged public var startOfWeek: Int16
    @NSManaged public var defaultPriority: Int16
    @NSManaged public var completionDelay: Bool
    @NSManaged public var completionSound: Bool
    @NSManaged public var underlineCompleted: Bool
    @NSManaged public var showDescriptionPreview: Bool
    @NSManaged public var smartDateParsing: Bool
    @NSManaged public var markdownEnabled: Bool
    @NSManaged public var spellCheckEnabled: Bool
    @NSManaged public var sidebarViews: String?
    @NSManaged public var quickAddRememberProject: Bool
    @NSManaged public var quickAddKeepAdding: Bool
    @NSManaged public var quickAddKeepProperties: Bool
    @NSManaged public var newTaskPosition: Int16
}
