import SwiftUI
import CoreData

// MARK: - SidebarView (T159)
// Configurable sidebar navigation showing available views.

struct SidebarView: View {

    @State private var viewModel: SidebarViewModel
    @State private var selection: String?

    let context: NSManagedObjectContext

    init(context: NSManagedObjectContext) {
        self.context = context
        _viewModel = State(initialValue: SidebarViewModel(context: context))
    }

    var body: some View {
        List(selection: $selection) {
            ForEach(viewModel.views.filter(\.isVisible)) { item in
                NavigationLink(value: item.id) {
                    Label(item.title, systemImage: item.systemImage)
                }
            }
        }
        .navigationTitle("Task Manager")
        .onAppear {
            if selection == nil {
                selection = viewModel.homeView
            }
        }
    }
}
