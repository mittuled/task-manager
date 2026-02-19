import SwiftUI

// T240: Comment section UI — stub view for task comments

struct CommentSectionView: View {
    let taskTitle: String

    var body: some View {
        VStack {
            Text("Comments")
                .font(.headline)
            Text("Discussion for \(taskTitle)")
                .foregroundStyle(.secondary)
        }
        .padding()
    }
}
