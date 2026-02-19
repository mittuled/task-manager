import Testing
import CoreData
@testable import TaskManagerShared

// T013: Tests for PersistenceController — container initialization, store configuration, migration

@Suite("PersistenceController Tests", .serialized)
struct PersistenceControllerTests {

    // Use a single shared in-memory controller for all tests to avoid
    // multiple NSPersistentCloudKitContainer teardown issues that cause SIGSEGV.
    static let testController = PersistenceController(inMemory: true)

    @Test("Initializes in-memory container for previews")
    func initializesInMemoryContainer() async throws {
        let controller = Self.testController
        let context = controller.viewContext
        #expect(context != nil)
    }

    @Test("Shared singleton returns same instance")
    func sharedSingletonReturnsSameInstance() {
        let a = PersistenceController.shared
        let b = PersistenceController.shared
        #expect(a === b)
    }

    @Test("View context has automatic merge policy")
    func viewContextHasAutomaticMergePolicy() async throws {
        let controller = Self.testController
        let context = controller.viewContext
        #expect(context.automaticallyMergesChangesFromParent == true)
    }

    @Test("Private context is created for background work")
    func privateContextCreated() async throws {
        let controller = Self.testController
        let bgContext = controller.newBackgroundContext()
        #expect(bgContext.concurrencyType == .privateQueueConcurrencyType)
    }

    @Test("Container loads persistent stores without error")
    func containerLoadsPersistentStores() async throws {
        let controller = Self.testController
        let stores = controller.container.persistentStoreCoordinator.persistentStores
        #expect(stores.isEmpty == false)
    }

    @Test("Container uses CloudKit configuration")
    func containerUsesCloudKit() async throws {
        // The shared singleton uses NSPersistentCloudKitContainer for production.
        // In-memory test containers use plain NSPersistentContainer to avoid
        // SIGSEGV during teardown of multiple CloudKit containers.
        let container = PersistenceController.shared.container
        #expect(container is NSPersistentCloudKitContainer)
    }
}
