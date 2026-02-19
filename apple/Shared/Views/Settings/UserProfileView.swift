import SwiftUI

public struct UserProfileView: View {

    @Bindable var viewModel: UserProfileViewModel

    public init(viewModel: UserProfileViewModel) {
        self.viewModel = viewModel
    }

    public var body: some View {
        Form {
            Section {
                HStack {
                    Image(systemName: "person.circle.fill")
                        .font(.system(size: 48))
                        .foregroundStyle(.secondary)
                    VStack(alignment: .leading) {
                        Text(viewModel.displayName)
                            .font(.title3)
                            .fontWeight(.semibold)
                        if let userID = viewModel.userID {
                            Text(userID)
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                    }
                }
                .padding(.vertical, 4)
            }

            Section {
                Button(role: .destructive) {
                    viewModel.signOut()
                } label: {
                    Label("Sign Out", systemImage: "rectangle.portrait.and.arrow.right")
                }
            }
        }
        .navigationTitle("Profile")
        #if os(iOS)
        .glassEffect(.regular.interactive, in: .rect(cornerRadius: 16))
        #endif
    }
}
