import Foundation

// MARK: - Priority Levels (FR-022)

enum Priority: Int16, CaseIterable, Sendable {
    case high = 1    // P1 — red
    case medium = 2  // P2 — orange
    case low = 3     // P3 — blue
    case none = 4    // P4 — no indicator

    var label: String {
        switch self {
        case .high: "High"
        case .medium: "Medium"
        case .low: "Low"
        case .none: "None"
        }
    }
}

// MARK: - Item Types (FR-002)

enum ItemType: Int16, CaseIterable, Sendable {
    case task = 0  // Completable
    case note = 1  // Reference item — no completion checkbox
}

// MARK: - View Modes (FR-037)

enum ViewMode: Int16, CaseIterable, Sendable {
    case list = 0
    case board = 1
}

// MARK: - Recurrence Frequency (FR-027)

enum RecurrenceFrequency: String, CaseIterable, Sendable, Codable {
    case daily
    case weekly
    case monthly
    case yearly
}

// MARK: - Recurrence End Type (FR-028)

enum RecurrenceEndType: Int16, CaseIterable, Sendable {
    case never = 0
    case onDate = 1
    case afterCount = 2
}

// MARK: - Reminder Type (FR-030)

enum ReminderType: Int16, CaseIterable, Sendable {
    case absolute = 0
    case relative = 1
}

// MARK: - Attachment Type (FR-053)

enum AttachmentType: Int16, CaseIterable, Sendable {
    case file = 0
    case link = 1
}

// MARK: - Project Membership Role (FR-079)

enum MemberRole: Int16, CaseIterable, Sendable {
    case owner = 0
    case editor = 1
    case viewer = 2
}

// MARK: - Invitation Status

enum InvitationStatus: Int16, CaseIterable, Sendable {
    case pending = 0
    case accepted = 1
    case declined = 2
}

// MARK: - Theme (FR-064)

enum AppTheme: Int16, CaseIterable, Sendable {
    case light = 0
    case dark = 1
    case darkBlue = 2
    case system = 3
}

// MARK: - Sort Options (FR-038)

enum SortOption: String, CaseIterable, Sendable {
    case name
    case dueDate
    case dateAdded
    case priority
    case custom
}

enum SortDirection: String, CaseIterable, Sendable {
    case ascending
    case descending
}

// MARK: - Notification Type (FR-082)

enum NotificationType: String, CaseIterable, Sendable {
    case invitation
    case taskAssigned = "task_assigned"
    case taskCompleted = "task_completed"
    case commentAdded = "comment_added"
    case reminder
}

// MARK: - Activity Action Type (FR-083)

enum ActivityActionType: String, CaseIterable, Sendable {
    case created
    case completed
    case assigned
    case commented
    case moved
    case deleted
}

// MARK: - New Task Position

enum NewTaskPosition: Int16, CaseIterable, Sendable {
    case top = 0
    case bottom = 1
}
