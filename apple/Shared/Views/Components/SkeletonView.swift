import SwiftUI

// T041: Skeleton loading placeholder view with shimmer animation.
// Displays placeholder rows mimicking content layout while data loads.

public struct SkeletonView: View {

    // MARK: - Properties

    public let rowCount: Int

    // MARK: - State

    @State private var isAnimating = false

    // MARK: - Initialization

    public init(rowCount: Int = 5) {
        self.rowCount = rowCount
    }

    // MARK: - Body

    public var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            ForEach(0..<rowCount, id: \.self) { _ in
                skeletonRow
            }
        }
        .padding()
        .onAppear {
            withAnimation(
                .easeInOut(duration: 1.0)
                .repeatForever(autoreverses: true)
            ) {
                isAnimating = true
            }
        }
    }

    // MARK: - Skeleton Row

    private var skeletonRow: some View {
        HStack(spacing: 12) {
            Circle()
                .fill(Color.gray.opacity(0.3))
                .frame(width: 32, height: 32)

            VStack(alignment: .leading, spacing: 6) {
                RoundedRectangle(cornerRadius: 4)
                    .fill(Color.gray.opacity(0.3))
                    .frame(width: 160, height: 12)

                RoundedRectangle(cornerRadius: 4)
                    .fill(Color.gray.opacity(0.3))
                    .frame(width: 100, height: 10)
            }
        }
        .opacity(isAnimating ? 0.4 : 1.0)
    }
}
