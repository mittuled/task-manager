import Testing
import CoreData
@testable import TaskManagerShared

// T149: RED phase tests for SidebarViewModel — default views, home view, toggle visibility, reorder
// SidebarViewModel and SidebarViewItem do NOT exist yet; these tests must fail to compile.

@Suite("SidebarViewModel Tests", .serialized)
struct SidebarViewModelTests {

    static let testController = PersistenceController(inMemory: true)
    var controller: PersistenceController { Self.testController }

    // MARK: - Tests

    @Test("Default views include inbox, today, scheduled, completed, labels")
    func defaultViewsIncludeExpectedItems() async throws {
        let vm = SidebarViewModel(context: controller.viewContext)

        let ids = vm.views.map { $0.id }
        #expect(ids.contains("inbox"))
        #expect(ids.contains("today"))
        #expect(ids.contains("scheduled"))
        #expect(ids.contains("completed"))
        #expect(ids.contains("labels"))

        // Each item should have a title, icon, and be visible by default
        for item in vm.views {
            #expect(!item.title.isEmpty)
            #expect(!item.systemImage.isEmpty)
            #expect(item.isVisible == true)
        }
    }

    @Test("Default homeView is inbox")
    func defaultHomeViewIsInbox() async throws {
        let vm = SidebarViewModel(context: controller.viewContext)

        #expect(vm.homeView == "inbox")
    }

    @Test("setHomeView changes homeView to the specified id")
    func setHomeViewChangesValue() async throws {
        let vm = SidebarViewModel(context: controller.viewContext)

        #expect(vm.homeView == "inbox")

        vm.setHomeView("today")
        #expect(vm.homeView == "today")

        vm.setHomeView("scheduled")
        #expect(vm.homeView == "scheduled")
    }

    @Test("toggleViewVisibility hides and shows a view")
    func toggleViewVisibilityHidesAndShows() async throws {
        let vm = SidebarViewModel(context: controller.viewContext)

        // All views start visible
        let targetId = "completed"
        let initiallyVisible = vm.views.first(where: { $0.id == targetId })?.isVisible
        #expect(initiallyVisible == true)

        // Toggle to hide
        vm.toggleViewVisibility(targetId)
        let afterHide = vm.views.first(where: { $0.id == targetId })?.isVisible
        #expect(afterHide == false)

        // Toggle again to show
        vm.toggleViewVisibility(targetId)
        let afterShow = vm.views.first(where: { $0.id == targetId })?.isVisible
        #expect(afterShow == true)
    }

    @Test("reorderView moves a view from one position to another")
    func reorderViewMovesPosition() async throws {
        let vm = SidebarViewModel(context: controller.viewContext)

        let originalOrder = vm.views.map { $0.id }
        #expect(originalOrder.count >= 5)

        // Move the last item to the first position
        let lastIndex = originalOrder.count - 1
        let movedId = originalOrder[lastIndex]

        vm.reorderView(from: lastIndex, to: 0)

        let newOrder = vm.views.map { $0.id }
        #expect(newOrder[0] == movedId)
        #expect(newOrder.count == originalOrder.count)
    }
}
