import Foundation
import CoreData
import CloudKit
import os
import Combine

// T029: CloudKit sync status tracking service

@Observable
final class SyncStatusService: @unchecked Sendable {
    enum SyncState: Sendable {
        case upToDate
        case syncing
        case error(String)
    }

    private(set) var state: SyncState = .upToDate
    private var cancellables = Set<AnyCancellable>()

    init(container: NSPersistentCloudKitContainer) {
        observeSyncEvents(container: container)
    }

    private func observeSyncEvents(container: NSPersistentCloudKitContainer) {
        NotificationCenter.default.publisher(for: NSPersistentCloudKitContainer.eventChangedNotification, object: container)
            .compactMap { notification in
                notification.userInfo?[NSPersistentCloudKitContainer.eventNotificationUserInfoKey] as? NSPersistentCloudKitContainer.Event
            }
            .receive(on: DispatchQueue.main)
            .sink { [weak self] event in
                self?.handleEvent(event)
            }
            .store(in: &cancellables)
    }

    private func handleEvent(_ event: NSPersistentCloudKitContainer.Event) {
        if event.endDate == nil {
            state = .syncing
            Logger.sync.info("CloudKit sync started: \(event.type.rawValue)")
        } else if let error = event.error {
            state = .error(error.localizedDescription)
            Logger.sync.error("CloudKit sync error: \(error.localizedDescription)")
        } else {
            state = .upToDate
            Logger.sync.info("CloudKit sync completed successfully")
        }
    }
}
