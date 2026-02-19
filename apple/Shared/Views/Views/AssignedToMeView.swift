import SwiftUI

// T180: "Assigned to me" view — tasks assigned to current user across shared projects

struct AssignedToMeView: View {

    var body: some View {
        VStack {
            Text("Assigned to Me")
                .font(.headline)
            Text("Tasks assigned to you will appear here")
                .foregroundStyle(.secondary)
        }
        .padding()
    }
}
