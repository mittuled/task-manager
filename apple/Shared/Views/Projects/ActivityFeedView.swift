import SwiftUI

// T238: Activity feed UI — stub view for project activity timeline

struct ActivityFeedView: View {
    let projectName: String

    var body: some View {
        VStack {
            Text("Activity Feed")
                .font(.headline)
            Text("Recent activity for \(projectName)")
                .foregroundStyle(.secondary)
        }
        .padding()
    }
}
