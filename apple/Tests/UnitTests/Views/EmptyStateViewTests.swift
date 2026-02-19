import Testing
import SwiftUI
@testable import TaskManagerShared

// T020: Tests for EmptyStateView — title, subtitle, action button rendering (FR-095)

@Suite("EmptyStateView Tests")
struct EmptyStateViewTests {

    @Test("Renders with title and subtitle")
    func rendersWithTitleAndSubtitle() {
        let view = EmptyStateView(
            title: "No Tasks",
            subtitle: "Create a task to get started"
        )
        #expect(view.title == "No Tasks")
        #expect(view.subtitle == "Create a task to get started")
    }

    @Test("Renders without action button when none provided")
    func rendersWithoutActionButton() {
        let view = EmptyStateView(
            title: "Empty",
            subtitle: "Nothing here"
        )
        #expect(view.actionTitle == nil)
    }

    @Test("Renders with action button")
    func rendersWithActionButton() {
        var actionCalled = false
        let view = EmptyStateView(
            title: "Empty",
            subtitle: "Nothing here",
            actionTitle: "Create Task",
            action: { actionCalled = true }
        )
        #expect(view.actionTitle == "Create Task")
        #expect(view.action != nil)
    }

    @Test("Renders with system image")
    func rendersWithSystemImage() {
        let view = EmptyStateView(
            title: "Empty",
            subtitle: "Nothing here",
            systemImage: "tray"
        )
        #expect(view.systemImage == "tray")
    }
}
