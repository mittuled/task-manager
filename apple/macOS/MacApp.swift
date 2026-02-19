import SwiftUI
import AppKit
import CoreData
import TaskManagerShared

// T035: macOS app entry point

@main
struct MacApp: App {
    @NSApplicationDelegateAdaptor(AppDelegate.self) var appDelegate

    /// Use an in-memory store for the SPM executable,
    /// since CloudKit entitlements aren't available outside Xcode.
    let persistenceController: PersistenceController = {
        let pc = PersistenceController(inMemory: true)
        // Run onboarding to seed default data
        let service = OnboardingService(persistenceController: pc)
        Task { try? await service.performFirstLaunchSetup() }
        return pc
    }()

    var body: some Scene {
        WindowGroup {
            MainContentView()
                .environment(\.managedObjectContext, persistenceController.viewContext)
        }
        .commands {
            CommandGroup(replacing: .newItem) {
                Button("New Task") {
                    // Quick Add shortcut — implemented in T125
                }
                .keyboardShortcut("n", modifiers: .command)

                Button("New Project") {
                    // Create project — implemented in T106
                }
                .keyboardShortcut("n", modifiers: [.command, .shift])
            }
        }
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate {
    func applicationWillFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.regular)
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.activate(ignoringOtherApps: true)
    }
}

// MARK: - Main Content View

struct MainContentView: View {
    @Environment(\.managedObjectContext) private var context

    var body: some View {
        NavigationSplitView {
            SidebarView(context: context)
        } detail: {
            InboxView(context: context)
        }
        .frame(minWidth: 800, minHeight: 600)
    }
}

// MARK: - Sidebar

struct SidebarView: View {
    let context: NSManagedObjectContext
    @State private var selection: SidebarItem? = .inbox

    enum SidebarItem: Hashable {
        case inbox
        case today
        case scheduled
        case project(UUID)
    }

    var body: some View {
        List(selection: $selection) {
            Section("Views") {
                Label("Inbox", systemImage: "tray")
                    .tag(SidebarItem.inbox)
                Label("Today", systemImage: "star")
                    .tag(SidebarItem.today)
                Label("Scheduled", systemImage: "calendar")
                    .tag(SidebarItem.scheduled)
            }

            Section("Projects") {
                SidebarProjectListView(context: context)
            }
        }
        .listStyle(.sidebar)
        .navigationTitle("Task Manager")
    }
}
