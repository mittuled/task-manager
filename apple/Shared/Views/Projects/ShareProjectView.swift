import SwiftUI

// T177: Share project UI — member list with roles, invite by email

struct ShareProjectView: View {
    let projectName: String

    var body: some View {
        VStack {
            Text("Share \(projectName)")
                .font(.headline)
            Text("Invite collaborators by email")
                .foregroundStyle(.secondary)
        }
        .padding()
    }
}
