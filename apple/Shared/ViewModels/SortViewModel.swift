import Foundation
import CoreData
import Observation

// MARK: - SortViewModel (T162)

@Observable
final class SortViewModel: @unchecked Sendable {

    private let context: NSManagedObjectContext

    var sortOption: SortOption = .custom
    var sortDirection: SortDirection = .ascending

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Sorting

    func sortTasks(_ tasks: [TMTask]) -> [TMTask] {
        let sorted: [TMTask]

        switch sortOption {
        case .name:
            sorted = tasks.sorted { lhs, rhs in
                let lTitle = lhs.title ?? ""
                let rTitle = rhs.title ?? ""
                return lTitle.localizedCaseInsensitiveCompare(rTitle) == .orderedAscending
            }

        case .dueDate:
            sorted = tasks.sorted { lhs, rhs in
                switch (lhs.dueDate, rhs.dueDate) {
                case let (l?, r?):
                    return l < r
                case (_?, nil):
                    return true
                case (nil, _?):
                    return false
                case (nil, nil):
                    return false
                }
            }

        case .priority:
            sorted = tasks.sorted { lhs, rhs in
                lhs.priority < rhs.priority
            }

        case .dateAdded:
            sorted = tasks.sorted { lhs, rhs in
                let lDate = lhs.createdAt ?? Date.distantPast
                let rDate = rhs.createdAt ?? Date.distantPast
                return lDate < rDate
            }

        case .custom:
            sorted = tasks.sorted { lhs, rhs in
                lhs.sortOrder < rhs.sortOrder
            }
        }

        return sortDirection == .ascending ? sorted : sorted.reversed()
    }
}
