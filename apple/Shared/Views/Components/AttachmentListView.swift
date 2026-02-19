import SwiftUI

// T205: AttachmentListView — displays attachments for a task (stub)

struct AttachmentListView: View {
    let task: TMTask

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Attachments")
                .font(.headline)

            Text("No attachments yet.")
                .foregroundStyle(.secondary)
                .font(.subheadline)
        }
        .padding()
    }
}
