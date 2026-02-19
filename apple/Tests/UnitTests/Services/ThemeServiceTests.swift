import Testing
import SwiftUI
@testable import TaskManagerShared

// T209: RED phase tests for ThemeService — color scheme mapping, darkBlue detection, font multiplier
// ThemeService does NOT exist yet; these tests must fail to compile.

@Suite("ThemeService Tests", .serialized)
struct ThemeServiceTests {

    // MARK: - Tests

    @Test("light theme returns light color scheme")
    func lightThemeReturnsCorrectScheme() async throws {
        let scheme = ThemeService.colorScheme(for: .light)

        #expect(scheme == .light)
    }

    @Test("dark theme returns dark color scheme")
    func darkThemeReturnsCorrectScheme() async throws {
        let scheme = ThemeService.colorScheme(for: .dark)

        #expect(scheme == .dark)
    }

    @Test("darkBlue theme returns dark color scheme")
    func darkBlueThemeReturnsCorrectScheme() async throws {
        let scheme = ThemeService.colorScheme(for: .darkBlue)

        #expect(scheme == .dark)
    }

    @Test("system theme returns nil — lets system decide")
    func systemThemeFollowsSystem() async throws {
        let scheme = ThemeService.colorScheme(for: .system)

        #expect(scheme == nil)
    }

    @Test("fontScale converts to correct multiplier")
    func fontScaleReturnsMultiplier() async throws {
        let multiplier1 = ThemeService.fontMultiplier(scale: 1.0)
        #expect(multiplier1 == 1.0)

        let multiplier2 = ThemeService.fontMultiplier(scale: 1.5)
        #expect(multiplier2 == 1.5)

        let multiplier3 = ThemeService.fontMultiplier(scale: 0.8)
        #expect(multiplier3 == 0.8)
    }
}
