import Foundation
import CoreData

// MARK: - TMUserSettings Convenience Extensions (T028)

extension TMUserSettings {

    // MARK: - Enum Mapping

    var themeValue: AppTheme {
        get { AppTheme(rawValue: theme) ?? .system }
        set { theme = newValue.rawValue }
    }

    // MARK: - Get or Create

    static func getOrCreate(in context: NSManagedObjectContext) -> TMUserSettings {
        let request = NSFetchRequest<TMUserSettings>(entityName: "TMUserSettings")
        request.fetchLimit = 1

        if let existing = try? context.fetch(request).first {
            return existing
        }

        let settings = TMUserSettings(context: context)
        settings.id = UUID()
        settings.themeValue = .system
        settings.fontScale = 1.0
        settings.isSlimMode = false
        settings.homeView = "inbox"
        settings.clockFormat = 0
        settings.startOfWeek = 0
        settings.defaultPriority = Priority.none.rawValue
        settings.completionDelay = true
        settings.completionSound = true
        settings.underlineCompleted = true
        settings.showDescriptionPreview = false
        settings.smartDateParsing = true
        settings.markdownEnabled = true
        settings.spellCheckEnabled = true
        settings.quickAddRememberProject = false
        settings.quickAddKeepAdding = false
        settings.quickAddKeepProperties = false
        settings.newTaskPosition = NewTaskPosition.bottom.rawValue
        return settings
    }
}
