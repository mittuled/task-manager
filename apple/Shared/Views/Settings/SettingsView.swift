import SwiftUI
import CoreData

// T214: SettingsView stub — placeholder for settings UI

struct SettingsView: View {
    @State private var viewModel: SettingsViewModel

    init(context: NSManagedObjectContext) {
        _viewModel = State(initialValue: SettingsViewModel(context: context))
    }

    var body: some View {
        Text("Settings")
            .font(.title)
    }
}
