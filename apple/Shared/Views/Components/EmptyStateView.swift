import SwiftUI

// T040: Empty state view with optional SF Symbol, title, subtitle, and action button.
// Uses ContentUnavailableView when available for native platform look.

public struct EmptyStateView: View {

    // MARK: - Properties

    public let title: String
    public let subtitle: String
    public let systemImage: String?
    public let actionTitle: String?
    public let action: (() -> Void)?

    // MARK: - Initialization

    public init(
        title: String,
        subtitle: String,
        systemImage: String? = nil,
        actionTitle: String? = nil,
        action: (() -> Void)? = nil
    ) {
        self.title = title
        self.subtitle = subtitle
        self.systemImage = systemImage
        self.actionTitle = actionTitle
        self.action = action
    }

    // MARK: - Body

    public var body: some View {
        ContentUnavailableView {
            Label(title, systemImage: systemImage ?? "tray")
                .labelStyle(.iconOnly)
            Text(title)
                .font(.headline)
        } description: {
            Text(subtitle)
                .font(.subheadline)
                .foregroundStyle(.secondary)
        } actions: {
            if let actionTitle, let action {
                Button(actionTitle, action: action)
                    .buttonStyle(.borderedProminent)
            }
        }
    }
}
