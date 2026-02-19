"use client";

// Inbox page (T089)
// Displays inbox tasks, create task button, empty state

import { useEffect, useState, useCallback } from "react";
import { useTaskStore } from "@/lib/store";
import { TaskList } from "@/components/tasks/TaskList";
import type { Task } from "@/types/models";

export default function InboxPage() {
  const { tasks, fetchTasks, createTask } = useTaskStore();
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Filter to inbox tasks (projectId could be "inbox" or project.isInbox)
  const inboxTasks = tasks.filter(
    (t) => t.projectId === "inbox" || t.projectId === "",
  );

  const handleCreate = useCallback(async () => {
    if (!newTitle.trim()) return;
    const task: Task = {
      id: `task-${Date.now()}`,
      title: newTitle.trim(),
      itemType: 0,
      isCompleted: false,
      priority: 3,
      hasTime: false,
      isPinned: false,
      sortOrder: 0,
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString(),
      projectId: "inbox",
    };
    await createTask(task);
    setNewTitle("");
    setShowCreate(false);
  }, [newTitle, createTask]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Inbox
        </h1>
        <button
          type="button"
          onClick={() => setShowCreate(!showCreate)}
          className="px-4 py-2 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
          data-testid="inbox-create-btn"
        >
          + Add Task
        </button>
      </div>

      {showCreate && (
        <div className="mb-4 flex gap-2" data-testid="inbox-create-form">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            placeholder="What needs to be done?"
            className="flex-1 border rounded px-3 py-2 text-sm dark:bg-gray-800 dark:border-gray-700"
            data-testid="inbox-create-input"
            autoFocus
          />
          <button
            type="button"
            onClick={handleCreate}
            className="px-4 py-2 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
            data-testid="inbox-create-submit"
          >
            Add
          </button>
        </div>
      )}

      {inboxTasks.length === 0 && !showCreate ? (
        <div
          className="flex flex-col items-center justify-center py-16 text-gray-400"
          data-testid="inbox-empty"
        >
          <p className="text-lg font-medium">Your inbox is empty</p>
          <p className="text-sm mt-1">
            Tasks without a project will appear here
          </p>
        </div>
      ) : (
        <TaskList projectId="inbox" />
      )}
    </div>
  );
}
