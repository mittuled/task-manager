import Testing
import SwiftUI
@testable import TaskManagerShared

// T022: Tests for ErrorBannerView — error description, retry action, dismiss (FR-097)

@Suite("ErrorBannerView Tests")
struct ErrorBannerViewTests {

    @Test("Renders with error message")
    func rendersWithErrorMessage() {
        let view = ErrorBannerView(message: "Sync failed")
        #expect(view.message == "Sync failed")
    }

    @Test("Provides retry action")
    func providesRetryAction() {
        var retryCalled = false
        let view = ErrorBannerView(
            message: "Error occurred",
            onRetry: { retryCalled = true }
        )
        #expect(view.onRetry != nil)
    }

    @Test("Provides dismiss action")
    func providesDismissAction() {
        var dismissed = false
        let view = ErrorBannerView(
            message: "Error occurred",
            onDismiss: { dismissed = true }
        )
        #expect(view.onDismiss != nil)
    }

    @Test("Can have both retry and dismiss actions")
    func hasBothActions() {
        let view = ErrorBannerView(
            message: "Error",
            onRetry: {},
            onDismiss: {}
        )
        #expect(view.onRetry != nil)
        #expect(view.onDismiss != nil)
    }

    @Test("Renders without optional actions")
    func rendersWithoutOptionalActions() {
        let view = ErrorBannerView(message: "Error only")
        #expect(view.onRetry == nil)
        #expect(view.onDismiss == nil)
    }
}
