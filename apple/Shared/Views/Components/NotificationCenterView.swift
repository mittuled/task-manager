import SwiftUI

// T182: In-app notification center — notification list with read/unread

struct NotificationCenterView: View {

    var body: some View {
        VStack {
            Text("Notifications")
                .font(.headline)
            Text("No new notifications")
                .foregroundStyle(.secondary)
        }
        .padding()
    }
}
