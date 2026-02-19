import Foundation

// MARK: - Parsed Quick Add Result (T111)

struct ParsedQuickAdd {
    var title: String
    var priority: Priority?
    var labelNames: [String]
    var projectName: String?
    var dueDate: Date?
    var dueDateText: String?
}

// MARK: - Quick Add Parser (T111)

struct QuickAddParser {

    func parse(_ input: String) -> ParsedQuickAdd {
        var priority: Priority?
        var labelNames: [String] = []
        var projectName: String?

        let tokens = input.components(separatedBy: " ")
        var remainingTokens: [String] = []

        // First pass: extract modifier tokens (!, @, #)
        for token in tokens {
            if let p = parsePriority(token) {
                priority = p
            } else if token.hasPrefix("@") && token.count > 1 {
                labelNames.append(String(token.dropFirst()))
            } else if token.hasPrefix("#") && token.count > 1 {
                projectName = String(token.dropFirst())
            } else {
                remainingTokens.append(token)
            }
        }

        // Second pass: scan remaining text for date keywords
        let remainingText = remainingTokens.joined(separator: " ")
        let (dateText, dueDate, titleAfterDate) = extractDate(from: remainingText)

        let title = titleAfterDate
            .trimmingCharacters(in: .whitespaces)
            .replacingOccurrences(of: "  ", with: " ")

        return ParsedQuickAdd(
            title: title,
            priority: priority,
            labelNames: labelNames,
            projectName: projectName,
            dueDate: dueDate,
            dueDateText: dateText
        )
    }

    // MARK: - Private Helpers

    private func parsePriority(_ token: String) -> Priority? {
        guard token.hasPrefix("!"), token.count == 2,
              let digit = Int(String(token.last!)),
              (1...4).contains(digit) else { return nil }
        return Priority(rawValue: Int16(digit))
    }

    private func extractDate(from text: String) -> (String?, Date?, String) {
        let calendar = Calendar.current
        let startOfToday = calendar.startOfDay(for: Date())

        // Check "in N week(s)"
        if let range = text.range(of: #"in \d+ weeks?"#, options: [.regularExpression, .caseInsensitive]) {
            let matched = String(text[range]).lowercased()
            let digits = matched.filter { $0.isNumber }
            if let weeks = Int(digits) {
                let date = calendar.date(byAdding: .day, value: weeks * 7, to: startOfToday)
                let titleText = text.replacingCharacters(in: range, with: "")
                return (matched, date, titleText)
            }
        }

        // Check "in N days"
        if let range = text.range(of: #"in \d+ days?"#, options: [.regularExpression, .caseInsensitive]) {
            let matched = String(text[range]).lowercased()
            let digits = matched.filter { $0.isNumber }
            if let days = Int(digits) {
                let date = calendar.date(byAdding: .day, value: days, to: startOfToday)
                let titleText = text.replacingCharacters(in: range, with: "")
                return (matched, date, titleText)
            }
        }

        // Check "next <weekday>"
        let weekdays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
        for (index, dayName) in weekdays.enumerated() {
            let pattern = "next \(dayName)"
            if let range = text.range(of: pattern, options: .caseInsensitive) {
                // Monday=2 in Calendar weekday (Sunday=1)
                let targetWeekday = index + 2 > 7 ? (index + 2 - 7) : index + 2
                let date = nextOccurrence(of: targetWeekday, from: startOfToday)
                let titleText = text.replacingCharacters(in: range, with: "")
                return (pattern, date, titleText)
            }
        }

        // Check "tomorrow"
        if let range = text.range(of: "tomorrow", options: .caseInsensitive) {
            let date = calendar.date(byAdding: .day, value: 1, to: startOfToday)
            let titleText = text.replacingCharacters(in: range, with: "")
            return ("tomorrow", date, titleText)
        }

        // Check "today"
        if let range = text.range(of: "today", options: .caseInsensitive) {
            let titleText = text.replacingCharacters(in: range, with: "")
            return ("today", startOfToday, titleText)
        }

        return (nil, nil, text)
    }

    private func nextOccurrence(of weekday: Int, from date: Date) -> Date? {
        let calendar = Calendar.current
        let currentWeekday = calendar.component(.weekday, from: date)
        var daysToAdd = weekday - currentWeekday
        if daysToAdd <= 0 { daysToAdd += 7 }
        return calendar.date(byAdding: .day, value: daysToAdd, to: date)
    }
}
