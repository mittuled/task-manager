import SwiftUI

// T250: Keyboard shortcut system
@MainActor
final class KeyboardShortcutService {
    struct Shortcut {
        let key: KeyEquivalent
        let modifiers: EventModifiers
        let action: String
    }

    static let shared = KeyboardShortcutService()

    let shortcuts: [Shortcut] = [
        Shortcut(key: "n", modifiers: .command, action: "newTask"),
        Shortcut(key: "p", modifiers: .command, action: "newProject"),
        Shortcut(key: ",", modifiers: .command, action: "openSettings"),
        Shortcut(key: .delete, modifiers: .command, action: "deleteSelected"),
        Shortcut(key: "f", modifiers: .command, action: "search"),
        Shortcut(key: "1", modifiers: .command, action: "goToInbox"),
        Shortcut(key: "2", modifiers: .command, action: "goToToday"),
        Shortcut(key: "3", modifiers: .command, action: "goToScheduled"),
    ]

    var isTextFieldFocused: Bool = false

    func shouldHandleSingleKeyShortcut() -> Bool {
        !isTextFieldFocused
    }
}
