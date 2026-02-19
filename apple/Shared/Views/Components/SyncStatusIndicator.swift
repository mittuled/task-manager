import SwiftUI

// T054: Sync status indicator view component

struct SyncStatusIndicator: View {
    @Bindable var syncStatus: SyncStatusService

    init(syncStatus: SyncStatusService) {
        self.syncStatus = syncStatus
    }

    var body: some View {
        HStack(spacing: 6) {
            statusIcon
            if case .error(let message) = syncStatus.state {
                Text(message)
                    .font(.caption2)
                    .foregroundStyle(.secondary)
            }
        }
        .padding(.horizontal, 8)
        .padding(.vertical, 4)
        .background(.ultraThinMaterial, in: Capsule())
    }

    @ViewBuilder
    private var statusIcon: some View {
        switch syncStatus.state {
        case .upToDate:
            Image(systemName: "checkmark.circle.fill")
                .foregroundStyle(.green)
                .font(.caption)
        case .syncing:
            ProgressView()
                .controlSize(.mini)
        case .error:
            Image(systemName: "exclamationmark.triangle.fill")
                .foregroundStyle(.orange)
                .font(.caption)
        }
    }
}
