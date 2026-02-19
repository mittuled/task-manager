import Testing
import CoreData
@testable import TaskManagerShared

// T208: RED phase tests for SettingsViewModel — load/create, update theme, fontScale, slimMode, homeView, reset
// SettingsViewModel does NOT exist yet; these tests must fail to compile.

@Suite("SettingsViewModel Tests", .serialized)
struct SettingsViewModelTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Tests

    @Test("loadOrCreateSettings fetches or creates default TMUserSettings")
    func loadOrCreateSettings() async throws {
        let vm = SettingsViewModel(context: controller.viewContext)

        let settings = vm.settings

        #expect(settings.id != nil)
        #expect(settings.themeValue == .system)
        #expect(settings.fontScale == 1.0)
        #expect(settings.isSlimMode == false)
        #expect(settings.homeView == "inbox")
    }

    @Test("updateTheme changes theme and persists")
    func updateTheme() async throws {
        let vm = SettingsViewModel(context: controller.viewContext)

        vm.updateTheme(.dark)

        #expect(vm.settings.themeValue == .dark)
        #expect(vm.settings.theme == AppTheme.dark.rawValue)
    }

    @Test("updateFontScale changes fontScale")
    func updateFontScale() async throws {
        let vm = SettingsViewModel(context: controller.viewContext)

        vm.updateFontScale(1.5)

        #expect(vm.settings.fontScale == 1.5)
    }

    @Test("toggleSlimMode toggles isSlimMode")
    func toggleSlimMode() async throws {
        let vm = SettingsViewModel(context: controller.viewContext)

        let before = vm.settings.isSlimMode
        vm.toggleSlimMode()

        #expect(vm.settings.isSlimMode == !before)
    }

    @Test("updateHomeView changes homeView string")
    func updateHomeView() async throws {
        let vm = SettingsViewModel(context: controller.viewContext)

        vm.updateHomeView("today")

        #expect(vm.settings.homeView == "today")
    }

    @Test("resetToDefaults resets all settings to defaults")
    func resetToDefaults() async throws {
        let vm = SettingsViewModel(context: controller.viewContext)

        // Change some settings first
        vm.updateTheme(.dark)
        vm.updateFontScale(2.0)
        vm.updateHomeView("upcoming")

        // Reset
        vm.resetToDefaults()

        #expect(vm.settings.themeValue == .system)
        #expect(vm.settings.fontScale == 1.0)
        #expect(vm.settings.isSlimMode == false)
        #expect(vm.settings.homeView == "inbox")
        #expect(vm.settings.completionDelay == true)
        #expect(vm.settings.completionSound == true)
        #expect(vm.settings.smartDateParsing == true)
        #expect(vm.settings.markdownEnabled == true)
    }
}
