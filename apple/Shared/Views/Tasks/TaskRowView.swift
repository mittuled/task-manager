import SwiftUI

// MARK: - TaskRowView (T079)

struct TaskRowView: View {

    let task: TMTask
    var onToggle: (() -> Void)?

    var body: some View {
        HStack(spacing: 8) {
            // Checkbox — hidden for notes
            if task.itemTypeValue != .note {
                Button(action: { onToggle?() }) {
                    Image(systemName: task.isCompleted ? "checkmark.circle.fill" : "circle")
                        .foregroundStyle(task.isCompleted ? .green : .secondary)
                }
                .buttonStyle(.plain)
            }

            Text(task.title ?? "Untitled")
                .strikethrough(task.isCompleted)
                .lineLimit(1)

            Spacer()

            // Subtask progress badge
            if let subs = task.subTasks, subs.count > 0 {
                let allSubs = subs.compactMap { $0 as? TMTask }
                let completed = allSubs.filter(\.isCompleted).count
                Text("\(completed)/\(allSubs.count) complete")
                    .font(.caption2)
                    .foregroundStyle(.secondary)
                    .padding(.horizontal, 6)
                    .padding(.vertical, 2)
                    .background(.quaternary, in: Capsule())
            }

            // Priority indicator
            if task.priorityValue != .none {
                Circle()
                    .fill(priorityColor)
                    .frame(width: 8, height: 8)
            }

            // Pin indicator
            if task.isPinned {
                Image(systemName: "pin.fill")
                    .font(.caption)
                    .foregroundStyle(.orange)
            }
        }
        .padding(.vertical, 2)
    }

    private var priorityColor: Color {
        switch task.priorityValue {
        case .high: .red
        case .medium: .orange
        case .low: .blue
        case .none: .clear
        }
    }
}
