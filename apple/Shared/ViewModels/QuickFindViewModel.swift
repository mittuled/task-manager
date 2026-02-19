import Foundation
import CoreData
import Observation

// MARK: - Quick Find View Model (T115)

@Observable
final class QuickFindViewModel: @unchecked Sendable {

    private let searchService: SearchService

    var query: String = "" {
        didSet { performSearch() }
    }

    var results: [SearchResult] = []
    var selectedIndex: Int = 0

    init(context: NSManagedObjectContext) {
        self.searchService = SearchService(context: context)
    }

    func performSearch() {
        results = searchService.search(query: query)
        selectedIndex = 0
    }

    func moveSelectionUp() {
        if selectedIndex > 0 { selectedIndex -= 1 }
    }

    func moveSelectionDown() {
        if selectedIndex < results.count - 1 { selectedIndex += 1 }
    }
}
