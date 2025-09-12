import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from "expo-notifications";

// Set notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
  shouldSetBadge: false,
  // Newer NotificationBehavior fields
  shouldShowBanner: true,
  shouldShowList: true,
  }),
});

const NOTIF_MAP_PREFIX = 'notif_map:';

const saveNotifMapping = async (logicalId: string, scheduledId: string) => {
  try {
    await AsyncStorage.setItem(NOTIF_MAP_PREFIX + logicalId, scheduledId);
  } catch (e) {
    console.warn('Failed to save notification mapping', e);
  }
};

const getNotifMapping = async (logicalId: string) => {
  try {
    return await AsyncStorage.getItem(NOTIF_MAP_PREFIX + logicalId);
  } catch (e) {
    console.warn('Failed to read notification mapping', e);
    return null;
  }
};

const removeNotifMapping = async (logicalId: string) => {
  try {
    await AsyncStorage.removeItem(NOTIF_MAP_PREFIX + logicalId);
  } catch (e) {
    console.warn('Failed to remove notification mapping', e);
  }
};

const scheduleNotification = async (
  notificationTime: Date,
  title: string,
  body: string,
  identifier?: string
) => {
  try {
    // cast trigger to avoid strict type mismatch across SDK versions
    const trigger = { date: notificationTime } as unknown as Notifications.NotificationTriggerInput;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: title,
        body: body,
      },
      trigger,
    });

    if (identifier) {
      await saveNotifMapping(identifier, id);
    }

    return id;
  } catch (error) {
    console.error('Error scheduling notification:', error);
    throw error;
  }
};

const cancelNotification = async (notificationId: string) => {
  try {
    if (notificationId === 'all') {
      await Notifications.cancelAllScheduledNotificationsAsync();
      // clear all saved mappings
      // Note: AsyncStorage doesn't support listing keys reliably here; skip clearing mappings.
      return;
    }

    // If a logical id was provided, resolve it to the scheduled id
    const mapped = await getNotifMapping(notificationId);
    if (mapped) {
      await Notifications.cancelScheduledNotificationAsync(mapped);
      await removeNotifMapping(notificationId);
      return;
    }

    // Otherwise assume it's a real scheduled id
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.error('Error canceling notification:', error);
    throw error;
  }
};

const getNotificationSettings = async () => {
  try {
    const settings = await Notifications.getPermissionsAsync();
    return settings;
  } catch (error) {
    console.error('Error getting notification settings:', error);
    throw error;
  }
};

const requestNotificationPermissions = async () => {
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === "granted";
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return false;
  }
};

interface RoutineTimes {
  morningTime: { hours: number; minutes: number };
  nightTime: { hours: number; minutes: number };
}

const scheduleRoutineNotifications = async (routine: RoutineTimes) => {
  try {
    const { morningTime, nightTime } = routine;
    
    // Cancel existing routine notifications
    await Notifications.cancelScheduledNotificationAsync('morning-routine');
    await Notifications.cancelScheduledNotificationAsync('night-routine');
    
    const now = new Date();
    
    // Schedule morning notification
    const morningNotificationTime = new Date();
    morningNotificationTime.setHours(morningTime.hours, morningTime.minutes, 0, 0);
    
    // If the time has passed today, schedule for tomorrow
    if (morningNotificationTime <= now) {
      morningNotificationTime.setDate(morningNotificationTime.getDate() + 1);
    }

    // Schedule night notification
    const nightNotificationTime = new Date();
    nightNotificationTime.setHours(nightTime.hours, nightTime.minutes, 0, 0);
    
    // If the time has passed today, schedule for tomorrow
    if (nightNotificationTime <= now) {
      nightNotificationTime.setDate(nightNotificationTime.getDate() + 1);
    }

    await scheduleNotification(
      morningNotificationTime,
      "Morning Routine Reminder",
      "Time to start your morning routine!",
      "morning-routine"
    );
    
    await scheduleNotification(
      nightNotificationTime,
      "Night Routine Reminder",
      "Time to wind down with your night routine!",
      "night-routine"
    );
  } catch (error) {
    console.error('Error scheduling routine notifications:', error);
    throw error;
  }
};

interface TaskReminder {
  reminderTime: string;
  title: string;
}

const scheduleTaskNotifications = async (task: TaskReminder) => {
  try {
    const notificationTime = new Date(task.reminderTime);
    await scheduleNotification(
      notificationTime,
      "Task Reminder",
      `Don't forget to: ${task.title}`
    );
  } catch (error) {
    console.error('Error scheduling task notification:', error);
    throw error;
  }
};

export {
  cancelNotification,
  getNotificationSettings,
  requestNotificationPermissions,
  scheduleNotification,
  scheduleRoutineNotifications,
  scheduleTaskNotifications
};
