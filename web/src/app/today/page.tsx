"use client";

import { useTaskStore } from "@/lib/store";

export default function TodayPage() {
  const todayTasks = useTaskStore((s) => s.getTodayTasks());
  const overdueTasks = useTaskStore((s) => s.getOverdueTasks());
  const completeRecurringTask = useTaskStore((s) => s.completeRecurringTask);
  const toggleComplete = useTaskStore((s) => s.toggleComplete);

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Today</h1>

      {/* Overdue Section */}
      {overdueTasks.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-lg font-semibold text-red-600">
            Overdue ({overdueTasks.length})
          </h2>
          <ul className="space-y-2">
            {overdueTasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center gap-3 rounded border border-red-200 bg-red-50 px-4 py-2"
              >
                <input
                  type="checkbox"
                  checked={task.isCompleted}
                  onChange={() => {
                    if (task.recurrenceRule) {
                      completeRecurringTask(task.id);
                    } else {
                      toggleComplete(task.id);
                    }
                  }}
                  className="h-4 w-4"
                />
                <span>{task.title}</span>
                <span className="ml-auto text-sm text-red-500">
                  {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString()
                    : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Today Tasks */}
      <section>
        <h2 className="mb-3 text-lg font-semibold">
          Due Today ({todayTasks.length})
        </h2>
        {todayTasks.length === 0 ? (
          <p className="text-gray-500">No tasks due today. Enjoy your day!</p>
        ) : (
          <ul className="space-y-2">
            {todayTasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center gap-3 rounded border px-4 py-2"
              >
                <input
                  type="checkbox"
                  checked={task.isCompleted}
                  onChange={() => {
                    if (task.recurrenceRule) {
                      completeRecurringTask(task.id);
                    } else {
                      toggleComplete(task.id);
                    }
                  }}
                  className="h-4 w-4"
                />
                <span>{task.title}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
