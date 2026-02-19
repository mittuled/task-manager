// T252: iOS today tasks widget using WidgetKit — stub
// Requires WidgetKit framework and widget extension target
#if os(iOS)
import SwiftUI

struct TodayTasksWidgetView: View {
    var body: some View {
        VStack(alignment: .leading) {
            Text("Today's Tasks")
                .font(.headline)
            Text("Configure widget in app")
                .foregroundStyle(.secondary)
        }
        .padding()
    }
}
#endif
