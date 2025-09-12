import AsyncStorage from "@react-native-async-storage/async-storage";

// Define the structure of user profile
export interface UserProfile {
  name: string;
  morningReminder: string; // Time in HH:MM format (24-hour)
  nightReminder: string; // Time in HH:MM format (24-hour)
  taskReminder: string; // Time in HH:MM format (24-hour)
  notificationsEnabled: boolean;
  theme: "light" | "dark" | "auto";
  createdAt: string;
  updatedAt: string;
}

const PROFILE_STORAGE_KEY = "userProfile";

// Default profile settings
const defaultProfile: UserProfile = {
  name: "Mahmud",
  morningReminder: "07:00",
  nightReminder: "22:00",
  taskReminder: "09:00",
  notificationsEnabled: true,
  theme: "light",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

/**
 * Save user profile to AsyncStorage
 * @param profile - The profile data to save
 */
export const saveUserProfile = async (
  profile: Partial<UserProfile>
): Promise<void> => {
  try {
    const existingProfile = await getUserProfile();
    const updatedProfile: UserProfile = {
      ...existingProfile,
      ...profile,
      updatedAt: new Date().toISOString(),
    };

    await AsyncStorage.setItem(
      PROFILE_STORAGE_KEY,
      JSON.stringify(updatedProfile)
    );
  } catch (error) {
    console.error("Error saving user profile:", error);
    throw error;
  }
};

/**
 * Get user profile from AsyncStorage
 * @returns User profile object
 */
export const getUserProfile = async (): Promise<UserProfile> => {
  try {
    const data = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
    if (data) {
      const profile = JSON.parse(data);
      // Ensure all required fields exist (for backward compatibility)
      return { ...defaultProfile, ...profile };
    }
    return defaultProfile;
  } catch (error) {
    console.error("Error getting user profile:", error);
    return defaultProfile;
  }
};

/**
 * Update user name
 * @param name - New user name
 */
export const updateUserName = async (name: string): Promise<void> => {
  try {
    await saveUserProfile({ name });
  } catch (error) {
    console.error("Error updating user name:", error);
    throw error;
  }
};

/**
 * Update morning reminder time
 * @param time - Time in HH:MM format (24-hour)
 */
export const updateMorningReminder = async (time: string): Promise<void> => {
  try {
    // Validate time format
    if (!/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
      throw new Error("Invalid time format. Use HH:MM format.");
    }
    await saveUserProfile({ morningReminder: time });
  } catch (error) {
    console.error("Error updating morning reminder:", error);
    throw error;
  }
};

/**
 * Update night reminder time
 * @param time - Time in HH:MM format (24-hour)
 */
export const updateNightReminder = async (time: string): Promise<void> => {
  try {
    // Validate time format
    if (!/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
      throw new Error("Invalid time format. Use HH:MM format.");
    }
    await saveUserProfile({ nightReminder: time });
  } catch (error) {
    console.error("Error updating night reminder:", error);
    throw error;
  }
};

/**
 * Update task reminder time
 * @param time - Time in HH:MM format (24-hour)
 */
export const updateTaskReminder = async (time: string): Promise<void> => {
  try {
    // Validate time format
    if (!/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
      throw new Error("Invalid time format. Use HH:MM format.");
    }
    await saveUserProfile({ taskReminder: time });
  } catch (error) {
    console.error("Error updating task reminder:", error);
    throw error;
  }
};

/**
 * Toggle notifications on/off
 * @param enabled - Whether notifications should be enabled
 */
export const updateNotificationsEnabled = async (
  enabled: boolean
): Promise<void> => {
  try {
    await saveUserProfile({ notificationsEnabled: enabled });
  } catch (error) {
    console.error("Error updating notifications setting:", error);
    throw error;
  }
};

/**
 * Update theme preference
 * @param theme - Theme preference ('light', 'dark', or 'auto')
 */
export const updateTheme = async (
  theme: "light" | "dark" | "auto"
): Promise<void> => {
  try {
    await saveUserProfile({ theme });
  } catch (error) {
    console.error("Error updating theme:", error);
    throw error;
  }
};

/**
 * Check if user profile has been set up (has a name)
 * @returns Boolean indicating if profile is set up
 */
export const isProfileSetup = async (): Promise<boolean> => {
  try {
    const profile = await getUserProfile();
    return profile.name.trim().length > 0;
  } catch (error) {
    console.error("Error checking profile setup:", error);
    return false;
  }
};

/**
 * Get reminder times in a formatted object
 * @returns Object with formatted reminder times
 */
export const getReminderTimes = async (): Promise<{
  morning: string;
  night: string;
  task: string;
}> => {
  try {
    const profile = await getUserProfile();

    // Convert 24-hour format to 12-hour format for display
    const formatTime = (time: string): string => {
      const [hours, minutes] = time.split(":");
      const hour24 = parseInt(hours, 10);
      const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
      const ampm = hour24 >= 12 ? "PM" : "AM";
      return `${hour12}:${minutes} ${ampm}`;
    };

    return {
      morning: formatTime(profile.morningReminder),
      night: formatTime(profile.nightReminder),
      task: formatTime(profile.taskReminder),
    };
  } catch (error) {
    console.error("Error getting reminder times:", error);
    return {
      morning: "7:00 AM",
      night: "10:00 PM",
      task: "9:00 AM",
    };
  }
};

/**
 * Clear user profile (useful for testing or reset)
 */
export const clearUserProfile = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(PROFILE_STORAGE_KEY);
  } catch (error) {
    console.error("Error clearing user profile:", error);
    throw error;
  }
};
