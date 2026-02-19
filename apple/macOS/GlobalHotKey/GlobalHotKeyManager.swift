import Foundation
#if os(macOS)
import AppKit
#endif

// MARK: - Global Hot Key Manager (T117)

final class GlobalHotKeyManager: @unchecked Sendable {

    static let shared = GlobalHotKeyManager()

    var onQuickAdd: (() -> Void)?
    var onQuickFind: (() -> Void)?

    private init() {}

    func registerHotKeys() {
        #if os(macOS)
        NSEvent.addLocalMonitorForEvents(matching: .keyDown) { [weak self] event in
            // Cmd+Shift+A for Quick Add
            if event.modifierFlags.contains([.command, .shift]) && event.characters == "a" {
                self?.onQuickAdd?()
                return nil
            }
            // Cmd+F for Quick Find
            if event.modifierFlags.contains(.command) && event.characters == "f" {
                self?.onQuickFind?()
                return nil
            }
            return event
        }
        #endif
    }
}
