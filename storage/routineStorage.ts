import AsyncStorage from "@react-native-async-storage/async-storage";

// Define the structure of a routine entry
export interface RoutineEntry {
  id: string;
  type: "morning" | "night";
  date: string; // YYYY-MM-DD format
  content: string;
  completed: boolean;
  createdAt: string;
}

const ROUTINE_STORAGE_KEY = "routineEntries";

/**
 * Save a new routine entry to AsyncStorage
 * @param routine - The routine entry to save
 */
export const saveRoutineEntry = async (
  routine: Omit<RoutineEntry, "id" | "createdAt">
): Promise<void> => {
  try {
    const existingRoutines = await getRoutineEntries();
    const newRoutine: RoutineEntry = {
      ...routine,
      id: Date.now().toString(), // Simple ID generation
      createdAt: new Date().toISOString(),
    };

    const updatedRoutines = [...existingRoutines, newRoutine];
    await AsyncStorage.setItem(
      ROUTINE_STORAGE_KEY,
      JSON.stringify(updatedRoutines)
    );
  } catch (error) {
    console.error("Error saving routine entry:", error);
    throw error;
  }
};

/**
 * Get all routine entries from AsyncStorage
 * @returns Array of all routine entries
 */
export const getRoutineEntries = async (): Promise<RoutineEntry[]> => {
  try {
    const data = await AsyncStorage.getItem(ROUTINE_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting routine entries:", error);
    return [];
  }
};

/**
 * Get routine entries for a specific date
 * @param date - Date in YYYY-MM-DD format
 * @returns Array of routine entries for the specified date
 */
export const getRoutineEntriesByDate = async (
  date: string
): Promise<RoutineEntry[]> => {
  try {
    const allRoutines = await getRoutineEntries();
    return allRoutines.filter((routine) => routine.date === date);
  } catch (error) {
    console.error("Error getting routine entries by date:", error);
    return [];
  }
};

/**
 * Update the completion status of a routine entry
 * @param id - ID of the routine to update
 * @param completed - New completion status
 */
export const updateRoutineCompletion = async (
  id: string,
  completed: boolean
): Promise<void> => {
  try {
    const existingRoutines = await getRoutineEntries();
    const updatedRoutines = existingRoutines.map((routine) =>
      routine.id === id ? { ...routine, completed } : routine
    );

    await AsyncStorage.setItem(
      ROUTINE_STORAGE_KEY,
      JSON.stringify(updatedRoutines)
    );
  } catch (error) {
    console.error("Error updating routine completion:", error);
    throw error;
  }
};

/**
 * Delete a routine entry
 * @param id - ID of the routine to delete
 */
export const deleteRoutineEntry = async (id: string): Promise<void> => {
  try {
    const existingRoutines = await getRoutineEntries();
    const updatedRoutines = existingRoutines.filter(
      (routine) => routine.id !== id
    );

    await AsyncStorage.setItem(
      ROUTINE_STORAGE_KEY,
      JSON.stringify(updatedRoutines)
    );
  } catch (error) {
    console.error("Error deleting routine entry:", error);
    throw error;
  }
};

/**
 * Get routine streak (consecutive days with both morning and night routines completed)
 * @returns Number of consecutive days
 */
export const getRoutineStreak = async (): Promise<number> => {
  try {
    const allRoutines = await getRoutineEntries();

    // Group routines by date
    const routinesByDate: { [date: string]: RoutineEntry[] } = {};
    allRoutines.forEach((routine) => {
      if (!routinesByDate[routine.date]) {
        routinesByDate[routine.date] = [];
      }
      routinesByDate[routine.date].push(routine);
    });

    // Sort dates in descending order (most recent first)
    const sortedDates = Object.keys(routinesByDate).sort().reverse();

    let streak = 0;
    const today = new Date().toISOString().split("T")[0];

    for (const date of sortedDates) {
      if (date > today) continue; // Skip future dates

      const dayRoutines = routinesByDate[date];
      const morningRoutine = dayRoutines.find((r) => r.type === "morning");
      const nightRoutine = dayRoutines.find((r) => r.type === "night");

      // Check if both morning and night routines are completed
      if (morningRoutine?.completed && nightRoutine?.completed) {
        streak++;
      } else {
        break; // Streak is broken
      }
    }

    return streak;
  } catch (error) {
    console.error("Error calculating routine streak:", error);
    return 0;
  }
};

/**
 * Clear all routine entries (useful for testing or reset)
 */
export const clearAllRoutines = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(ROUTINE_STORAGE_KEY);
  } catch (error) {
    console.error("Error clearing routines:", error);
    throw error;
  }
};
