import Foundation
import AppKit

// T035: Window state manager stub — save/restore logic implemented in T202

final class WindowStateManager: @unchecked Sendable {
    static let shared = WindowStateManager()

    private let defaults = UserDefaults.standard
    private let frameKey = "mainWindowFrame"

    private init() {}

    func saveWindowState(_ frame: NSRect) {
        defaults.set(NSStringFromRect(frame), forKey: frameKey)
    }

    func restoreWindowState() -> NSRect? {
        guard let frameString = defaults.string(forKey: frameKey) else { return nil }
        let frame = NSRectFromString(frameString)
        return frame == .zero ? nil : frame
    }
}
