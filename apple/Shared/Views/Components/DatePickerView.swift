import SwiftUI

// MARK: - DatePickerView (T127)

/// A date picker with calendar display and quick-select presets (Today, Tomorrow, Next Week).
struct DatePickerView: View {
    @Binding var selectedDate: Date?
    var onDateSelected: ((Date) -> Void)?

    @State private var displayedDate: Date = Date()

    private let calendar = Calendar.current

    var body: some View {
        VStack(spacing: 12) {
            // Quick presets
            HStack(spacing: 8) {
                presetButton("Today", date: Date())
                presetButton("Tomorrow", date: calendar.date(byAdding: .day, value: 1, to: Date())!)
                presetButton("Next Week", date: calendar.date(byAdding: .weekOfYear, value: 1, to: Date())!)
            }

            Divider()

            // Calendar picker
            DatePicker(
                "Due Date",
                selection: $displayedDate,
                displayedComponents: [.date]
            )
            .datePickerStyle(.graphical)
            .onChange(of: displayedDate) { _, newValue in
                selectedDate = newValue
                onDateSelected?(newValue)
            }
        }
        .padding()
        .onAppear {
            if let existing = selectedDate {
                displayedDate = existing
            }
        }
    }

    @ViewBuilder
    private func presetButton(_ title: String, date: Date) -> some View {
        Button {
            displayedDate = date
            selectedDate = date
            onDateSelected?(date)
        } label: {
            Text(title)
                .font(.caption)
                .padding(.horizontal, 12)
                .padding(.vertical, 6)
                .background(
                    RoundedRectangle(cornerRadius: 8)
                        .fill(Color.accentColor.opacity(0.12))
                )
        }
        .buttonStyle(.plain)
    }
}
