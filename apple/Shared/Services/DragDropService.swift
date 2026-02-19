import Foundation
import CoreData

// MARK: - DragDropService (T196-T199)

final class DragDropService: @unchecked Sendable {

    private let context: NSManagedObjectContext

    init(context: NSManagedObjectContext) {
        self.context = context
    }

    // MARK: - Reorder within list

    /// Reorders a task to the given index within a list of tasks, recalculating sortOrder
    /// using the midpoint algorithm.
    ///
    /// - Parameters:
    ///   - task: The task being moved.
    ///   - index: The target index in the list (0-based).
    ///   - tasks: The current ordered list of tasks (before the move).
    func reorder(task: TMTask, to index: Int, in tasks: [TMTask]) {
        // Build list excluding the moved task
        let others = tasks.filter { $0 !== task }

        let clampedIndex = min(max(index, 0), others.count)

        if clampedIndex == 0 {
            // Moving to beginning
            if let first = others.first {
                task.sortOrder = first.sortOrder - 1.0
            } else {
                task.sortOrder = 0.0
            }
        } else if clampedIndex >= others.count {
            // Moving to end
            if let last = others.last {
                task.sortOrder = last.sortOrder + 1.0
            } else {
                task.sortOrder = 0.0
            }
        } else {
            // Moving between two items — midpoint
            let before = others[clampedIndex - 1]
            let after = others[clampedIndex]
            task.sortOrder = (before.sortOrder + after.sortOrder) / 2.0
        }
    }

    // MARK: - Move to section

    /// Moves a task into a different section at the specified index.
    ///
    /// - Parameters:
    ///   - task: The task to move.
    ///   - section: The target section.
    ///   - index: The target index within the section's tasks.
    ///   - tasks: The current ordered tasks in the target section.
    func moveToSection(task: TMTask, section: TMSection, at index: Int, in tasks: [TMTask]) {
        task.section = section
        reorder(task: task, to: index, in: tasks)
    }

    // MARK: - Move to project

    /// Moves a task to a different project, clearing its section assignment.
    ///
    /// - Parameters:
    ///   - task: The task to move.
    ///   - project: The target project.
    func moveToProject(task: TMTask, project: TMProject) {
        task.project = project
        task.section = nil
    }

    // MARK: - Make subtask

    /// Makes a task a subtask of another task.
    /// Returns `false` if the parent is already a subtask (preventing deep nesting).
    ///
    /// - Parameters:
    ///   - task: The task to become a subtask.
    ///   - parent: The intended parent task.
    /// - Returns: `true` if the operation succeeded, `false` if prevented.
    func makeSubtask(task: TMTask, of parent: TMTask) -> Bool {
        // Prevent nesting: if parent is already a subtask, deny
        if parent.parentTask != nil {
            return false
        }
        task.parentTask = parent
        return true
    }
}
