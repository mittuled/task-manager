import SwiftUI

// MARK: - RecurrenceRuleEditor (T128)

/// A form for editing a RecurrenceRule: frequency, interval, optional days-of-week, and end condition.
struct RecurrenceRuleEditor: View {
    @Binding var frequency: RecurrenceFrequency
    @Binding var interval: Int
    @Binding var daysOfWeek: [Int]
    @Binding var endType: RecurrenceEndType
    @Binding var endDate: Date?
    @Binding var endCount: Int

    private let dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

    var body: some View {
        Form {
            // Frequency
            Section("Frequency") {
                Picker("Repeat", selection: $frequency) {
                    ForEach(RecurrenceFrequency.allCases, id: \.self) { freq in
                        Text(freq.rawValue.capitalized).tag(freq)
                    }
                }

                Stepper("Every \(interval) \(frequencyUnit)", value: $interval, in: 1...365)
            }

            // Days of week (shown for weekly)
            if frequency == .weekly {
                Section("Days of Week") {
                    HStack {
                        ForEach(0..<7, id: \.self) { day in
                            Toggle(dayLabels[day], isOn: dayBinding(for: day))
                                .toggleStyle(.button)
                                .font(.caption)
                        }
                    }
                }
            }

            // End condition
            Section("Ends") {
                Picker("End Condition", selection: $endType) {
                    Text("Never").tag(RecurrenceEndType.never)
                    Text("On Date").tag(RecurrenceEndType.onDate)
                    Text("After Count").tag(RecurrenceEndType.afterCount)
                }

                switch endType {
                case .onDate:
                    DatePicker(
                        "End Date",
                        selection: Binding(
                            get: { endDate ?? Date() },
                            set: { endDate = $0 }
                        ),
                        displayedComponents: [.date]
                    )
                case .afterCount:
                    Stepper("After \(endCount) occurrences", value: $endCount, in: 1...999)
                case .never:
                    EmptyView()
                }
            }
        }
    }

    private var frequencyUnit: String {
        switch frequency {
        case .daily:   return interval == 1 ? "day" : "days"
        case .weekly:  return interval == 1 ? "week" : "weeks"
        case .monthly: return interval == 1 ? "month" : "months"
        case .yearly:  return interval == 1 ? "year" : "years"
        }
    }

    private func dayBinding(for day: Int) -> Binding<Bool> {
        Binding(
            get: { daysOfWeek.contains(day) },
            set: { isOn in
                if isOn {
                    if !daysOfWeek.contains(day) { daysOfWeek.append(day) }
                } else {
                    daysOfWeek.removeAll { $0 == day }
                }
            }
        )
    }
}
