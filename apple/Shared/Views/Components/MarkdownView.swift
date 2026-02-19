import SwiftUI

// MARK: - MarkdownView (T081)
// Simple Markdown renderer using AttributedString (macOS 15+ / iOS 16+).

struct MarkdownView: View {

    let markdown: String

    var body: some View {
        if let attributed = try? AttributedString(markdown: markdown) {
            Text(attributed)
        } else {
            Text(markdown)
        }
    }
}
