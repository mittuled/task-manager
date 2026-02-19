import Foundation
import CoreData

// T212: SettingsViewModel — loads or creates TMUserSettings, provides mutation methods

final class SettingsViewModel: @unchecked Sendable {

    private let context: NSManagedObjectContext
    private(set) var settings: TMUserSettings

    // MARK: - Init

    init(context: NSManagedObjectContext) {
        self.context = context
        self.settings = TMUserSettings.getOrCreate(in: context)
        try? context.save()
    }

    // MARK: - Mutation Methods

    func updateTheme(_ theme: AppTheme) {
        settings.themeValue = theme
        save()
    }

    func updateFontScale(_ scale: Double) {
        settings.fontScale = scale
        save()
    }

    func toggleSlimMode() {
        settings.isSlimMode.toggle()
        save()
    }

    func updateHomeView(_ view: String) {
        settings.homeView = view
        save()
    }

    func resetToDefaults() {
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
        save()
    }

    // MARK: - Private

    private func save() {
        try? context.save()
    }
}
