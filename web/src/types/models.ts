// TypeScript type definitions mirroring Core Data entities from data-model.md

// MARK: - Enums

export type Priority = 1 | 2 | 3 | 4;
export type ItemType = 0 | 1; // 0 = task, 1 = note
export type ViewMode = 0 | 1; // 0 = list, 1 = board
export type ReminderType = 0 | 1; // 0 = absolute, 1 = relative
export type AttachmentType = 0 | 1; // 0 = file, 1 = link
export type MemberRole = 0 | 1 | 2; // 0 = owner, 1 = editor, 2 = viewer
export type InvitationStatus = 0 | 1 | 2; // 0 = pending, 1 = accepted, 2 = declined
export type AppTheme = 0 | 1 | 2 | 3; // 0 = light, 1 = dark, 2 = darkBlue, 3 = system
export type RecurrenceFrequency = "daily" | "weekly" | "monthly" | "yearly";
export type RecurrenceEndType = 0 | 1 | 2; // 0 = never, 1 = onDate, 2 = afterCount
export type NotificationType = "invitation" | "assignment" | "completion" | "comment" | "reminder";
export type ActivityActionType = "created" | "completed" | "assigned" | "commented" | "moved" | "deleted";

// MARK: - Recurrence Rule

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  interval: number;
  daysOfWeek?: number[];
  dayOfMonth?: number;
}

// MARK: - Core Entities

export interface Task {
  id: string;
  title: string;
  taskDescription?: string;
  itemType: ItemType;
  isCompleted: boolean;
  completedAt?: string;
  priority: Priority;
  dueDate?: string;
  hasTime: boolean;
  deadline?: string;
  recurrenceRule?: string; // JSON-encoded RecurrenceRule
  recurrenceEndType?: RecurrenceEndType;
  recurrenceEndValue?: string;
  isPinned: boolean;
  sortOrder: number;
  createdAt: string;
  modifiedAt: string;
  creatorID?: string;
  projectId: string;
  sectionId?: string;
  parentTaskId?: string;
}

export interface Project {
  id: string;
  name: string;
  colorHex: string;
  icon: string;
  iconType: 0 | 1; // 0 = progress, 1 = emoji
  viewMode: ViewMode;
  isArchived: boolean;
  isInbox: boolean;
  isShared: boolean;
  sortOrder: number;
  createdAt: string;
  modifiedAt: string;
  parentProjectId?: string;
}

export interface Section {
  id: string;
  name: string;
  sortOrder: number;
  createdAt: string;
  projectId: string;
}

export interface Label {
  id: string;
  name: string;
  colorHex: string;
  isPublic: boolean;
  sortOrder: number;
  ownerID: string;
  createdAt: string;
}

export interface TaskLabel {
  id: string;
  taskId: string;
  labelId: string;
}

export interface Reminder {
  id: string;
  reminderType: ReminderType;
  absoluteTime?: string;
  relativeOffset?: number; // seconds before due date
  isFired: boolean;
  taskId: string;
}

export interface Attachment {
  id: string;
  name: string;
  attachmentType: AttachmentType;
  url?: string;
  fileData?: ArrayBuffer;
  createdAt: string;
  taskId: string;
}

export interface Comment {
  id: string;
  content: string;
  authorID: string;
  authorName: string;
  createdAt: string;
  taskId: string;
}

export interface TaskHistory {
  id: string;
  fieldChanged: string;
  oldValue?: string;
  newValue?: string;
  changedByID: string;
  changedByName: string;
  createdAt: string;
  taskId: string;
}

export interface ProjectMembership {
  id: string;
  userID: string;
  userEmail: string;
  displayName?: string;
  role: MemberRole;
  invitationStatus: InvitationStatus;
  joinedAt?: string;
  projectId: string;
}

export interface Activity {
  id: string;
  actionType: ActivityActionType;
  actorID: string;
  actorName: string;
  targetType: "task" | "section" | "project";
  targetID: string;
  targetTitle?: string;
  details?: string;
  createdAt: string;
  projectId: string;
}

export interface UserSettings {
  id: string;
  theme: AppTheme;
  fontScale: number;
  isSlimMode: boolean;
  homeView: string;
  clockFormat: 0 | 1; // 0 = 12h, 1 = 24h
  startOfWeek: number; // 0 = Sunday .. 6 = Saturday
  defaultPriority: Priority;
  completionDelay: boolean;
  completionSound: boolean;
  underlineCompleted: boolean;
  showDescriptionPreview: boolean;
  smartDateParsing: boolean;
  markdownEnabled: boolean;
  spellCheckEnabled: boolean;
  sidebarViews: string; // JSON array of view IDs
  quickAddRememberProject: boolean;
  quickAddKeepAdding: boolean;
  quickAddKeepProperties: boolean;
  newTaskPosition: 0 | 1; // 0 = top, 1 = bottom
}

export interface Notification {
  id: string;
  notificationType: NotificationType;
  isRead: boolean;
  actorID?: string;
  actorName?: string;
  targetType: "task" | "project" | "comment";
  targetID: string;
  message: string;
  createdAt: string;
}
