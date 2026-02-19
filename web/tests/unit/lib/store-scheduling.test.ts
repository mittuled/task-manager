import { describe, it, expect, vi, beforeEach } from "vitest";
import { act } from "@testing-library/react";
import type { Task } from "@/types/models";

// T126: Store scheduling tests — RED phase
// Tests reference getOverdueTasks, getTodayTasks, getUpcomingTasks,
// rescheduleTask, and completeRecurringTask on useTaskStore which
// do NOT exist yet. All tests will fail.

// Mock global fetch for async operations
const mockFetch = vi.fn();
global.fetch = mockFetch;

// ---------------------------------------------------------------------------
// Helper: create a minimal valid Task object
// ---------------------------------------------------------------------------
function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: overrides.id ?? "task-1",
    title: overrides.title ?? "Test Task",
    itemType: 0,
    isCompleted: false,
    priority: 3,
    hasTime: false,
    isPinned: false,
    sortOrder: 0,
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
    projectId: "proj-1",
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Date helpers
// ---------------------------------------------------------------------------
function toISODateString(date: Date): string {
  return date.toISOString();
}

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(0, 0, 0, 0);
  return toISODateString(d);
}

function todayDateString(): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0); // midday today
  return toISODateString(d);
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Task Store — Scheduling Methods", () => {
  beforeEach(() => {
    vi.resetModules();
    mockFetch.mockReset();
  });

  // -----------------------------------------------------------------------
  // getOverdueTasks
  // -----------------------------------------------------------------------

  describe("getOverdueTasks", () => {
    it("returns tasks past due and not completed", async () => {
      const { useTaskStore } = await import("@/lib/store");

      const overdueTask = makeTask({
        id: "overdue-1",
        title: "Overdue Task",
        dueDate: daysFromNow(-3), // 3 days ago
        isCompleted: false,
      });
      const futureTask = makeTask({
        id: "future-1",
        title: "Future Task",
        dueDate: daysFromNow(5),
        isCompleted: false,
      });

      act(() => {
        useTaskStore.setState({ tasks: [overdueTask, futureTask], loading: false, error: null });
      });

      // getOverdueTasks does NOT exist yet — this will fail
      const overdue = useTaskStore.getState().getOverdueTasks();

      expect(overdue).toHaveLength(1);
      expect(overdue[0].id).toBe("overdue-1");
    });

    it("excludes completed tasks from overdue list", async () => {
      const { useTaskStore } = await import("@/lib/store");

      const completedOverdue = makeTask({
        id: "done-overdue",
        title: "Completed Overdue",
        dueDate: daysFromNow(-2),
        isCompleted: true,
        completedAt: new Date().toISOString(),
      });
      const incompleteOverdue = makeTask({
        id: "not-done-overdue",
        title: "Still Overdue",
        dueDate: daysFromNow(-1),
        isCompleted: false,
      });

      act(() => {
        useTaskStore.setState({
          tasks: [completedOverdue, incompleteOverdue],
          loading: false,
          error: null,
        });
      });

      // getOverdueTasks does NOT exist yet — this will fail
      const overdue = useTaskStore.getState().getOverdueTasks();

      expect(overdue).toHaveLength(1);
      expect(overdue[0].id).toBe("not-done-overdue");
    });
  });

  // -----------------------------------------------------------------------
  // getTodayTasks
  // -----------------------------------------------------------------------

  describe("getTodayTasks", () => {
    it("returns tasks due today", async () => {
      const { useTaskStore } = await import("@/lib/store");

      const todayTask = makeTask({
        id: "today-1",
        title: "Today Task",
        dueDate: todayDateString(),
        isCompleted: false,
      });
      const tomorrowTask = makeTask({
        id: "tomorrow-1",
        title: "Tomorrow Task",
        dueDate: daysFromNow(1),
        isCompleted: false,
      });
      const yesterdayTask = makeTask({
        id: "yesterday-1",
        title: "Yesterday Task",
        dueDate: daysFromNow(-1),
        isCompleted: false,
      });

      act(() => {
        useTaskStore.setState({
          tasks: [todayTask, tomorrowTask, yesterdayTask],
          loading: false,
          error: null,
        });
      });

      // getTodayTasks does NOT exist yet — this will fail
      const today = useTaskStore.getState().getTodayTasks();

      expect(today).toHaveLength(1);
      expect(today[0].id).toBe("today-1");
    });
  });

  // -----------------------------------------------------------------------
  // getUpcomingTasks
  // -----------------------------------------------------------------------

  describe("getUpcomingTasks", () => {
    it("returns tasks sorted by dueDate ascending", async () => {
      const { useTaskStore } = await import("@/lib/store");

      const taskA = makeTask({
        id: "upcoming-a",
        title: "Task A",
        dueDate: daysFromNow(5),
        isCompleted: false,
      });
      const taskB = makeTask({
        id: "upcoming-b",
        title: "Task B",
        dueDate: daysFromNow(2),
        isCompleted: false,
      });
      const taskC = makeTask({
        id: "upcoming-c",
        title: "Task C",
        dueDate: daysFromNow(10),
        isCompleted: false,
      });

      act(() => {
        useTaskStore.setState({
          tasks: [taskA, taskB, taskC],
          loading: false,
          error: null,
        });
      });

      // getUpcomingTasks does NOT exist yet — this will fail
      const upcoming = useTaskStore.getState().getUpcomingTasks();

      expect(upcoming).toHaveLength(3);
      // Should be sorted ascending by dueDate
      expect(upcoming[0].id).toBe("upcoming-b"); // soonest
      expect(upcoming[1].id).toBe("upcoming-a");
      expect(upcoming[2].id).toBe("upcoming-c"); // farthest
    });

    it("excludes overdue and today tasks", async () => {
      const { useTaskStore } = await import("@/lib/store");

      const overdueTask = makeTask({
        id: "past-1",
        title: "Past Task",
        dueDate: daysFromNow(-2),
        isCompleted: false,
      });
      const todayTask = makeTask({
        id: "today-1",
        title: "Today Task",
        dueDate: todayDateString(),
        isCompleted: false,
      });
      const futureTask = makeTask({
        id: "future-1",
        title: "Future Task",
        dueDate: daysFromNow(3),
        isCompleted: false,
      });

      act(() => {
        useTaskStore.setState({
          tasks: [overdueTask, todayTask, futureTask],
          loading: false,
          error: null,
        });
      });

      // getUpcomingTasks does NOT exist yet — this will fail
      const upcoming = useTaskStore.getState().getUpcomingTasks();

      expect(upcoming).toHaveLength(1);
      expect(upcoming[0].id).toBe("future-1");
    });
  });

  // -----------------------------------------------------------------------
  // rescheduleTask
  // -----------------------------------------------------------------------

  describe("rescheduleTask", () => {
    it("updates the dueDate of the specified task", async () => {
      const { useTaskStore } = await import("@/lib/store");

      const task = makeTask({
        id: "reschedule-1",
        title: "Reschedule Me",
        dueDate: daysFromNow(1),
        isCompleted: false,
      });

      act(() => {
        useTaskStore.setState({ tasks: [task], loading: false, error: null });
      });

      const newDueDate = daysFromNow(7);

      // rescheduleTask does NOT exist yet — this will fail
      act(() => {
        useTaskStore.getState().rescheduleTask("reschedule-1", newDueDate);
      });

      const updated = useTaskStore.getState().tasks.find((t) => t.id === "reschedule-1");
      expect(updated).toBeDefined();
      expect(updated!.dueDate).toBe(newDueDate);
    });
  });

  // -----------------------------------------------------------------------
  // completeRecurringTask
  // -----------------------------------------------------------------------

  describe("completeRecurringTask", () => {
    it("marks task complete and adds new task with next due date", async () => {
      const { useTaskStore } = await import("@/lib/store");

      const recurrenceRule = JSON.stringify({
        frequency: "daily",
        interval: 1,
      });

      const recurringTask = makeTask({
        id: "recurring-1",
        title: "Daily Standup",
        dueDate: todayDateString(),
        isCompleted: false,
        recurrenceRule,
        recurrenceEndType: 0, // never
      });

      act(() => {
        useTaskStore.setState({ tasks: [recurringTask], loading: false, error: null });
      });

      // completeRecurringTask does NOT exist yet — this will fail
      act(() => {
        useTaskStore.getState().completeRecurringTask("recurring-1");
      });

      const tasks = useTaskStore.getState().tasks;

      // Original task should be marked complete
      const original = tasks.find((t) => t.id === "recurring-1");
      expect(original).toBeDefined();
      expect(original!.isCompleted).toBe(true);
      expect(original!.completedAt).toBeDefined();

      // A new task should have been created with the next due date
      const newTask = tasks.find((t) => t.id !== "recurring-1");
      expect(newTask).toBeDefined();
      expect(newTask!.title).toBe("Daily Standup");
      expect(newTask!.isCompleted).toBe(false);
      expect(newTask!.dueDate).toBeDefined();
      // New task's due date should be after the original
      expect(new Date(newTask!.dueDate!).getTime()).toBeGreaterThan(
        new Date(recurringTask.dueDate!).getTime()
      );
    });
  });
});
