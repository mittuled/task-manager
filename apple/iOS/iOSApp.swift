import SwiftUI

// T036: iOS app entry point

@main
struct iOSApp: App {
    let persistenceController = PersistenceController.shared

    var body: some Scene {
        WindowGroup {
            TabView {
                Tab("Inbox", systemImage: "tray") {
                    Text("Inbox")
                }
                Tab("Today", systemImage: "star") {
                    Text("Today")
                }
                Tab("Scheduled", systemImage: "calendar") {
                    Text("Scheduled")
                }
                Tab("Projects", systemImage: "folder") {
                    Text("Projects")
                }
                Tab("Settings", systemImage: "gear") {
                    Text("Settings")
                }
            }
            .environment(\.managedObjectContext, persistenceController.viewContext)
        }
    }
}
