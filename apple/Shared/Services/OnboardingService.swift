import Foundation
import CoreData

// MARK: - Onboarding Service

public final class OnboardingService: Sendable {

    private let persistenceController: PersistenceController

    public init(persistenceController: PersistenceController) {
        self.persistenceController = persistenceController
    }

    // MARK: - First Launch Setup

    public func performFirstLaunchSetup() async throws {
        let context = persistenceController.viewContext

        try context.performAndWait {
            try createInboxProjectIfNeeded(context: context)
            try createDefaultLabelsIfNeeded(context: context)
            try createUserSettingsIfNeeded(context: context)
            try createTutorialProjectIfNeeded(context: context)

            if context.hasChanges {
                try context.save()
            }
        }
    }

    // MARK: - Private Helpers

    private func createInboxProjectIfNeeded(context: NSManagedObjectContext) throws {
        let request = NSFetchRequest<TMProject>(entityName: "TMProject")
        request.predicate = NSPredicate(format: "isInbox == YES")
        let existing = try context.fetch(request)
        guard existing.isEmpty else { return }

        let inbox = createEntity(TMProject.self, in: context)
        inbox.id = UUID()
        inbox.name = "Inbox"
        inbox.isInbox = true
        inbox.createdAt = Date()
        inbox.modifiedAt = Date()
        inbox.sortOrder = 0
    }

    private func createDefaultLabelsIfNeeded(context: NSManagedObjectContext) throws {
        let request = NSFetchRequest<TMLabel>(entityName: "TMLabel")
        let existing = try context.fetch(request)
        let existingNames = Set(existing.compactMap { $0.name })

        let defaults: [(String, String)] = [
            ("Personal", "#4A90D9"),
            ("Work", "#E67E22"),
            ("Urgent", "#E74C3C")
        ]

        for (index, (name, color)) in defaults.enumerated() {
            guard !existingNames.contains(name) else { continue }
            let label = createEntity(TMLabel.self, in: context)
            label.id = UUID()
            label.name = name
            label.colorHex = color
            label.sortOrder = Double(index)
            label.createdAt = Date()
        }
    }

    private func createUserSettingsIfNeeded(context: NSManagedObjectContext) throws {
        let request = NSFetchRequest<TMUserSettings>(entityName: "TMUserSettings")
        let existing = try context.fetch(request)
        guard existing.isEmpty else { return }

        let settings = createEntity(TMUserSettings.self, in: context)
        settings.id = UUID()
        settings.theme = AppTheme.system.rawValue
        settings.fontScale = 1.0
        settings.isSlimMode = false
        settings.homeView = "inbox"
    }

    private func createTutorialProjectIfNeeded(context: NSManagedObjectContext) throws {
        let request = NSFetchRequest<TMProject>(entityName: "TMProject")
        request.predicate = NSPredicate(format: "isInbox == NO")
        let existing = try context.fetch(request)
        guard existing.isEmpty else { return }

        let tutorial = createEntity(TMProject.self, in: context)
        tutorial.id = UUID()
        tutorial.name = "Getting Started"
        tutorial.isInbox = false
        tutorial.createdAt = Date()
        tutorial.modifiedAt = Date()
        tutorial.sortOrder = 1

        let sampleTasks = [
            "Welcome to Task Manager! Tap to see details.",
            "Try creating your first task using the + button."
        ]

        for (index, title) in sampleTasks.enumerated() {
            let task = createEntity(TMTask.self, in: context)
            task.id = UUID()
            task.title = title
            task.project = tutorial
            task.sortOrder = Double(index)
            task.createdAt = Date()
            task.modifiedAt = Date()
        }
    }

    private func createEntity<T: NSManagedObject>(_ type: T.Type, in context: NSManagedObjectContext) -> T {
        let entityName = String(describing: type)
        let entity = NSEntityDescription.entity(forEntityName: entityName, in: context)
            ?? context.persistentStoreCoordinator!.managedObjectModel.entitiesByName[entityName]!
        return T(entity: entity, insertInto: context)
    }
}
