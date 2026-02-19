import Foundation

// T192/T251: MenuBarManager — macOS menu bar integration with NSStatusItem

#if os(macOS)
import AppKit

public final class MenuBarManager: @unchecked Sendable {

    private var statusItem: NSStatusItem?

    public init() {}

    public func setup() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        if let button = statusItem?.button {
            button.image = NSImage(systemSymbolName: "checklist", accessibilityDescription: "Task Manager")
        }
        statusItem?.menu = buildMenu()
    }

    public func teardown() {
        if let item = statusItem {
            NSStatusBar.system.removeStatusItem(item)
            statusItem = nil
        }
    }

    private func buildMenu() -> NSMenu {
        let menu = NSMenu()
        menu.addItem(NSMenuItem(title: "New Task", action: nil, keyEquivalent: "n"))
        menu.addItem(NSMenuItem.separator())
        menu.addItem(NSMenuItem(title: "Today's Tasks", action: nil, keyEquivalent: ""))
        menu.addItem(NSMenuItem(title: "Inbox", action: nil, keyEquivalent: ""))
        menu.addItem(NSMenuItem.separator())
        menu.addItem(NSMenuItem(title: "Open Task Manager", action: nil, keyEquivalent: "o"))
        menu.addItem(NSMenuItem(title: "Quit", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"))
        return menu
    }
}
#endif
