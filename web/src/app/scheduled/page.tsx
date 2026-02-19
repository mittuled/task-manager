"use client";

import { useTaskStore } from "@/lib/store";

export default function ScheduledPage() {
  const overdueTasks = useTaskStore((s) => s.getOverdueTasks());
  const todayTasks = useTaskStore((s) => s.getTodayTasks());
  const upcomingTasks = useTaskStore((s) => s.getUpcomingTasks());
  const rescheduleTask = useTaskStore((s) => s.rescheduleTask);

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Scheduled</h1>

      {/* Overdue Section */}
      {overdueTasks.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-lg font-semibold text-red-600">Overdue</h2>
          <ul className="space-y-2">
            {overdueTasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between rounded border border-red-200 bg-red-50 px-4 py-2"
              >
                <span>{task.title}</span>
                <span className="text-sm text-red-500">
                  {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString()
                    : "No date"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Today Section */}
      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold text-blue-600">Today</h2>
        {todayTasks.length === 0 ? (
          <p className="text-gray-500">No tasks due today.</p>
        ) : (
          <ul className="space-y-2">
            {todayTasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between rounded border px-4 py-2"
              >
                <span>{task.title}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Upcoming Section */}
      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold text-gray-700">Upcoming</h2>
        {upcomingTasks.length === 0 ? (
          <p className="text-gray-500">No upcoming tasks.</p>
        ) : (
          <ul className="space-y-2">
            {upcomingTasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between rounded border px-4 py-2"
              >
                <span>{task.title}</span>
                <span className="text-sm text-gray-500">
                  {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString()
                    : "No date"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
