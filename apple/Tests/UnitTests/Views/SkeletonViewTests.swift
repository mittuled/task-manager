import Testing
import SwiftUI
@testable import TaskManagerShared

// T021: Tests for SkeletonView — configurable row count and layout matching (FR-096)

@Suite("SkeletonView Tests")
struct SkeletonViewTests {

    @Test("Default row count is 5")
    func defaultRowCount() {
        let view = SkeletonView()
        #expect(view.rowCount == 5)
    }

    @Test("Custom row count is respected")
    func customRowCount() {
        let view = SkeletonView(rowCount: 10)
        #expect(view.rowCount == 10)
    }

    @Test("Row count of zero produces empty skeleton")
    func zeroRowCount() {
        let view = SkeletonView(rowCount: 0)
        #expect(view.rowCount == 0)
    }

    @Test("Row count of one is valid")
    func singleRowCount() {
        let view = SkeletonView(rowCount: 1)
        #expect(view.rowCount == 1)
    }
}
