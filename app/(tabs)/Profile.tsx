import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Import utilities
import { exportDataAsCSV, exportDataAsJSON } from "@/storage/exportData";
import {
  getUserProfile,
  updateMorningReminder,
  updateNightReminder,
  updateNotificationsEnabled,
  updateTaskReminder,
  updateUserName,
  UserProfile,
} from "@/storage/profileStorage";
import {
  cancelNotification,
  requestNotificationPermissions,
  scheduleNotification,
} from "../../utils/notifications";

/**
 * Profile screen for user settings and preferences
 * Manages notifications, reminders, and data export
 */
const ProfileScreen: React.FC = () => {
  // State management
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [morningTime, setMorningTime] = useState("07:00");
  const [nightTime, setNightTime] = useState("22:00");
  const [taskTime, setTaskTime] = useState("09:00");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  /**
   * Load user profile data
   */
  const loadProfile = async () => {
    try {
      setLoading(true);
      const userProfile = await getUserProfile();
      console.log(userProfile);
      setProfile(userProfile);
      setName(userProfile.name);
      setMorningTime(userProfile.morningReminder);
      setNightTime(userProfile.nightReminder);
      setTaskTime(userProfile.taskReminder);
      setNotificationsEnabled(userProfile.notificationsEnabled);
    } catch (error) {
      console.error("Error loading profile:", error);
      Alert.alert("Error", "Failed to load profile data");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Save profile changes
   */
  // Replace the saveChanges function in your ProfileScreen.tsx with this:

  const saveChanges = async () => {
    try {
      // Validate name
      if (!name.trim()) {
        Alert.alert("Validation Error", "Please enter your name");
        return;
      }

      // Validate time formats
      const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
      if (
        !timeRegex.test(morningTime) ||
        !timeRegex.test(nightTime) ||
        !timeRegex.test(taskTime)
      ) {
        Alert.alert(
          "Validation Error",
          "Please enter valid times in HH:MM format"
        );
        return;
      }

      setSaving(true);

      // Save all profile updates
      await Promise.all([
        updateUserName(name.trim()),
        updateMorningReminder(morningTime),
        updateNightReminder(nightTime),
        updateTaskReminder(taskTime),
        updateNotificationsEnabled(notificationsEnabled),
      ]);

      // Update notifications if enabled
      if (notificationsEnabled) {
        try {
          // Cancel all existing notifications first
          await cancelNotification("all");

          const now = new Date();

          // Schedule morning notification
          const [morningHour, morningMinute] = morningTime
            .split(":")
            .map(Number);
          const morningNotificationTime = new Date();
          morningNotificationTime.setHours(morningHour, morningMinute, 0, 0);

          // If time has passed today, schedule for tomorrow
          if (morningNotificationTime <= now) {
            morningNotificationTime.setDate(
              morningNotificationTime.getDate() + 1
            );
          }

          await scheduleNotification(
            morningNotificationTime,
            "Morning Routine Reminder",
            "Time to start your morning routine!",
            "morning-routine"
          );

          // Schedule night notification
          const [nightHour, nightMinute] = nightTime.split(":").map(Number);
          const nightNotificationTime = new Date();
          nightNotificationTime.setHours(nightHour, nightMinute, 0, 0);

          // If time has passed today, schedule for tomorrow
          if (nightNotificationTime <= now) {
            nightNotificationTime.setDate(nightNotificationTime.getDate() + 1);
          }

          await scheduleNotification(
            nightNotificationTime,
            "Night Routine Reminder",
            "Time to wind down with your night routine!",
            "night-routine"
          );

          // Schedule task notification
          const [taskHour, taskMinute] = taskTime.split(":").map(Number);
          const taskNotificationTime = new Date();
          taskNotificationTime.setHours(taskHour, taskMinute, 0, 0);

          // If time has passed today, schedule for tomorrow
          if (taskNotificationTime <= now) {
            taskNotificationTime.setDate(taskNotificationTime.getDate() + 1);
          }

          await scheduleNotification(
            taskNotificationTime,
            "Task Reminder",
            "Don't forget to check your tasks!",
            "task-routine"
          );
        } catch (notificationError) {
          console.error("Error setting up notifications:", notificationError);
          Alert.alert(
            "Notification Error",
            "Profile saved but notifications could not be set up. Please check your notification permissions."
          );
        }
      } else {
        await cancelNotification("all");
      }

      Alert.alert("Success", "Profile updated successfully!");
      await loadProfile(); // Refresh profile data
    } catch (error) {
      console.error("Error saving profile:", error);
      Alert.alert("Error", "Failed to save profile changes");
    } finally {
      setSaving(false);
    }
  };

  /**
   * Handle notification permission request
   */
  const handleNotificationToggle = async (value: boolean) => {
    if (value) {
      const hasPermission = await requestNotificationPermissions();
      if (!hasPermission) {
        Alert.alert(
          "Permission Required",
          "Please enable notifications in your device settings to receive reminders.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Settings",
              onPress: () => {
                /* Open settings if possible */
              },
            },
          ]
        );
        return;
      }
    }
    setNotificationsEnabled(value);
  };

  /**
   * Handle data export as JSON
   */
  const handleExportJSON = async () => {
    try {
      Alert.alert(
        "Export Data",
        "This will export all your routines, tasks, and profile data as a JSON file.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Export",
            onPress: async () => {
              try {
                const success = await exportDataAsJSON();
                if (success) {
                  Alert.alert("Success", "Data exported successfully!");
                } else {
                  Alert.alert("Error", "Failed to export data");
                }
              } catch (error) {
                console.error("Export error:", error);
                Alert.alert("Error", "Failed to export data");
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error("Error exporting JSON:", error);
    }
  };

  /**
   * Handle data export as CSV
   */
  const handleExportCSV = async () => {
    try {
      Alert.alert(
        "Export as CSV",
        "This will export your routines and tasks as a CSV file for spreadsheet applications.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Export",
            onPress: async () => {
              try {
                const success = await exportDataAsCSV();
                if (success) {
                  Alert.alert("Success", "Data exported as CSV successfully!");
                } else {
                  Alert.alert("Error", "Failed to export CSV data");
                }
              } catch (error) {
                console.error("CSV export error:", error);
                Alert.alert("Error", "Failed to export CSV data");
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error("Error exporting CSV:", error);
    }
  };

  /**
   * Reset all data with confirmation
   */
  const handleResetData = () => {
    Alert.alert(
      "Reset All Data",
      "This will permanently delete all your routines, tasks, and profile data. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Final Confirmation",
              "Are you absolutely sure? All data will be lost forever.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Delete Everything",
                  style: "destructive",
                  onPress: async () => {
                    try {
                      // Import and call clear functions
                      const { clearAllRoutines } = await import(
                        "@/storage/routineStorage"
                      );
                      const { clearAllTasks } = await import(
                        "@/storage/taskStorage"
                      );
                      const { clearUserProfile } = await import(
                        "@/storage/profileStorage"
                      );

                      await Promise.all([
                        clearAllRoutines(),
                        clearAllTasks(),
                        clearUserProfile(),
                      ]);

                      await cancelNotification("all");
                      await loadProfile(); // Refresh to default state
                      Alert.alert("Success", "All data has been reset");
                    } catch (error) {
                      console.error("Error resetting data:", error);
                      Alert.alert("Error", "Failed to reset data");
                    }
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };

  /**
   * Format time for display
   */
  const formatTimeForDisplay = (time: string) => {
    const [hours, minutes] = time.split(":");
    const hour24 = parseInt(hours, 10);
    const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    const ampm = hour24 >= 12 ? "PM" : "AM";
    return `${hour12}:${minutes} ${ampm}`;
  };

  // Change Password
  const passwordChangeHandler = () => {
    Alert.alert(
      "Reset Your Pin",
      "This will permanently change your pin. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            Alert.alert("Final Confirmation", "Are you absolutely sure?.", [
              { text: "Cancel", style: "cancel" },
              {
                text: "Changing Password",
                style: "destructive",
                onPress: async () => {
                  try {
                    // Import and call clear functions

                    await loadProfile(); // Refresh to default state
                    Alert.alert("Success", "All data has been reset");
                  } catch (error) {
                    console.error("Error changin pin:", error);
                    Alert.alert("Error", "Failed to reset pin");
                  }
                },
              },
            ]);
          },
        },
      ]
    );
  };

  // Load profile when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  // Also load profile on initial mount
  useEffect(() => {
    loadProfile();
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(name && name.charAt(0).toUpperCase()) || "M"}
            </Text>
          </View>
        </View>
        <Text style={styles.welcomeText}>
          Welcome back{name ? `, ${name}` : ""}!
        </Text>
      </View>

      {/* Personal Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Your Name</Text>
          <TextInput
            style={styles.textInput}
            value={name}
            onChangeText={setName}
            placeholder={name ? name : "Enter your name"}
            placeholderTextColor="#9CA3AF"
            maxLength={50}
          />
        </View>
      </View>

      {/* Notification Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notification Settings</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="notifications" size={20} color="#3B82F6" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Enable Notifications</Text>
              <Text style={styles.settingDescription}>
                Receive daily reminders for routines and tasks
              </Text>
            </View>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={handleNotificationToggle}
            trackColor={{ false: "#E5E7EB", true: "#DBEAFE" }}
            thumbColor={notificationsEnabled ? "#3B82F6" : "#9CA3AF"}
          />
        </View>

        {notificationsEnabled && (
          <>
            <View style={styles.timeContainer}>
              <View style={styles.timeInputGroup}>
                <Text style={styles.inputLabel}>Morning Reminder</Text>
                <View style={styles.timeInputWrapper}>
                  <Ionicons name="sunny" size={16} color="#F59E0B" />
                  <TextInput
                    style={styles.timeInput}
                    value={morningTime}
                    onChangeText={setMorningTime}
                    placeholder="07:00"
                    placeholderTextColor="#9CA3AF"
                    maxLength={5}
                  />
                  <Text style={styles.timeDisplay}>
                    {formatTimeForDisplay(morningTime)}
                  </Text>
                </View>
              </View>

              <View style={styles.timeInputGroup}>
                <Text style={styles.inputLabel}>Evening Reminder</Text>
                <View style={styles.timeInputWrapper}>
                  <Ionicons name="moon" size={16} color="#8B5CF6" />
                  <TextInput
                    style={styles.timeInput}
                    value={nightTime}
                    onChangeText={setNightTime}
                    placeholder="22:00"
                    placeholderTextColor="#9CA3AF"
                    maxLength={5}
                  />
                  <Text style={styles.timeDisplay}>
                    {formatTimeForDisplay(nightTime)}
                  </Text>
                </View>
              </View>

              <View style={styles.timeInputGroup}>
                <Text style={styles.inputLabel}>Task Reminder</Text>
                <View style={styles.timeInputWrapper}>
                  <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                  <TextInput
                    style={styles.timeInput}
                    value={taskTime}
                    onChangeText={setTaskTime}
                    placeholder="09:00"
                    placeholderTextColor="#9CA3AF"
                    maxLength={5}
                  />
                  <Text style={styles.timeDisplay}>
                    {formatTimeForDisplay(taskTime)}
                  </Text>
                </View>
              </View>
            </View>
          </>
        )}
      </View>

      {/* Data Management */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Management</Text>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleExportJSON}
        >
          <View style={styles.actionButtonContent}>
            <Ionicons name="download" size={20} color="#3B82F6" />
            <View style={styles.actionButtonText}>
              <Text style={styles.actionButtonTitle}>Export as JSON</Text>
              <Text style={styles.actionButtonDescription}>
                Backup all your data in JSON format
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handleExportCSV}>
          <View style={styles.actionButtonContent}>
            <Ionicons name="document-text" size={20} color="#10B981" />
            <View style={styles.actionButtonText}>
              <Text style={styles.actionButtonTitle}>Export as CSV</Text>
              <Text style={styles.actionButtonDescription}>
                Export data for spreadsheet applications
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
        </TouchableOpacity>
      </View>

      {/* Danger Zone */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Danger Zone</Text>

        <TouchableOpacity
          style={[styles.actionButton, styles.dangerButton]}
          onPress={handleResetData}
        >
          <View style={styles.actionButtonContent}>
            <Ionicons name="trash" size={20} color="#EF4444" />
            <View style={styles.actionButtonText}>
              <Text style={[styles.actionButtonTitle, styles.dangerText]}>
                Reset All Data
              </Text>
              <Text style={styles.actionButtonDescription}>
                Permanently delete all routines, tasks, and settings
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={16} color="#EF4444" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.dangerButton]}
          onPress={passwordChangeHandler}
        >
          <View style={styles.actionButtonContent}>
            <Ionicons name="key" size={20} color="#EF4444" />
            <View style={styles.actionButtonText}>
              <Text style={[styles.actionButtonTitle, styles.dangerText]}>
                Change Password
              </Text>
              <Text style={styles.actionButtonDescription}>
                Permanently Change your password
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={16} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Save Button */}
      <View style={styles.saveContainer}>
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={saveChanges}
          disabled={saving}
        >
          <Text style={styles.saveButtonText}>
            {saving ? "Saving..." : "Save Changes"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* App Info */}
      <View style={styles.appInfo}>
        <Text style={styles.appInfoText}>Daily Routine Tracker v1.0.0</Text>
        <Text style={styles.appInfoText}>Built with 💗 by Mahmud </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
  },
  loadingText: {
    fontSize: 16,
    color: "#6B7280",
  },
  header: {
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  avatarContainer: {
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
  },
  section: {
    backgroundColor: "#fff",
    marginTop: 12,
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 6,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: "#1F2937",
    backgroundColor: "#F9FAFB",
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  settingText: {
    marginLeft: 12,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#1F2937",
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 14,
    color: "#6B7280",
  },
  timeContainer: {
    marginTop: 16,
    gap: 16,
  },
  timeInputGroup: {
    gap: 6,
  },
  timeInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#F9FAFB",
  },
  timeInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: "#1F2937",
  },
  timeDisplay: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  actionButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  actionButtonText: {
    marginLeft: 12,
    flex: 1,
  },
  actionButtonTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#1F2937",
    marginBottom: 2,
  },
  actionButtonDescription: {
    fontSize: 14,
    color: "#6B7280",
  },
  dangerButton: {
    // Add specific styles for danger actions if needed
  },
  dangerText: {
    color: "#EF4444",
  },
  saveContainer: {
    padding: 16,
    backgroundColor: "#fff",
    marginTop: 12,
  },
  saveButton: {
    backgroundColor: "#3B82F6",
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  saveButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  appInfo: {
    alignItems: "center",
    paddingVertical: 24,
  },
  appInfoText: {
    fontSize: 12,
    color: "#9CA3AF",
    marginBottom: 4,
  },
});

export default ProfileScreen;
