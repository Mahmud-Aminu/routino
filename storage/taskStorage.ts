import AsyncStorage from "@react-native-async-storage/async-storage";

// Define the structure of a task entry
export interface TaskEntry {
  id: string;
  title: string;
  description?: string;
  startDate: string; // YYYY-MM-DD format
  endDate: string; // YYYY-MM-DD format
  completed: boolean;
  frequency: "daily" | "weekly" | "monthly";
  priority: "low" | "medium" | "high";
  createdAt: string;
  completedAt?: string;
}

const TASK_STORAGE_KEY = "taskEntries";

/**
 * Save a new task entry to AsyncStorage
 * @param task - The task entry to save
 */
export const saveTaskEntry = async (
  task: Omit<TaskEntry, "id" | "createdAt">
): Promise<void> => {
  try {
    const existingTasks = await getTaskEntries();
    const newTask: TaskEntry = {
      ...task,
      id: Date.now().toString(), // Simple ID generation
      createdAt: new Date().toISOString(),
    };

    const updatedTasks = [...existingTasks, newTask];
    await AsyncStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(updatedTasks));
  } catch (error) {
    console.error("Error saving task entry:", error);
    throw error;
  }
};

/**
 * Get all task entries from AsyncStorage
 * @returns Array of all task entries
 */
export const getTaskEntries = async (): Promise<TaskEntry[]> => {
  try {
    const data = await AsyncStorage.getItem(TASK_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting task entries:", error);
    return [];
  }
};

/**
 * Get tasks that are active for today's date
 * @param date - Date in YYYY-MM-DD format (defaults to today)
 * @returns Array of tasks active for the specified date
 */
export const getActiveTasks = async (date?: string): Promise<TaskEntry[]> => {
  try {
    const targetDate = date || new Date().toISOString().split("T")[0];
    const allTasks = await getTaskEntries();

    return allTasks.filter((task) => {
      // Check if task is within date range
      if (task.startDate <= targetDate && task.endDate >= targetDate) {
        return true;
      }
      return false;
    });
  } catch (error) {
    console.error("Error getting active tasks:", error);
    return [];
  }
};

/**
 * Get today's tasks based on their frequency and active date range
 * @returns Array of tasks that should be displayed/completed today
 */
export const getTodaysTasks = async (): Promise<TaskEntry[]> => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const activeTasks = await getActiveTasks(today);

    return activeTasks.filter((task) => {
      const startDate = new Date(task.startDate);
      const currentDate = new Date(today);
      const daysDiff = Math.floor(
        (currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      switch (task.frequency) {
        case "daily":
          return true; // Daily tasks are always active
        case "weekly":
          return daysDiff % 7 === 0; // Weekly tasks repeat every 7 days
        case "monthly":
          return daysDiff % 30 === 0; // Monthly tasks repeat every 30 days
        default:
          return false;
      }
    });
  } catch (error) {
    console.error("Error getting today's tasks:", error);
    return [];
  }
};

/**
 * Update the completion status of a task entry
 * @param id - ID of the task to update
 * @param completed - New completion status
 */
export const updateTaskCompletion = async (
  id: string,
  completed: boolean
): Promise<void> => {
  try {
    const existingTasks = await getTaskEntries();
    const updatedTasks = existingTasks.map((task) =>
      task.id === id
        ? {
            ...task,
            completed,
            completedAt: completed ? new Date().toISOString() : undefined,
          }
        : task
    );

    await AsyncStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(updatedTasks));
  } catch (error) {
    console.error("Error updating task completion:", error);
    throw error;
  }
};

/**
 * Update an existing task entry
 * @param id - ID of the task to update
 * @param updates - Partial task object with updates
 */
export const updateTaskEntry = async (
  id: string,
  updates: Partial<TaskEntry>
): Promise<void> => {
  try {
    const existingTasks = await getTaskEntries();
    const updatedTasks = existingTasks.map((task) =>
      task.id === id ? { ...task, ...updates } : task
    );

    await AsyncStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(updatedTasks));
  } catch (error) {
    console.error("Error updating task entry:", error);
    throw error;
  }
};

/**
 * Delete a task entry
 * @param id - ID of the task to delete
 */
export const deleteTaskEntry = async (id: string): Promise<void> => {
  try {
    const existingTasks = await getTaskEntries();
    const updatedTasks = existingTasks.filter((task) => task.id !== id);

    await AsyncStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(updatedTasks));
  } catch (error) {
    console.error("Error deleting task entry:", error);
    throw error;
  }
};

/**
 * Calculate task completion percentage for today
 * @returns Completion percentage (0-100)
 */
export const getTaskCompletionPercentage = async (): Promise<number> => {
  try {
    const todaysTasks = await getTodaysTasks();

    if (todaysTasks.length === 0) return 0;

    const completedTasks = todaysTasks.filter((task) => task.completed);
    return Math.round((completedTasks.length / todaysTasks.length) * 100);
  } catch (error) {
    console.error("Error calculating task completion percentage:", error);
    return 0;
  }
};

/**
 * Get tasks filtered by completion status
 * @param completed - Filter by completion status
 * @returns Array of filtered tasks
 */
export const getTasksByCompletion = async (
  completed: boolean
): Promise<TaskEntry[]> => {
  try {
    const allTasks = await getTaskEntries();
    return allTasks.filter((task) => task.completed === completed);
  } catch (error) {
    console.error("Error getting tasks by completion:", error);
    return [];
  }
};

/**
 * Clear all task entries (useful for testing or reset)
 */
export const clearAllTasks = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(TASK_STORAGE_KEY);
  } catch (error) {
    console.error("Error clearing tasks:", error);
    throw error;
  }
};
