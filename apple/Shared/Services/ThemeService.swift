import SwiftUI

// T213: ThemeService — maps AppTheme to SwiftUI ColorScheme, detects darkBlue, computes font multiplier

enum ThemeService {

    // MARK: - Color Scheme Mapping

    /// Returns the `ColorScheme` for the given theme, or `nil` for `.system` (let the OS decide).
    static func colorScheme(for theme: AppTheme) -> ColorScheme? {
        switch theme {
        case .light:
            return .light
        case .dark:
            return .dark
        case .darkBlue:
            return .dark
        case .system:
            return nil
        }
    }

    // MARK: - Dark Blue Detection

    /// Returns `true` if the theme is `.darkBlue` (dark with blue accent tint).
    static func isDarkBlue(theme: AppTheme) -> Bool {
        theme == .darkBlue
    }

    // MARK: - Font Scale

    /// Converts the user's font scale preference (e.g. 1.0, 1.5) to a `CGFloat` multiplier.
    static func fontMultiplier(scale: Double) -> CGFloat {
        CGFloat(scale)
    }
}
