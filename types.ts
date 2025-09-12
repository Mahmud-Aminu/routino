// Type definitions for routines and tasks

export interface Routine {
  name: string;
  type: "morning" | "night";
  completed: boolean;
  content: string;
  date: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string; // ISO string
  recurrence: "daily" | "weekly" | "monthly";
  completed: boolean;
}

export interface UserProfile {
  name: string;
  morningReminder: string; // e.g. '07:00'
  nightReminder: string; // e.g. '21:00'
}
