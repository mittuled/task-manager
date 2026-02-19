import Foundation
import CoreData
import Observation

// MARK: - SidebarViewItem (T158)

struct SidebarViewItem: Identifiable, Sendable {
    let id: String
    var title: String
    var systemImage: String
    var isVisible: Bool
}

// MARK: - SidebarViewModel (T158)

@Observable
final class SidebarViewModel: @unchecked Sendable {

    private let context: NSManagedObjectContext

    var views: [SidebarViewItem]
    var homeView: String = "inbox"

    init(context: NSManagedObjectContext) {
        self.context = context
        self.views = [
            SidebarViewItem(id: "inbox", title: "Inbox", systemImage: "tray", isVisible: true),
            SidebarViewItem(id: "today", title: "Today", systemImage: "star", isVisible: true),
            SidebarViewItem(id: "scheduled", title: "Scheduled", systemImage: "calendar", isVisible: true),
            SidebarViewItem(id: "completed", title: "Completed", systemImage: "checkmark.circle", isVisible: true),
            SidebarViewItem(id: "labels", title: "Labels", systemImage: "tag", isVisible: true)
        ]
    }

    // MARK: - Actions

    func setHomeView(_ viewId: String) {
        homeView = viewId
    }

    func toggleViewVisibility(_ viewId: String) {
        guard let index = views.firstIndex(where: { $0.id == viewId }) else { return }
        views[index].isVisible.toggle()
    }

    func reorderView(from sourceIndex: Int, to destinationIndex: Int) {
        guard sourceIndex != destinationIndex,
              sourceIndex >= 0, sourceIndex < views.count,
              destinationIndex >= 0, destinationIndex < views.count else { return }
        let item = views.remove(at: sourceIndex)
        views.insert(item, at: destinationIndex)
    }
}
