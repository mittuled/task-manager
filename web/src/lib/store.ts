// Zustand stores for Task Manager web (T033)

import { create } from "zustand";
import type { Task, Project, Section, Label, TaskLabel, Notification, Attachment, UserSettings, AppTheme, Comment } from "@/types/models";
import {
  calculateNextDueDate,
  shouldRecurrenceContinue,
  deserializeRule,
} from "@/lib/recurrence";

// ---------------------------------------------------------------------------
// Task Store
// ---------------------------------------------------------------------------

interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, changes: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleComplete: (id: string) => void;
  fetchTasks: () => Promise<void>;
  createTask: (task: Task) => Promise<void>;
  updateTaskAsync: (id: string, changes: Partial<Task>) => Promise<void>;
  deleteTaskAsync: (id: string) => Promise<void>;
  syncTasks: () => Promise<void>;
  getOverdueTasks: () => Task[];
  getTodayTasks: () => Task[];
  getUpcomingTasks: () => Task[];
  rescheduleTask: (id: string, newDueDate: string) => void;
  completeRecurringTask: (id: string) => void;
  getSubtasks: (parentId: string) => Task[];
  addSubtask: (parentId: string, title: string) => void;
  removeSubtask: (id: string) => void;
  toggleSubtaskComplete: (id: string) => void;
  getSubtaskProgress: (parentId: string) => { completed: number; total: number };
  canAddSubtask: (taskId: string) => boolean;
  reorderTask: (taskId: string, newIndex: number, sectionTasks: Task[]) => void;
  moveTaskToSection: (taskId: string, sectionId: string) => void;
  moveTaskToProject: (taskId: string, projectId: string) => void;
  makeSubtask: (taskId: string, parentId: string) => boolean;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  loading: false,
  error: null,

  setTasks: (tasks) => set({ tasks }),

  addTask: (task) =>
    set((state) => ({ tasks: [...state.tasks, task] })),

  updateTask: (id, changes) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, ...changes, modifiedAt: new Date().toISOString() } : t,
      ),
    })),

  deleteTask: (id) =>
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

  toggleComplete: (id) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              isCompleted: !t.isCompleted,
              completedAt: !t.isCompleted ? new Date().toISOString() : undefined,
              modifiedAt: new Date().toISOString(),
            }
          : t,
      ),
    })),

  fetchTasks: async () => {
    set({ loading: true, error: null });
    try {
      const res = await fetch("/api/tasks", { method: "GET" });
      if (!res.ok) throw new Error("Failed to fetch tasks");
      const data = await res.json();
      set({ tasks: data.tasks, loading: false });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  createTask: async (task: Task) => {
    // Optimistic add
    set((state) => ({ tasks: [...state.tasks, task] }));
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
      });
      if (!res.ok) {
        // Rollback
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== task.id),
          error: "Failed to create task",
        }));
      }
    } catch {
      // Rollback
      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== task.id),
        error: "Failed to create task",
      }));
    }
  },

  updateTaskAsync: async (id: string, changes: Partial<Task>) => {
    const previous = get().tasks.find((t) => t.id === id);
    // Optimistic update
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, ...changes, modifiedAt: new Date().toISOString() } : t,
      ),
    }));
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      if (!res.ok && previous) {
        // Rollback
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? previous : t)),
        }));
      }
    } catch {
      if (previous) {
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? previous : t)),
        }));
      }
    }
  },

  deleteTaskAsync: async (id: string) => {
    const previous = get().tasks.find((t) => t.id === id);
    // Optimistic delete
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
      });
      if (!res.ok && previous) {
        // Rollback — restore
        set((state) => ({ tasks: [...state.tasks, previous] }));
      }
    } catch {
      if (previous) {
        set((state) => ({ tasks: [...state.tasks, previous] }));
      }
    }
  },

  syncTasks: async () => {
    set({ loading: true, error: null });
    try {
      const res = await fetch("/api/tasks", { method: "GET" });
      if (!res.ok) throw new Error("Failed to sync tasks");
      const data = await res.json();
      const serverTasks: Task[] = data.tasks;
      set((state) => {
        const localMap = new Map(state.tasks.map((t) => [t.id, t]));
        for (const st of serverTasks) {
          localMap.set(st.id, st);
        }
        return { tasks: Array.from(localMap.values()), loading: false };
      });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  getOverdueTasks: () => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return get().tasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < startOfToday && !t.isCompleted,
    );
  },

  getTodayTasks: () => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);
    return get().tasks.filter(
      (t) =>
        t.dueDate &&
        new Date(t.dueDate) >= startOfToday &&
        new Date(t.dueDate) < endOfToday &&
        !t.isCompleted,
    );
  },

  getUpcomingTasks: () => {
    const now = new Date();
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return get()
      .tasks.filter(
        (t) => t.dueDate && new Date(t.dueDate) >= endOfToday && !t.isCompleted,
      )
      .sort(
        (a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime(),
      );
  },

  rescheduleTask: (id, newDueDate) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id
          ? { ...t, dueDate: newDueDate, modifiedAt: new Date().toISOString() }
          : t,
      ),
    }));
  },

  completeRecurringTask: (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;

    // Mark complete
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              isCompleted: true,
              completedAt: new Date().toISOString(),
            }
          : t,
      ),
    }));

    // Check recurrence and create next task if applicable
    if (task.recurrenceRule) {
      const rule = deserializeRule(task.recurrenceRule);
      const currentDue = new Date(task.dueDate!);
      const nextDate = calculateNextDueDate(currentDue, rule);

      if (
        shouldRecurrenceContinue(
          rule,
          task.recurrenceEndType ?? 0,
          task.recurrenceEndValue,
          nextDate,
        )
      ) {
        const newTask: Task = {
          ...task,
          id: crypto.randomUUID(),
          dueDate: nextDate.toISOString(),
          isCompleted: false,
          completedAt: undefined,
          createdAt: new Date().toISOString(),
          modifiedAt: new Date().toISOString(),
        };
        set((state) => ({ tasks: [...state.tasks, newTask] }));
      }
    }
  },

  getSubtasks: (parentId) =>
    get().tasks.filter((t) => t.parentTaskId === parentId),

  addSubtask: (parentId, title) => {
    const parent = get().tasks.find((t) => t.id === parentId);
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      itemType: 0,
      isCompleted: false,
      priority: 4,
      hasTime: false,
      isPinned: false,
      sortOrder: 0,
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString(),
      projectId: parent?.projectId ?? "",
      parentTaskId: parentId,
    };
    set((state) => ({ tasks: [...state.tasks, newTask] }));
  },

  removeSubtask: (id) =>
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

  toggleSubtaskComplete: (id) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              isCompleted: !t.isCompleted,
              completedAt: !t.isCompleted ? new Date().toISOString() : undefined,
              modifiedAt: new Date().toISOString(),
            }
          : t,
      ),
    })),

  getSubtaskProgress: (parentId) => {
    const subs = get().tasks.filter((t) => t.parentTaskId === parentId);
    return {
      completed: subs.filter((t) => t.isCompleted).length,
      total: subs.length,
    };
  },

  canAddSubtask: (taskId) => {
    const task = get().tasks.find((t) => t.id === taskId);
    return task ? !task.parentTaskId : false;
  },

  reorderTask: (taskId, newIndex, sectionTasks) => {
    // Filter out the task being moved from the list
    const others = sectionTasks.filter((t) => t.id !== taskId);
    let newSortOrder: number;

    if (others.length === 0) {
      newSortOrder = 0;
    } else if (newIndex <= 0) {
      // Move to beginning
      newSortOrder = others[0].sortOrder - 1;
    } else if (newIndex >= others.length) {
      // Move to end
      newSortOrder = others[others.length - 1].sortOrder + 1;
    } else {
      // Between two items
      newSortOrder = (others[newIndex - 1].sortOrder + others[newIndex].sortOrder) / 2;
    }

    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId
          ? { ...t, sortOrder: newSortOrder, modifiedAt: new Date().toISOString() }
          : t,
      ),
    }));
  },

  moveTaskToSection: (taskId, sectionId) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId
          ? { ...t, sectionId, modifiedAt: new Date().toISOString() }
          : t,
      ),
    }));
  },

  moveTaskToProject: (taskId, projectId) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId
          ? { ...t, projectId, modifiedAt: new Date().toISOString() }
          : t,
      ),
    }));
  },

  makeSubtask: (taskId, parentId) => {
    const parent = get().tasks.find((t) => t.id === parentId);
    if (!parent || parent.parentTaskId) {
      return false;
    }
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId
          ? { ...t, parentTaskId: parentId, modifiedAt: new Date().toISOString() }
          : t,
      ),
    }));
    return true;
  },
}));

// ---------------------------------------------------------------------------
// Project Store
// ---------------------------------------------------------------------------

interface ProjectState {
  projects: Project[];
  loading: boolean;
  error: string | null;
  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, changes: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  fetchProjects: () => Promise<void>;
  createProjectAsync: (project: Project) => Promise<void>;
  updateProjectAsync: (id: string, changes: Partial<Project>) => Promise<void>;
  deleteProjectAsync: (id: string) => Promise<void>;
  archiveProject: (id: string) => Promise<void>;
  getProjectProgress: (id: string) => Promise<number>;
  getColumnsForProject: (projectId: string) => { section: Section; tasks: Task[] }[];
  moveCardBetweenColumns: (taskId: string, targetSectionId: string, targetIndex: number) => void;
  reorderColumn: (sectionId: string, newIndex: number, allSections: Section[]) => void;
  moveCardWithinColumn: (taskId: string, newIndex: number, columnTasks: Task[]) => void;
  toggleViewMode: (projectId: string) => void;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  loading: false,
  error: null,

  setProjects: (projects) => set({ projects }),

  addProject: (project) =>
    set((state) => ({ projects: [...state.projects, project] })),

  updateProject: (id, changes) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, ...changes, modifiedAt: new Date().toISOString() } : p,
      ),
    })),

  deleteProject: (id) =>
    set((state) => ({ projects: state.projects.filter((p) => p.id !== id) })),

  fetchProjects: async () => {
    set({ loading: true, error: null });
    try {
      const res = await fetch("/api/projects", { method: "GET" });
      if (!res.ok) throw new Error("Failed to fetch projects");
      const data = await res.json();
      set({ projects: data.projects, loading: false });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  createProjectAsync: async (project: Project) => {
    // Optimistic add
    set((state) => ({ projects: [...state.projects, project] }));
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(project),
      });
      if (!res.ok) {
        // Rollback
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== project.id),
          error: "Failed to create project",
        }));
      }
    } catch {
      set((state) => ({
        projects: state.projects.filter((p) => p.id !== project.id),
        error: "Failed to create project",
      }));
    }
  },

  updateProjectAsync: async (id: string, changes: Partial<Project>) => {
    const previous = get().projects.find((p) => p.id === id);
    // Optimistic update
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, ...changes, modifiedAt: new Date().toISOString() } : p,
      ),
    }));
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      if (!res.ok && previous) {
        set((state) => ({
          projects: state.projects.map((p) => (p.id === id ? previous : p)),
        }));
      }
    } catch {
      if (previous) {
        set((state) => ({
          projects: state.projects.map((p) => (p.id === id ? previous : p)),
        }));
      }
    }
  },

  deleteProjectAsync: async (id: string) => {
    const previous = get().projects.find((p) => p.id === id);
    set((state) => ({ projects: state.projects.filter((p) => p.id !== id) }));
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (!res.ok && previous) {
        set((state) => ({ projects: [...state.projects, previous] }));
      }
    } catch {
      if (previous) {
        set((state) => ({ projects: [...state.projects, previous] }));
      }
    }
  },

  archiveProject: async (id: string) => {
    const previous = get().projects.find((p) => p.id === id);
    // Optimistic archive
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, isArchived: true, modifiedAt: new Date().toISOString() } : p,
      ),
    }));
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: true }),
      });
      if (!res.ok && previous) {
        set((state) => ({
          projects: state.projects.map((p) => (p.id === id ? previous : p)),
        }));
      }
    } catch {
      if (previous) {
        set((state) => ({
          projects: state.projects.map((p) => (p.id === id ? previous : p)),
        }));
      }
    }
  },

  getProjectProgress: async (id: string) => {
    try {
      const res = await fetch(`/api/projects/${id}/tasks`, { method: "GET" });
      if (!res.ok) return 0;
      const data = await res.json();
      const tasks = data.tasks || [];
      if (tasks.length === 0) return 0;
      const completed = tasks.filter((t: { isCompleted: boolean }) => t.isCompleted).length;
      return completed / tasks.length;
    } catch {
      return 0;
    }
  },

  getColumnsForProject: (projectId: string) => {
    const sections = useSectionStore
      .getState()
      .sections.filter((s) => s.projectId === projectId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const tasks = useTaskStore
      .getState()
      .tasks.filter((t) => t.projectId === projectId);
    return sections.map((section) => ({
      section,
      tasks: tasks
        .filter((t) => t.sectionId === section.id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    }));
  },

  moveCardBetweenColumns: (taskId: string, targetSectionId: string, targetIndex: number) => {
    useTaskStore.getState().updateTask(taskId, {
      sectionId: targetSectionId,
      sortOrder: targetIndex,
    });
  },

  reorderColumn: (sectionId: string, newIndex: number, allSections: Section[]) => {
    const others = allSections.filter((s) => s.id !== sectionId);
    let newSortOrder: number;

    if (others.length === 0) {
      newSortOrder = 0;
    } else if (newIndex <= 0) {
      newSortOrder = others[0].sortOrder - 1;
    } else if (newIndex >= others.length) {
      newSortOrder = others[others.length - 1].sortOrder + 1;
    } else {
      newSortOrder = (others[newIndex - 1].sortOrder + others[newIndex].sortOrder) / 2;
    }

    useSectionStore.getState().updateSection(sectionId, { sortOrder: newSortOrder });
  },

  moveCardWithinColumn: (taskId: string, newIndex: number, columnTasks: Task[]) => {
    const others = columnTasks.filter((t) => t.id !== taskId);
    let newSortOrder: number;

    if (others.length === 0) {
      newSortOrder = 0;
    } else if (newIndex <= 0) {
      newSortOrder = others[0].sortOrder - 1;
    } else if (newIndex >= others.length) {
      newSortOrder = others[others.length - 1].sortOrder + 1;
    } else {
      newSortOrder = (others[newIndex - 1].sortOrder + others[newIndex].sortOrder) / 2;
    }

    useTaskStore.getState().updateTask(taskId, { sortOrder: newSortOrder });
  },

  toggleViewMode: (projectId: string) => {
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId
          ? { ...p, viewMode: p.viewMode === 0 ? 1 : 0 }
          : p,
      ),
    }));
  },
}));

// ---------------------------------------------------------------------------
// Section Store
// ---------------------------------------------------------------------------

interface SectionState {
  sections: Section[];
  setSections: (sections: Section[]) => void;
  addSection: (section: Section) => void;
  updateSection: (id: string, changes: Partial<Section>) => void;
  deleteSection: (id: string) => void;
  addSectionAsync: (section: Section) => Promise<void>;
  deleteSectionAsync: (id: string) => Promise<void>;
}

export const useSectionStore = create<SectionState>((set, get) => ({
  sections: [],

  setSections: (sections) => set({ sections }),

  addSection: (section) =>
    set((state) => ({ sections: [...state.sections, section] })),

  updateSection: (id, changes) =>
    set((state) => ({
      sections: state.sections.map((s) =>
        s.id === id ? { ...s, ...changes } : s,
      ),
    })),

  deleteSection: (id) =>
    set((state) => ({ sections: state.sections.filter((s) => s.id !== id) })),

  addSectionAsync: async (section: Section) => {
    // Optimistic add
    set((state) => ({ sections: [...state.sections, section] }));
    try {
      const res = await fetch(`/api/projects/${section.projectId}/sections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(section),
      });
      if (!res.ok) {
        set((state) => ({
          sections: state.sections.filter((s) => s.id !== section.id),
        }));
      }
    } catch {
      set((state) => ({
        sections: state.sections.filter((s) => s.id !== section.id),
      }));
    }
  },

  deleteSectionAsync: async (id: string) => {
    const previous = get().sections.find((s) => s.id === id);
    set((state) => ({ sections: state.sections.filter((s) => s.id !== id) }));
    try {
      const res = await fetch(`/api/sections/${id}`, { method: "DELETE" });
      if (!res.ok && previous) {
        set((state) => ({ sections: [...state.sections, previous] }));
      }
    } catch {
      if (previous) {
        set((state) => ({ sections: [...state.sections, previous] }));
      }
    }
  },
}));

// ---------------------------------------------------------------------------
// Label Store
// ---------------------------------------------------------------------------

interface LabelState {
  labels: Label[];
  taskLabels: TaskLabel[];
  setLabels: (labels: Label[]) => void;
  addLabel: (label: Label) => void;
  updateLabel: (id: string, changes: Partial<Label>) => void;
  deleteLabel: (id: string) => void;
  fetchLabels: () => Promise<void>;
  createLabelAsync: (label: Label) => Promise<void>;
  deleteLabelAsync: (id: string) => Promise<void>;
  assignLabelToTask: (taskId: string, labelId: string) => void;
  removeLabelFromTask: (taskId: string, labelId: string) => void;
  getTaskCountForLabel: (labelId: string) => number;
  togglePublic: (id: string) => void;
}

export const useLabelStore = create<LabelState>((set, get) => ({
  labels: [],
  taskLabels: [],

  setLabels: (labels) => set({ labels }),

  addLabel: (label) =>
    set((state) => ({ labels: [...state.labels, label] })),

  updateLabel: (id, changes) =>
    set((state) => ({
      labels: state.labels.map((l) =>
        l.id === id ? { ...l, ...changes } : l,
      ),
    })),

  deleteLabel: (id) =>
    set((state) => ({ labels: state.labels.filter((l) => l.id !== id) })),

  fetchLabels: async () => {
    const res = await fetch("/api/labels", { method: "GET" });
    if (!res.ok) return;
    const data = await res.json();
    set({ labels: data.labels });
  },

  createLabelAsync: async (label: Label) => {
    // Optimistic add
    set((state) => ({ labels: [...state.labels, label] }));
    try {
      const res = await fetch("/api/labels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(label),
      });
      if (!res.ok) {
        // Rollback
        set((state) => ({ labels: state.labels.filter((l) => l.id !== label.id) }));
      }
    } catch {
      // Rollback
      set((state) => ({ labels: state.labels.filter((l) => l.id !== label.id) }));
    }
  },

  deleteLabelAsync: async (id: string) => {
    const previous = get().labels.find((l) => l.id === id);
    // Optimistic delete
    set((state) => ({ labels: state.labels.filter((l) => l.id !== id) }));
    try {
      const res = await fetch(`/api/labels/${id}`, { method: "DELETE" });
      if (!res.ok && previous) {
        // Rollback
        set((state) => ({ labels: [...state.labels, previous] }));
      }
    } catch {
      if (previous) {
        set((state) => ({ labels: [...state.labels, previous] }));
      }
    }
  },

  assignLabelToTask: (taskId: string, labelId: string) => {
    const tl: TaskLabel = { id: crypto.randomUUID(), taskId, labelId };
    set((state) => ({ taskLabels: [...state.taskLabels, tl] }));
  },

  removeLabelFromTask: (taskId: string, labelId: string) => {
    set((state) => ({
      taskLabels: state.taskLabels.filter(
        (tl) => !(tl.taskId === taskId && tl.labelId === labelId),
      ),
    }));
  },

  getTaskCountForLabel: (labelId: string) => {
    return get().taskLabels.filter((tl) => tl.labelId === labelId).length;
  },

  togglePublic: (id: string) => {
    set((state) => ({
      labels: state.labels.map((l) =>
        l.id === id ? { ...l, isPublic: !l.isPublic } : l,
      ),
    }));
  },
}));

// ---------------------------------------------------------------------------
// Notification Store
// ---------------------------------------------------------------------------

interface NotificationState {
  notifications: Notification[];
  addNotification: (notification: Notification) => void;
  markRead: (id: string) => void;
  getUnreadCount: () => number;
  fetchNotifications: () => Promise<void>;
  markReadAsync: (id: string) => Promise<void>;
  getUnreadNotifications: () => Notification[];
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],

  addNotification: (notification) =>
    set((state) => ({ notifications: [...state.notifications, notification] })),

  markRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n,
      ),
    })),

  getUnreadCount: () => get().notifications.filter((n) => !n.isRead).length,

  fetchNotifications: async () => {
    try {
      const res = await fetch("/api/notifications", { method: "GET" });
      if (!res.ok) return;
      const data = await res.json();
      set({ notifications: data.notifications });
    } catch {
      // Silently fail
    }
  },

  markReadAsync: async (id) => {
    // Optimistic update
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n,
      ),
    }));
    try {
      await fetch(`/api/notifications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: true }),
      });
    } catch {
      // Silently fail — optimistic update stays
    }
  },

  getUnreadNotifications: () => get().notifications.filter((n) => !n.isRead),

  clearAll: () => set({ notifications: [] }),
}));

// ---------------------------------------------------------------------------
// UI Store
// ---------------------------------------------------------------------------

interface UIState {
  sidebarOpen: boolean;
  selectedProjectId: string | null;
  selectedTaskId: string | null;
  quickAddOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setSelectedProjectId: (id: string | null) => void;
  setSelectedTaskId: (id: string | null) => void;
  setQuickAddOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  selectedProjectId: null,
  selectedTaskId: null,
  quickAddOpen: false,

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSelectedProjectId: (id) => set({ selectedProjectId: id }),
  setSelectedTaskId: (id) => set({ selectedTaskId: id }),
  setQuickAddOpen: (open) => set({ quickAddOpen: open }),
}));

// ---------------------------------------------------------------------------
// Attachment Store (T207)
// ---------------------------------------------------------------------------

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB

interface AttachmentState {
  attachments: Attachment[];
  addAttachment: (attachment: Attachment) => void;
  removeAttachment: (id: string) => void;
  getAttachmentsForTask: (taskId: string) => Attachment[];
  validateFileSize: (size: number) => boolean;
  fetchAttachments: (taskId: string) => Promise<void>;
  deleteAttachmentAsync: (id: string) => Promise<void>;
}

export const useAttachmentStore = create<AttachmentState>((set, get) => ({
  attachments: [],

  addAttachment: (attachment) =>
    set((state) => ({ attachments: [...state.attachments, attachment] })),

  removeAttachment: (id) =>
    set((state) => ({ attachments: state.attachments.filter((a) => a.id !== id) })),

  getAttachmentsForTask: (taskId) =>
    get().attachments.filter((a) => a.taskId === taskId),

  validateFileSize: (size) => size <= MAX_FILE_SIZE,

  fetchAttachments: async (taskId: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/attachments`, { method: "GET" });
      if (!res.ok) return;
      const data = await res.json();
      set({ attachments: data.attachments });
    } catch {
      // Silently fail
    }
  },

  deleteAttachmentAsync: async (id: string) => {
    const previous = get().attachments.find((a) => a.id === id);
    // Optimistic delete
    set((state) => ({ attachments: state.attachments.filter((a) => a.id !== id) }));
    try {
      const res = await fetch(`/api/attachments/${id}`, { method: "DELETE" });
      if (!res.ok && previous) {
        // Rollback
        set((state) => ({ attachments: [...state.attachments, previous] }));
      }
    } catch {
      if (previous) {
        set((state) => ({ attachments: [...state.attachments, previous] }));
      }
    }
  },
}));

// ---------------------------------------------------------------------------
// Settings Store (T211)
// ---------------------------------------------------------------------------

const defaultSettings: UserSettings = {
  id: "",
  theme: 3,
  fontScale: 1.0,
  isSlimMode: false,
  homeView: "inbox",
  clockFormat: 0,
  startOfWeek: 0,
  defaultPriority: 4,
  completionDelay: true,
  completionSound: true,
  underlineCompleted: true,
  showDescriptionPreview: false,
  smartDateParsing: true,
  markdownEnabled: true,
  spellCheckEnabled: true,
  sidebarViews: "[]",
  quickAddRememberProject: false,
  quickAddKeepAdding: false,
  quickAddKeepProperties: false,
  newTaskPosition: 1,
};

interface SettingsState {
  settings: UserSettings;
  setTheme: (theme: AppTheme) => void;
  setFontScale: (scale: number) => void;
  toggleSlimMode: () => void;
  fetchSettings: () => Promise<void>;
  saveSettingsAsync: () => Promise<void>;
  resetToDefaults: () => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: { ...defaultSettings },

  setTheme: (theme) =>
    set((state) => ({ settings: { ...state.settings, theme } })),

  setFontScale: (scale) =>
    set((state) => ({ settings: { ...state.settings, fontScale: scale } })),

  toggleSlimMode: () =>
    set((state) => ({
      settings: { ...state.settings, isSlimMode: !state.settings.isSlimMode },
    })),

  fetchSettings: async () => {
    try {
      const res = await fetch("/api/settings", { method: "GET" });
      if (!res.ok) return;
      const data = await res.json();
      set({ settings: data.settings });
    } catch {
      // Silently fail
    }
  },

  saveSettingsAsync: async () => {
    try {
      await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(get().settings),
      });
    } catch {
      // Silently fail
    }
  },

  resetToDefaults: () =>
    set((state) => ({
      settings: { ...defaultSettings, id: state.settings.id },
    })),
}));

// ---------------------------------------------------------------------------
// Multi-Select Store (T225)
// ---------------------------------------------------------------------------

interface MultiSelectState {
  selectedIds: string[];
  toggleSelection: (id: string) => void;
  clearSelection: () => void;
  getSelectedCount: () => number;
  isSelected: (id: string) => boolean;
  getSelectedIds: () => string[];
  selectRange: (ids: string[]) => void;
}

export const useMultiSelectStore = create<MultiSelectState>((set, get) => ({
  selectedIds: [],

  toggleSelection: (id) =>
    set((state) => {
      if (state.selectedIds.includes(id)) {
        return { selectedIds: state.selectedIds.filter((i) => i !== id) };
      }
      return { selectedIds: [...state.selectedIds, id] };
    }),

  clearSelection: () => set({ selectedIds: [] }),

  getSelectedCount: () => get().selectedIds.length,

  isSelected: (id) => get().selectedIds.includes(id),

  getSelectedIds: () => [...get().selectedIds],

  selectRange: (ids) =>
    set((state) => {
      const combined = new Set([...state.selectedIds, ...ids]);
      return { selectedIds: Array.from(combined) };
    }),
}));

// ---------------------------------------------------------------------------
// Comment Store (T236)
// ---------------------------------------------------------------------------

interface CommentState {
  comments: Comment[];
  addComment: (comment: Comment) => void;
  removeComment: (id: string) => void;
  getCommentsForTask: (taskId: string) => Comment[];
  fetchComments: (taskId: string) => Promise<void>;
  addCommentAsync: (comment: Comment) => Promise<void>;
  deleteCommentAsync: (id: string) => Promise<void>;
}

export const useCommentStore = create<CommentState>((set, get) => ({
  comments: [],

  addComment: (comment) =>
    set((state) => ({ comments: [...state.comments, comment] })),

  removeComment: (id) =>
    set((state) => ({ comments: state.comments.filter((c) => c.id !== id) })),

  getCommentsForTask: (taskId) =>
    get().comments.filter((c) => c.taskId === taskId),

  fetchComments: async (taskId: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/comments`, { method: "GET" });
      if (!res.ok) return;
      const data = await res.json();
      set({ comments: data.comments });
    } catch {
      // Silently fail
    }
  },

  addCommentAsync: async (comment: Comment) => {
    // Optimistic add
    set((state) => ({ comments: [...state.comments, comment] }));
    try {
      const res = await fetch(`/api/tasks/${comment.taskId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(comment),
      });
      if (!res.ok) {
        // Rollback
        set((state) => ({
          comments: state.comments.filter((c) => c.id !== comment.id),
        }));
      }
    } catch {
      // Rollback
      set((state) => ({
        comments: state.comments.filter((c) => c.id !== comment.id),
      }));
    }
  },

  deleteCommentAsync: async (id: string) => {
    const previous = get().comments.find((c) => c.id === id);
    // Optimistic delete
    set((state) => ({ comments: state.comments.filter((c) => c.id !== id) }));
    try {
      const res = await fetch(`/api/comments/${id}`, { method: "DELETE" });
      if (!res.ok && previous) {
        // Rollback
        set((state) => ({ comments: [...state.comments, previous] }));
      }
    } catch {
      if (previous) {
        set((state) => ({ comments: [...state.comments, previous] }));
      }
    }
  },
}));
