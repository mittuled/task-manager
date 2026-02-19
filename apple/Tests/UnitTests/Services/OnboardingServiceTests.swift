import Testing
import CoreData
@testable import TaskManagerShared

// T060: Tests for OnboardingService — first launch setup, default data creation, idempotency

@Suite("OnboardingService Tests", .serialized)
struct OnboardingServiceTests {

    @Test("Creates default Inbox project on first launch")
    func createsDefaultInboxProject() async throws {
        let persistence = PersistenceController(inMemory: true)
        let service = OnboardingService(persistenceController: persistence)

        try await service.performFirstLaunchSetup()

        let context = persistence.viewContext
        let request = NSFetchRequest<TMProject>(entityName: "TMProject")
        request.predicate = NSPredicate(format: "isInbox == YES")
        let inboxProjects = try context.fetch(request)

        #expect(inboxProjects.count == 1)
        #expect(inboxProjects.first?.name == "Inbox")
        #expect(inboxProjects.first?.isInbox == true)
    }

    @Test("Creates default labels")
    func createsDefaultLabels() async throws {
        let persistence = PersistenceController(inMemory: true)
        let service = OnboardingService(persistenceController: persistence)

        try await service.performFirstLaunchSetup()

        let context = persistence.viewContext
        let request = NSFetchRequest<TMLabel>(entityName: "TMLabel")
        let labels = try context.fetch(request)

        let labelNames = labels.map { $0.name }
        #expect(labels.count >= 3)
        #expect(labelNames.contains("Personal"))
        #expect(labelNames.contains("Work"))
        #expect(labelNames.contains("Urgent"))
    }

    @Test("Creates user settings with defaults")
    func createsUserSettingsWithDefaults() async throws {
        let persistence = PersistenceController(inMemory: true)
        let service = OnboardingService(persistenceController: persistence)

        try await service.performFirstLaunchSetup()

        let context = persistence.viewContext
        let request = NSFetchRequest<TMUserSettings>(entityName: "TMUserSettings")
        let settingsResults = try context.fetch(request)

        #expect(settingsResults.count == 1)

        let settings = try #require(settingsResults.first)
        #expect(settings.id != nil)
        #expect(settings.themeValue == .system)
        #expect(settings.fontScale == 1.0)
        #expect(settings.isSlimMode == false)
        #expect(settings.homeView == "inbox")
    }

    @Test("Idempotent — running twice does not duplicate")
    func idempotentNoDuplicates() async throws {
        let persistence = PersistenceController(inMemory: true)
        let service = OnboardingService(persistenceController: persistence)

        // Run setup twice
        try await service.performFirstLaunchSetup()
        try await service.performFirstLaunchSetup()

        let context = persistence.viewContext

        // Only one Inbox project should exist
        let projectRequest = NSFetchRequest<TMProject>(entityName: "TMProject")
        projectRequest.predicate = NSPredicate(format: "isInbox == YES")
        let inboxProjects = try context.fetch(projectRequest)
        #expect(inboxProjects.count == 1)

        // Only the expected default labels should exist (no duplicates)
        let labelRequest = NSFetchRequest<TMLabel>(entityName: "TMLabel")
        let labels = try context.fetch(labelRequest)
        let personalLabels = labels.filter { $0.name == "Personal" }
        let workLabels = labels.filter { $0.name == "Work" }
        let urgentLabels = labels.filter { $0.name == "Urgent" }
        #expect(personalLabels.count == 1)
        #expect(workLabels.count == 1)
        #expect(urgentLabels.count == 1)

        // Only one settings entity should exist
        let settingsRequest = NSFetchRequest<TMUserSettings>(entityName: "TMUserSettings")
        let settingsResults = try context.fetch(settingsRequest)
        #expect(settingsResults.count == 1)
    }

    @Test("Tutorial project has example tasks")
    func tutorialProjectHasExampleTasks() async throws {
        let persistence = PersistenceController(inMemory: true)
        let service = OnboardingService(persistenceController: persistence)

        try await service.performFirstLaunchSetup()

        let context = persistence.viewContext

        // Fetch non-inbox projects (the tutorial/onboarding project)
        let request = NSFetchRequest<TMProject>(entityName: "TMProject")
        request.predicate = NSPredicate(format: "isInbox == NO")
        let projects = try context.fetch(request)

        // There should be at least one tutorial project
        #expect(!projects.isEmpty)

        // The tutorial project should contain sample tasks
        let tutorialProject = try #require(projects.first)
        let tasks = tutorialProject.sortedTasks
        #expect(!tasks.isEmpty, "Tutorial project should contain example tasks")
        #expect(tasks.count >= 2, "Tutorial project should have at least 2 example tasks")
    }
}
