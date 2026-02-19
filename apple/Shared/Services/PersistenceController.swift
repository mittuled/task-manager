@preconcurrency import CoreData
import OSLog

// T026: NSPersistentCloudKitContainer-based persistence controller
// Provides Core Data stack with CloudKit sync support.

public final class PersistenceController: Sendable {

    // MARK: - Shared Singleton

    public static let shared: PersistenceController = {
        // Lazy initialization to avoid creating a shared singleton during tests
        // where it might conflict with in-memory test instances.
        PersistenceController()
    }()

    // MARK: - Cached Model

    /// Shared model for production use. Each in-memory (test) controller builds
    /// its own model to avoid Core Data thread-safety issues when tests run in parallel.
    private static let cachedModel: NSManagedObjectModel = {
        if let url = Bundle.module.url(forResource: "TaskManager", withExtension: "momd"),
           let m = NSManagedObjectModel(contentsOf: url),
           !m.entities.isEmpty {
            return m
        }
        if let url = Bundle.module.url(forResource: "TaskManager", withExtension: "mom"),
           let m = NSManagedObjectModel(contentsOf: url),
           !m.entities.isEmpty {
            return m
        }
        if let m = NSManagedObjectModel.mergedModel(from: [Bundle.module]),
           !m.entities.isEmpty {
            return m
        }
        return PersistenceController.buildManagedObjectModel()
    }()

    // MARK: - Properties

    public let container: NSPersistentContainer

    public var viewContext: NSManagedObjectContext {
        container.viewContext
    }

    // MARK: - Initialization

    public init(inMemory: Bool = false, disableCloudKit: Bool = false) {
        // In-memory stores (tests) get their own model instance to avoid
        // Core Data internal thread-safety issues with shared entity descriptions.
        let model = inMemory ? PersistenceController.buildManagedObjectModel() : Self.cachedModel

        if inMemory {
            // Use plain NSPersistentContainer for in-memory stores (tests/previews)
            // to avoid NSPersistentCloudKitContainer teardown issues that cause SIGSEGV
            // when multiple in-memory containers are created and destroyed.
            let c = NSPersistentContainer(name: "TaskManager", managedObjectModel: model)
            if let description = c.persistentStoreDescriptions.first {
                description.type = NSInMemoryStoreType
                description.url = nil
            }
            container = c
        } else if disableCloudKit {
            // Use plain NSPersistentContainer for local-only persistence
            // (e.g. SPM executable without CloudKit entitlements)
            let c = NSPersistentContainer(name: "TaskManager", managedObjectModel: model)
            container = c
        } else {
            // Use NSPersistentCloudKitContainer for persistent (production) stores
            let c = NSPersistentCloudKitContainer(name: "TaskManager", managedObjectModel: model)
            if let description = c.persistentStoreDescriptions.first {
                description.cloudKitContainerOptions = NSPersistentCloudKitContainerOptions(
                    containerIdentifier: "iCloud.com.taskmanager.app"
                )
            }
            container = c
        }

        container.loadPersistentStores { description, error in
            if let error {
                Logger.persistence.error("Failed to load persistent store: \(error.localizedDescription)")
            } else {
                Logger.persistence.info("Persistent store loaded: \(description.url?.absoluteString ?? "unknown")")
            }
        }

        container.viewContext.automaticallyMergesChangesFromParent = true
        container.viewContext.mergePolicy = NSMergePolicy.mergeByPropertyObjectTrump

        Logger.persistence.info("PersistenceController initialized (inMemory: \(inMemory))")
    }

    // MARK: - Background Context

    public func newBackgroundContext() -> NSManagedObjectContext {
        let context = container.newBackgroundContext()
        context.mergePolicy = NSMergePolicy.mergeByPropertyObjectTrump
        return context
    }

    // MARK: - Programmatic Model Builder

    // Fallback when SPM does not compile .xcdatamodeld to .momd
    // swiftlint:disable:next function_body_length
    static func buildManagedObjectModel() -> NSManagedObjectModel {
        let model = NSManagedObjectModel()

        // --- TMTask ---
        let taskEntity = NSEntityDescription()
        taskEntity.name = "TMTask"
        taskEntity.managedObjectClassName = "TMTask"

        let taskID = NSAttributeDescription(); taskID.name = "id"; taskID.attributeType = .UUIDAttributeType; taskID.isOptional = true
        let taskTitle = NSAttributeDescription(); taskTitle.name = "title"; taskTitle.attributeType = .stringAttributeType; taskTitle.isOptional = true
        let taskDesc = NSAttributeDescription(); taskDesc.name = "taskDescription"; taskDesc.attributeType = .stringAttributeType; taskDesc.isOptional = true
        let taskItemType = NSAttributeDescription(); taskItemType.name = "itemType"; taskItemType.attributeType = .integer16AttributeType; taskItemType.isOptional = true; taskItemType.defaultValue = Int16(0)
        let taskIsCompleted = NSAttributeDescription(); taskIsCompleted.name = "isCompleted"; taskIsCompleted.attributeType = .booleanAttributeType; taskIsCompleted.isOptional = true; taskIsCompleted.defaultValue = false
        let taskCompletedAt = NSAttributeDescription(); taskCompletedAt.name = "completedAt"; taskCompletedAt.attributeType = .dateAttributeType; taskCompletedAt.isOptional = true
        let taskPriority = NSAttributeDescription(); taskPriority.name = "priority"; taskPriority.attributeType = .integer16AttributeType; taskPriority.isOptional = true; taskPriority.defaultValue = Int16(4)
        let taskDueDate = NSAttributeDescription(); taskDueDate.name = "dueDate"; taskDueDate.attributeType = .dateAttributeType; taskDueDate.isOptional = true
        let taskHasTime = NSAttributeDescription(); taskHasTime.name = "hasTime"; taskHasTime.attributeType = .booleanAttributeType; taskHasTime.isOptional = true; taskHasTime.defaultValue = false
        let taskDeadline = NSAttributeDescription(); taskDeadline.name = "deadline"; taskDeadline.attributeType = .dateAttributeType; taskDeadline.isOptional = true
        let taskRecurrenceRule = NSAttributeDescription(); taskRecurrenceRule.name = "recurrenceRule"; taskRecurrenceRule.attributeType = .stringAttributeType; taskRecurrenceRule.isOptional = true
        let taskRecurrenceEndType = NSAttributeDescription(); taskRecurrenceEndType.name = "recurrenceEndType"; taskRecurrenceEndType.attributeType = .integer16AttributeType; taskRecurrenceEndType.isOptional = true; taskRecurrenceEndType.defaultValue = Int16(0)
        let taskRecurrenceEndValue = NSAttributeDescription(); taskRecurrenceEndValue.name = "recurrenceEndValue"; taskRecurrenceEndValue.attributeType = .stringAttributeType; taskRecurrenceEndValue.isOptional = true
        let taskIsPinned = NSAttributeDescription(); taskIsPinned.name = "isPinned"; taskIsPinned.attributeType = .booleanAttributeType; taskIsPinned.isOptional = true; taskIsPinned.defaultValue = false
        let taskSortOrder = NSAttributeDescription(); taskSortOrder.name = "sortOrder"; taskSortOrder.attributeType = .doubleAttributeType; taskSortOrder.isOptional = true; taskSortOrder.defaultValue = Double(0.0)
        let taskCreatedAt = NSAttributeDescription(); taskCreatedAt.name = "createdAt"; taskCreatedAt.attributeType = .dateAttributeType; taskCreatedAt.isOptional = true
        let taskModifiedAt = NSAttributeDescription(); taskModifiedAt.name = "modifiedAt"; taskModifiedAt.attributeType = .dateAttributeType; taskModifiedAt.isOptional = true
        let taskCreatorID = NSAttributeDescription(); taskCreatorID.name = "creatorID"; taskCreatorID.attributeType = .stringAttributeType; taskCreatorID.isOptional = true

        // --- TMProject ---
        let projectEntity = NSEntityDescription()
        projectEntity.name = "TMProject"
        projectEntity.managedObjectClassName = "TMProject"

        let projID = NSAttributeDescription(); projID.name = "id"; projID.attributeType = .UUIDAttributeType; projID.isOptional = true
        let projName = NSAttributeDescription(); projName.name = "name"; projName.attributeType = .stringAttributeType; projName.isOptional = true
        let projColorHex = NSAttributeDescription(); projColorHex.name = "colorHex"; projColorHex.attributeType = .stringAttributeType; projColorHex.isOptional = true
        let projIcon = NSAttributeDescription(); projIcon.name = "icon"; projIcon.attributeType = .stringAttributeType; projIcon.isOptional = true
        let projIconType = NSAttributeDescription(); projIconType.name = "iconType"; projIconType.attributeType = .integer16AttributeType; projIconType.isOptional = true; projIconType.defaultValue = Int16(0)
        let projViewMode = NSAttributeDescription(); projViewMode.name = "viewMode"; projViewMode.attributeType = .integer16AttributeType; projViewMode.isOptional = true; projViewMode.defaultValue = Int16(0)
        let projIsArchived = NSAttributeDescription(); projIsArchived.name = "isArchived"; projIsArchived.attributeType = .booleanAttributeType; projIsArchived.isOptional = true; projIsArchived.defaultValue = false
        let projIsInbox = NSAttributeDescription(); projIsInbox.name = "isInbox"; projIsInbox.attributeType = .booleanAttributeType; projIsInbox.isOptional = true; projIsInbox.defaultValue = false
        let projIsShared = NSAttributeDescription(); projIsShared.name = "isShared"; projIsShared.attributeType = .booleanAttributeType; projIsShared.isOptional = true; projIsShared.defaultValue = false
        let projSortOrder = NSAttributeDescription(); projSortOrder.name = "sortOrder"; projSortOrder.attributeType = .doubleAttributeType; projSortOrder.isOptional = true; projSortOrder.defaultValue = Double(0.0)
        let projCreatedAt = NSAttributeDescription(); projCreatedAt.name = "createdAt"; projCreatedAt.attributeType = .dateAttributeType; projCreatedAt.isOptional = true
        let projModifiedAt = NSAttributeDescription(); projModifiedAt.name = "modifiedAt"; projModifiedAt.attributeType = .dateAttributeType; projModifiedAt.isOptional = true

        // --- TMSection ---
        let sectionEntity = NSEntityDescription()
        sectionEntity.name = "TMSection"
        sectionEntity.managedObjectClassName = "TMSection"

        let secID = NSAttributeDescription(); secID.name = "id"; secID.attributeType = .UUIDAttributeType; secID.isOptional = true
        let secName = NSAttributeDescription(); secName.name = "name"; secName.attributeType = .stringAttributeType; secName.isOptional = true
        let secSortOrder = NSAttributeDescription(); secSortOrder.name = "sortOrder"; secSortOrder.attributeType = .doubleAttributeType; secSortOrder.isOptional = true; secSortOrder.defaultValue = Double(0.0)
        let secCreatedAt = NSAttributeDescription(); secCreatedAt.name = "createdAt"; secCreatedAt.attributeType = .dateAttributeType; secCreatedAt.isOptional = true

        // --- TMLabel ---
        let labelEntity = NSEntityDescription()
        labelEntity.name = "TMLabel"
        labelEntity.managedObjectClassName = "TMLabel"

        let lblID = NSAttributeDescription(); lblID.name = "id"; lblID.attributeType = .UUIDAttributeType; lblID.isOptional = true
        let lblName = NSAttributeDescription(); lblName.name = "name"; lblName.attributeType = .stringAttributeType; lblName.isOptional = true
        let lblColorHex = NSAttributeDescription(); lblColorHex.name = "colorHex"; lblColorHex.attributeType = .stringAttributeType; lblColorHex.isOptional = true
        let lblIsPublic = NSAttributeDescription(); lblIsPublic.name = "isPublic"; lblIsPublic.attributeType = .booleanAttributeType; lblIsPublic.isOptional = true; lblIsPublic.defaultValue = false
        let lblSortOrder = NSAttributeDescription(); lblSortOrder.name = "sortOrder"; lblSortOrder.attributeType = .doubleAttributeType; lblSortOrder.isOptional = true; lblSortOrder.defaultValue = Double(0.0)
        let lblOwnerID = NSAttributeDescription(); lblOwnerID.name = "ownerID"; lblOwnerID.attributeType = .stringAttributeType; lblOwnerID.isOptional = true
        let lblCreatedAt = NSAttributeDescription(); lblCreatedAt.name = "createdAt"; lblCreatedAt.attributeType = .dateAttributeType; lblCreatedAt.isOptional = true

        // --- TMTaskLabel ---
        let taskLabelEntity = NSEntityDescription()
        taskLabelEntity.name = "TMTaskLabel"
        taskLabelEntity.managedObjectClassName = "TMTaskLabel"

        let tlID = NSAttributeDescription(); tlID.name = "id"; tlID.attributeType = .UUIDAttributeType; tlID.isOptional = true

        // --- TMReminder ---
        let reminderEntity = NSEntityDescription()
        reminderEntity.name = "TMReminder"
        reminderEntity.managedObjectClassName = "TMReminder"

        let remID = NSAttributeDescription(); remID.name = "id"; remID.attributeType = .UUIDAttributeType; remID.isOptional = true
        let remType = NSAttributeDescription(); remType.name = "reminderType"; remType.attributeType = .integer16AttributeType; remType.isOptional = true; remType.defaultValue = Int16(0)
        let remAbsoluteTime = NSAttributeDescription(); remAbsoluteTime.name = "absoluteTime"; remAbsoluteTime.attributeType = .dateAttributeType; remAbsoluteTime.isOptional = true
        let remRelativeOffset = NSAttributeDescription(); remRelativeOffset.name = "relativeOffset"; remRelativeOffset.attributeType = .integer64AttributeType; remRelativeOffset.isOptional = true; remRelativeOffset.defaultValue = Int64(0)
        let remIsFired = NSAttributeDescription(); remIsFired.name = "isFired"; remIsFired.attributeType = .booleanAttributeType; remIsFired.isOptional = true; remIsFired.defaultValue = false

        // --- TMAttachment ---
        let attachmentEntity = NSEntityDescription()
        attachmentEntity.name = "TMAttachment"
        attachmentEntity.managedObjectClassName = "TMAttachment"

        let attID = NSAttributeDescription(); attID.name = "id"; attID.attributeType = .UUIDAttributeType; attID.isOptional = true
        let attName = NSAttributeDescription(); attName.name = "name"; attName.attributeType = .stringAttributeType; attName.isOptional = true
        let attType = NSAttributeDescription(); attType.name = "attachmentType"; attType.attributeType = .integer16AttributeType; attType.isOptional = true; attType.defaultValue = Int16(0)
        let attURL = NSAttributeDescription(); attURL.name = "url"; attURL.attributeType = .stringAttributeType; attURL.isOptional = true
        let attFileData = NSAttributeDescription(); attFileData.name = "fileData"; attFileData.attributeType = .binaryDataAttributeType; attFileData.isOptional = true; attFileData.allowsExternalBinaryDataStorage = true
        let attCreatedAt = NSAttributeDescription(); attCreatedAt.name = "createdAt"; attCreatedAt.attributeType = .dateAttributeType; attCreatedAt.isOptional = true

        // --- TMComment ---
        let commentEntity = NSEntityDescription()
        commentEntity.name = "TMComment"
        commentEntity.managedObjectClassName = "TMComment"

        let comID = NSAttributeDescription(); comID.name = "id"; comID.attributeType = .UUIDAttributeType; comID.isOptional = true
        let comContent = NSAttributeDescription(); comContent.name = "content"; comContent.attributeType = .stringAttributeType; comContent.isOptional = true
        let comAuthorID = NSAttributeDescription(); comAuthorID.name = "authorID"; comAuthorID.attributeType = .stringAttributeType; comAuthorID.isOptional = true
        let comAuthorName = NSAttributeDescription(); comAuthorName.name = "authorName"; comAuthorName.attributeType = .stringAttributeType; comAuthorName.isOptional = true
        let comCreatedAt = NSAttributeDescription(); comCreatedAt.name = "createdAt"; comCreatedAt.attributeType = .dateAttributeType; comCreatedAt.isOptional = true

        // --- TMTaskHistory ---
        let historyEntity = NSEntityDescription()
        historyEntity.name = "TMTaskHistory"
        historyEntity.managedObjectClassName = "TMTaskHistory"

        let histID = NSAttributeDescription(); histID.name = "id"; histID.attributeType = .UUIDAttributeType; histID.isOptional = true
        let histFieldChanged = NSAttributeDescription(); histFieldChanged.name = "fieldChanged"; histFieldChanged.attributeType = .stringAttributeType; histFieldChanged.isOptional = true
        let histOldValue = NSAttributeDescription(); histOldValue.name = "oldValue"; histOldValue.attributeType = .stringAttributeType; histOldValue.isOptional = true
        let histNewValue = NSAttributeDescription(); histNewValue.name = "newValue"; histNewValue.attributeType = .stringAttributeType; histNewValue.isOptional = true
        let histChangedByID = NSAttributeDescription(); histChangedByID.name = "changedByID"; histChangedByID.attributeType = .stringAttributeType; histChangedByID.isOptional = true
        let histChangedByName = NSAttributeDescription(); histChangedByName.name = "changedByName"; histChangedByName.attributeType = .stringAttributeType; histChangedByName.isOptional = true
        let histCreatedAt = NSAttributeDescription(); histCreatedAt.name = "createdAt"; histCreatedAt.attributeType = .dateAttributeType; histCreatedAt.isOptional = true

        // --- TMProjectMembership ---
        let membershipEntity = NSEntityDescription()
        membershipEntity.name = "TMProjectMembership"
        membershipEntity.managedObjectClassName = "TMProjectMembership"

        let memID = NSAttributeDescription(); memID.name = "id"; memID.attributeType = .UUIDAttributeType; memID.isOptional = true
        let memUserID = NSAttributeDescription(); memUserID.name = "userID"; memUserID.attributeType = .stringAttributeType; memUserID.isOptional = true
        let memUserEmail = NSAttributeDescription(); memUserEmail.name = "userEmail"; memUserEmail.attributeType = .stringAttributeType; memUserEmail.isOptional = true
        let memDisplayName = NSAttributeDescription(); memDisplayName.name = "displayName"; memDisplayName.attributeType = .stringAttributeType; memDisplayName.isOptional = true
        let memRole = NSAttributeDescription(); memRole.name = "role"; memRole.attributeType = .integer16AttributeType; memRole.isOptional = true; memRole.defaultValue = Int16(0)
        let memInvitationStatus = NSAttributeDescription(); memInvitationStatus.name = "invitationStatus"; memInvitationStatus.attributeType = .integer16AttributeType; memInvitationStatus.isOptional = true; memInvitationStatus.defaultValue = Int16(0)
        let memJoinedAt = NSAttributeDescription(); memJoinedAt.name = "joinedAt"; memJoinedAt.attributeType = .dateAttributeType; memJoinedAt.isOptional = true

        // --- TMActivity ---
        let activityEntity = NSEntityDescription()
        activityEntity.name = "TMActivity"
        activityEntity.managedObjectClassName = "TMActivity"

        let actID = NSAttributeDescription(); actID.name = "id"; actID.attributeType = .UUIDAttributeType; actID.isOptional = true
        let actActionType = NSAttributeDescription(); actActionType.name = "actionType"; actActionType.attributeType = .stringAttributeType; actActionType.isOptional = true
        let actActorID = NSAttributeDescription(); actActorID.name = "actorID"; actActorID.attributeType = .stringAttributeType; actActorID.isOptional = true
        let actActorName = NSAttributeDescription(); actActorName.name = "actorName"; actActorName.attributeType = .stringAttributeType; actActorName.isOptional = true
        let actTargetType = NSAttributeDescription(); actTargetType.name = "targetType"; actTargetType.attributeType = .stringAttributeType; actTargetType.isOptional = true
        let actTargetID = NSAttributeDescription(); actTargetID.name = "targetID"; actTargetID.attributeType = .stringAttributeType; actTargetID.isOptional = true
        let actTargetTitle = NSAttributeDescription(); actTargetTitle.name = "targetTitle"; actTargetTitle.attributeType = .stringAttributeType; actTargetTitle.isOptional = true
        let actDetails = NSAttributeDescription(); actDetails.name = "details"; actDetails.attributeType = .stringAttributeType; actDetails.isOptional = true
        let actCreatedAt = NSAttributeDescription(); actCreatedAt.name = "createdAt"; actCreatedAt.attributeType = .dateAttributeType; actCreatedAt.isOptional = true

        // --- TMUserSettings ---
        let settingsEntity = NSEntityDescription()
        settingsEntity.name = "TMUserSettings"
        settingsEntity.managedObjectClassName = "TMUserSettings"

        let setID = NSAttributeDescription(); setID.name = "id"; setID.attributeType = .UUIDAttributeType; setID.isOptional = true
        let setTheme = NSAttributeDescription(); setTheme.name = "theme"; setTheme.attributeType = .integer16AttributeType; setTheme.isOptional = true; setTheme.defaultValue = Int16(3)
        let setFontScale = NSAttributeDescription(); setFontScale.name = "fontScale"; setFontScale.attributeType = .doubleAttributeType; setFontScale.isOptional = true; setFontScale.defaultValue = Double(1.0)
        let setIsSlimMode = NSAttributeDescription(); setIsSlimMode.name = "isSlimMode"; setIsSlimMode.attributeType = .booleanAttributeType; setIsSlimMode.isOptional = true; setIsSlimMode.defaultValue = false
        let setHomeView = NSAttributeDescription(); setHomeView.name = "homeView"; setHomeView.attributeType = .stringAttributeType; setHomeView.isOptional = true; setHomeView.defaultValue = "inbox"
        let setClockFormat = NSAttributeDescription(); setClockFormat.name = "clockFormat"; setClockFormat.attributeType = .integer16AttributeType; setClockFormat.isOptional = true; setClockFormat.defaultValue = Int16(0)
        let setStartOfWeek = NSAttributeDescription(); setStartOfWeek.name = "startOfWeek"; setStartOfWeek.attributeType = .integer16AttributeType; setStartOfWeek.isOptional = true; setStartOfWeek.defaultValue = Int16(0)
        let setDefaultPriority = NSAttributeDescription(); setDefaultPriority.name = "defaultPriority"; setDefaultPriority.attributeType = .integer16AttributeType; setDefaultPriority.isOptional = true; setDefaultPriority.defaultValue = Int16(4)
        let setCompletionDelay = NSAttributeDescription(); setCompletionDelay.name = "completionDelay"; setCompletionDelay.attributeType = .booleanAttributeType; setCompletionDelay.isOptional = true; setCompletionDelay.defaultValue = true
        let setCompletionSound = NSAttributeDescription(); setCompletionSound.name = "completionSound"; setCompletionSound.attributeType = .booleanAttributeType; setCompletionSound.isOptional = true; setCompletionSound.defaultValue = true
        let setUnderlineCompleted = NSAttributeDescription(); setUnderlineCompleted.name = "underlineCompleted"; setUnderlineCompleted.attributeType = .booleanAttributeType; setUnderlineCompleted.isOptional = true; setUnderlineCompleted.defaultValue = true
        let setShowDescPreview = NSAttributeDescription(); setShowDescPreview.name = "showDescriptionPreview"; setShowDescPreview.attributeType = .booleanAttributeType; setShowDescPreview.isOptional = true; setShowDescPreview.defaultValue = false
        let setSmartDateParsing = NSAttributeDescription(); setSmartDateParsing.name = "smartDateParsing"; setSmartDateParsing.attributeType = .booleanAttributeType; setSmartDateParsing.isOptional = true; setSmartDateParsing.defaultValue = true
        let setMarkdownEnabled = NSAttributeDescription(); setMarkdownEnabled.name = "markdownEnabled"; setMarkdownEnabled.attributeType = .booleanAttributeType; setMarkdownEnabled.isOptional = true; setMarkdownEnabled.defaultValue = true
        let setSpellCheckEnabled = NSAttributeDescription(); setSpellCheckEnabled.name = "spellCheckEnabled"; setSpellCheckEnabled.attributeType = .booleanAttributeType; setSpellCheckEnabled.isOptional = true; setSpellCheckEnabled.defaultValue = true
        let setSidebarViews = NSAttributeDescription(); setSidebarViews.name = "sidebarViews"; setSidebarViews.attributeType = .stringAttributeType; setSidebarViews.isOptional = true
        let setQuickAddRemember = NSAttributeDescription(); setQuickAddRemember.name = "quickAddRememberProject"; setQuickAddRemember.attributeType = .booleanAttributeType; setQuickAddRemember.isOptional = true; setQuickAddRemember.defaultValue = false
        let setQuickAddKeep = NSAttributeDescription(); setQuickAddKeep.name = "quickAddKeepAdding"; setQuickAddKeep.attributeType = .booleanAttributeType; setQuickAddKeep.isOptional = true; setQuickAddKeep.defaultValue = false
        let setQuickAddKeepProps = NSAttributeDescription(); setQuickAddKeepProps.name = "quickAddKeepProperties"; setQuickAddKeepProps.attributeType = .booleanAttributeType; setQuickAddKeepProps.isOptional = true; setQuickAddKeepProps.defaultValue = false
        let setNewTaskPosition = NSAttributeDescription(); setNewTaskPosition.name = "newTaskPosition"; setNewTaskPosition.attributeType = .integer16AttributeType; setNewTaskPosition.isOptional = true; setNewTaskPosition.defaultValue = Int16(1)

        // --- TMNotification ---
        let notificationEntity = NSEntityDescription()
        notificationEntity.name = "TMNotification"
        notificationEntity.managedObjectClassName = "TMNotification"

        let notifID = NSAttributeDescription(); notifID.name = "id"; notifID.attributeType = .UUIDAttributeType; notifID.isOptional = true
        let notifType = NSAttributeDescription(); notifType.name = "notificationType"; notifType.attributeType = .stringAttributeType; notifType.isOptional = true
        let notifIsRead = NSAttributeDescription(); notifIsRead.name = "isRead"; notifIsRead.attributeType = .booleanAttributeType; notifIsRead.isOptional = true; notifIsRead.defaultValue = false
        let notifActorID = NSAttributeDescription(); notifActorID.name = "actorID"; notifActorID.attributeType = .stringAttributeType; notifActorID.isOptional = true
        let notifActorName = NSAttributeDescription(); notifActorName.name = "actorName"; notifActorName.attributeType = .stringAttributeType; notifActorName.isOptional = true
        let notifTargetType = NSAttributeDescription(); notifTargetType.name = "targetType"; notifTargetType.attributeType = .stringAttributeType; notifTargetType.isOptional = true
        let notifTargetID = NSAttributeDescription(); notifTargetID.name = "targetID"; notifTargetID.attributeType = .stringAttributeType; notifTargetID.isOptional = true
        let notifMessage = NSAttributeDescription(); notifMessage.name = "message"; notifMessage.attributeType = .stringAttributeType; notifMessage.isOptional = true
        let notifCreatedAt = NSAttributeDescription(); notifCreatedAt.name = "createdAt"; notifCreatedAt.attributeType = .dateAttributeType; notifCreatedAt.isOptional = true
        let notifRecipientID = NSAttributeDescription(); notifRecipientID.name = "recipientID"; notifRecipientID.attributeType = .stringAttributeType; notifRecipientID.isOptional = true

        // --- Set Attributes ---
        taskEntity.properties = [taskID, taskTitle, taskDesc, taskItemType, taskIsCompleted, taskCompletedAt, taskPriority, taskDueDate, taskHasTime, taskDeadline, taskRecurrenceRule, taskRecurrenceEndType, taskRecurrenceEndValue, taskIsPinned, taskSortOrder, taskCreatedAt, taskModifiedAt, taskCreatorID]
        projectEntity.properties = [projID, projName, projColorHex, projIcon, projIconType, projViewMode, projIsArchived, projIsInbox, projIsShared, projSortOrder, projCreatedAt, projModifiedAt]
        sectionEntity.properties = [secID, secName, secSortOrder, secCreatedAt]
        labelEntity.properties = [lblID, lblName, lblColorHex, lblIsPublic, lblSortOrder, lblOwnerID, lblCreatedAt]
        taskLabelEntity.properties = [tlID]
        reminderEntity.properties = [remID, remType, remAbsoluteTime, remRelativeOffset, remIsFired]
        attachmentEntity.properties = [attID, attName, attType, attURL, attFileData, attCreatedAt]
        commentEntity.properties = [comID, comContent, comAuthorID, comAuthorName, comCreatedAt]
        historyEntity.properties = [histID, histFieldChanged, histOldValue, histNewValue, histChangedByID, histChangedByName, histCreatedAt]
        membershipEntity.properties = [memID, memUserID, memUserEmail, memDisplayName, memRole, memInvitationStatus, memJoinedAt]
        activityEntity.properties = [actID, actActionType, actActorID, actActorName, actTargetType, actTargetID, actTargetTitle, actDetails, actCreatedAt]
        settingsEntity.properties = [setID, setTheme, setFontScale, setIsSlimMode, setHomeView, setClockFormat, setStartOfWeek, setDefaultPriority, setCompletionDelay, setCompletionSound, setUnderlineCompleted, setShowDescPreview, setSmartDateParsing, setMarkdownEnabled, setSpellCheckEnabled, setSidebarViews, setQuickAddRemember, setQuickAddKeep, setQuickAddKeepProps, setNewTaskPosition]
        notificationEntity.properties = [notifID, notifType, notifIsRead, notifActorID, notifActorName, notifTargetType, notifTargetID, notifMessage, notifCreatedAt, notifRecipientID]

        // --- Relationships ---

        // TMTask.project <-> TMProject.tasks
        let taskProject = NSRelationshipDescription()
        taskProject.name = "project"; taskProject.destinationEntity = projectEntity; taskProject.isOptional = true; taskProject.maxCount = 1; taskProject.deleteRule = .nullifyDeleteRule
        let projTasks = NSRelationshipDescription()
        projTasks.name = "tasks"; projTasks.destinationEntity = taskEntity; projTasks.isOptional = true; projTasks.maxCount = 0; projTasks.deleteRule = .cascadeDeleteRule
        taskProject.inverseRelationship = projTasks; projTasks.inverseRelationship = taskProject

        // TMTask.section <-> TMSection.tasks
        let taskSection = NSRelationshipDescription()
        taskSection.name = "section"; taskSection.destinationEntity = sectionEntity; taskSection.isOptional = true; taskSection.maxCount = 1; taskSection.deleteRule = .nullifyDeleteRule
        let secTasks = NSRelationshipDescription()
        secTasks.name = "tasks"; secTasks.destinationEntity = taskEntity; secTasks.isOptional = true; secTasks.maxCount = 0; secTasks.deleteRule = .nullifyDeleteRule
        taskSection.inverseRelationship = secTasks; secTasks.inverseRelationship = taskSection

        // TMTask.parentTask <-> TMTask.subTasks
        let taskParent = NSRelationshipDescription()
        taskParent.name = "parentTask"; taskParent.destinationEntity = taskEntity; taskParent.isOptional = true; taskParent.maxCount = 1; taskParent.deleteRule = .nullifyDeleteRule
        let taskSubTasks = NSRelationshipDescription()
        taskSubTasks.name = "subTasks"; taskSubTasks.destinationEntity = taskEntity; taskSubTasks.isOptional = true; taskSubTasks.maxCount = 0; taskSubTasks.deleteRule = .cascadeDeleteRule
        taskParent.inverseRelationship = taskSubTasks; taskSubTasks.inverseRelationship = taskParent

        // TMTask.labels <-> TMTaskLabel.task
        let taskLabels = NSRelationshipDescription()
        taskLabels.name = "labels"; taskLabels.destinationEntity = taskLabelEntity; taskLabels.isOptional = true; taskLabels.maxCount = 0; taskLabels.deleteRule = .cascadeDeleteRule
        let tlTask = NSRelationshipDescription()
        tlTask.name = "task"; tlTask.destinationEntity = taskEntity; tlTask.isOptional = true; tlTask.maxCount = 1; tlTask.deleteRule = .nullifyDeleteRule
        taskLabels.inverseRelationship = tlTask; tlTask.inverseRelationship = taskLabels

        // TMTask.reminders <-> TMReminder.task
        let taskReminders = NSRelationshipDescription()
        taskReminders.name = "reminders"; taskReminders.destinationEntity = reminderEntity; taskReminders.isOptional = true; taskReminders.maxCount = 0; taskReminders.deleteRule = .cascadeDeleteRule
        let remTask = NSRelationshipDescription()
        remTask.name = "task"; remTask.destinationEntity = taskEntity; remTask.isOptional = true; remTask.maxCount = 1; remTask.deleteRule = .nullifyDeleteRule
        taskReminders.inverseRelationship = remTask; remTask.inverseRelationship = taskReminders

        // TMTask.attachments <-> TMAttachment.task
        let taskAttachments = NSRelationshipDescription()
        taskAttachments.name = "attachments"; taskAttachments.destinationEntity = attachmentEntity; taskAttachments.isOptional = true; taskAttachments.maxCount = 0; taskAttachments.deleteRule = .cascadeDeleteRule
        let attTask = NSRelationshipDescription()
        attTask.name = "task"; attTask.destinationEntity = taskEntity; attTask.isOptional = true; attTask.maxCount = 1; attTask.deleteRule = .nullifyDeleteRule
        taskAttachments.inverseRelationship = attTask; attTask.inverseRelationship = taskAttachments

        // TMTask.comments <-> TMComment.task
        let taskComments = NSRelationshipDescription()
        taskComments.name = "comments"; taskComments.destinationEntity = commentEntity; taskComments.isOptional = true; taskComments.maxCount = 0; taskComments.deleteRule = .cascadeDeleteRule
        let comTask = NSRelationshipDescription()
        comTask.name = "task"; comTask.destinationEntity = taskEntity; comTask.isOptional = true; comTask.maxCount = 1; comTask.deleteRule = .nullifyDeleteRule
        taskComments.inverseRelationship = comTask; comTask.inverseRelationship = taskComments

        // TMTask.history <-> TMTaskHistory.task
        let taskHistory = NSRelationshipDescription()
        taskHistory.name = "history"; taskHistory.destinationEntity = historyEntity; taskHistory.isOptional = true; taskHistory.maxCount = 0; taskHistory.deleteRule = .cascadeDeleteRule
        let histTask = NSRelationshipDescription()
        histTask.name = "task"; histTask.destinationEntity = taskEntity; histTask.isOptional = true; histTask.maxCount = 1; histTask.deleteRule = .nullifyDeleteRule
        taskHistory.inverseRelationship = histTask; histTask.inverseRelationship = taskHistory

        // TMSection.project <-> TMProject.sections
        let secProject = NSRelationshipDescription()
        secProject.name = "project"; secProject.destinationEntity = projectEntity; secProject.isOptional = true; secProject.maxCount = 1; secProject.deleteRule = .nullifyDeleteRule
        let projSections = NSRelationshipDescription()
        projSections.name = "sections"; projSections.destinationEntity = sectionEntity; projSections.isOptional = true; projSections.maxCount = 0; projSections.deleteRule = .cascadeDeleteRule
        secProject.inverseRelationship = projSections; projSections.inverseRelationship = secProject

        // TMProject.parentProject <-> TMProject.childProjects
        let projParent = NSRelationshipDescription()
        projParent.name = "parentProject"; projParent.destinationEntity = projectEntity; projParent.isOptional = true; projParent.maxCount = 1; projParent.deleteRule = .nullifyDeleteRule
        let projChildren = NSRelationshipDescription()
        projChildren.name = "childProjects"; projChildren.destinationEntity = projectEntity; projChildren.isOptional = true; projChildren.maxCount = 0; projChildren.deleteRule = .cascadeDeleteRule
        projParent.inverseRelationship = projChildren; projChildren.inverseRelationship = projParent

        // TMProject.memberships <-> TMProjectMembership.project
        let projMemberships = NSRelationshipDescription()
        projMemberships.name = "memberships"; projMemberships.destinationEntity = membershipEntity; projMemberships.isOptional = true; projMemberships.maxCount = 0; projMemberships.deleteRule = .cascadeDeleteRule
        let memProject = NSRelationshipDescription()
        memProject.name = "project"; memProject.destinationEntity = projectEntity; memProject.isOptional = true; memProject.maxCount = 1; memProject.deleteRule = .nullifyDeleteRule
        projMemberships.inverseRelationship = memProject; memProject.inverseRelationship = projMemberships

        // TMProject.activities <-> TMActivity.project
        let projActivities = NSRelationshipDescription()
        projActivities.name = "activities"; projActivities.destinationEntity = activityEntity; projActivities.isOptional = true; projActivities.maxCount = 0; projActivities.deleteRule = .cascadeDeleteRule
        let actProject = NSRelationshipDescription()
        actProject.name = "project"; actProject.destinationEntity = projectEntity; actProject.isOptional = true; actProject.maxCount = 1; actProject.deleteRule = .nullifyDeleteRule
        projActivities.inverseRelationship = actProject; actProject.inverseRelationship = projActivities

        // TMTaskLabel.label <-> TMLabel.taskLabels
        let tlLabel = NSRelationshipDescription()
        tlLabel.name = "label"; tlLabel.destinationEntity = labelEntity; tlLabel.isOptional = true; tlLabel.maxCount = 1; tlLabel.deleteRule = .nullifyDeleteRule
        let lblTaskLabels = NSRelationshipDescription()
        lblTaskLabels.name = "taskLabels"; lblTaskLabels.destinationEntity = taskLabelEntity; lblTaskLabels.isOptional = true; lblTaskLabels.maxCount = 0; lblTaskLabels.deleteRule = .cascadeDeleteRule
        tlLabel.inverseRelationship = lblTaskLabels; lblTaskLabels.inverseRelationship = tlLabel

        // Add relationships to entities
        taskEntity.properties += [taskProject, taskSection, taskParent, taskSubTasks, taskLabels, taskReminders, taskAttachments, taskComments, taskHistory]
        projectEntity.properties += [projTasks, projSections, projParent, projChildren, projMemberships, projActivities]
        sectionEntity.properties += [secProject, secTasks]
        taskLabelEntity.properties += [tlTask, tlLabel]
        reminderEntity.properties += [remTask]
        attachmentEntity.properties += [attTask]
        commentEntity.properties += [comTask]
        historyEntity.properties += [histTask]
        membershipEntity.properties += [memProject]
        activityEntity.properties += [actProject]
        labelEntity.properties += [lblTaskLabels]

        model.entities = [taskEntity, projectEntity, sectionEntity, labelEntity, taskLabelEntity, reminderEntity, attachmentEntity, commentEntity, historyEntity, membershipEntity, activityEntity, settingsEntity, notificationEntity]

        return model
    }
}
