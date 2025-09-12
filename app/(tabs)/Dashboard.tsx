import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// Import components and utilities
import DashboardCard from "@/components/DashboardCard";
import ProgressCard from "@/components/ProgressCard";
import { getUserProfile } from "@/storage/profileStorage";
import {
  getRoutineEntriesByDate,
  getRoutineStreak,
  RoutineEntry,
  updateRoutineCompletion,
} from "@/storage/routineStorage";
import {
  getTaskCompletionPercentage,
  getTodaysTasks,
  TaskEntry,
  updateTaskCompletion,
} from "@/storage/taskStorage";
import { useRouter } from "expo-router";

/**
 * Dashboard screen showing today's overview
 * Displays routines, tasks, completion progress, and streaks
 */
const Dashboard: React.FC = () => {
  // State management
  const [todayRoutines, setTodayRoutines] = useState<RoutineEntry[]>([]);
  const [todayTasks, setTodayTasks] = useState<TaskEntry[]>([]);
  const [completionPercentage, setCompletionPercentage] = useState(0);
  const [routineStreak, setRoutineStreak] = useState(0);
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  /**
   * Get current date in YYYY-MM-DD format
   */
  const getTodayDate = () => {
    return new Date().toISOString().split("T")[0];
  };

  /**
   * Get greeting based on time of day
   */
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  /**
   * Load all dashboard data
   */
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const today = getTodayDate();

      // Load data concurrently
      const [routines, tasks, profile, percentage, streak] = await Promise.all([
        getRoutineEntriesByDate(today),
        getTodaysTasks(),
        getUserProfile(),
        getTaskCompletionPercentage(),
        getRoutineStreak(),
      ]);

      setTodayRoutines(routines);
      setTodayTasks(tasks);
      setUserName(profile.name);
      setCompletionPercentage(percentage);
      setRoutineStreak(streak);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle refresh
   */
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  /**
   * Toggle routine completion
   */
  const handleToggleRoutine = async (routine: RoutineEntry) => {
    try {
      await updateRoutineCompletion(routine.id, !routine.completed);
      await loadDashboardData(); // Refresh data
    } catch (error) {
      console.error("Error toggling routine:", error);
    }
  };

  /**
   * Toggle task completion
   */
  const handleToggleTask = async (task: TaskEntry) => {
    try {
      await updateTaskCompletion(task.id, !task.completed);
      await loadDashboardData(); // Refresh data
    } catch (error) {
      console.error("Error toggling task:", error);
    }
  };

  /**
   * Get routine completion stats
   */
  const getRoutineStats = () => {
    const morningRoutine = todayRoutines.find((r) => r.type === "morning");
    const nightRoutine = todayRoutines.find((r) => r.type === "night");

    let completed = 0;
    let total = 0;

    if (morningRoutine) {
      total++;
      if (morningRoutine.completed) completed++;
    }

    if (nightRoutine) {
      total++;
      if (nightRoutine.completed) completed++;
    }

    return {
      completed,
      total,
      percentage: total > 0 ? (completed / total) * 100 : 0,
    };
  };

  /**
   * Get motivation message based on completion
   */
  const getMotivationMessage = () => {
    const taskPercentage = completionPercentage;
    const routineStats = getRoutineStats();

    if (taskPercentage === 100 && routineStats.percentage === 100) {
      return "🎉 Perfect day! You're crushing it!";
    } else if (taskPercentage >= 80 || routineStats.percentage >= 50) {
      return "💪 Great progress! Keep it up!";
    } else if (taskPercentage >= 50 || routineStats.percentage > 0) {
      return "👍 You're on track! Don't give up!";
    } else {
      return "🌟 Today is a fresh start! Let's begin!";
    }
  };

  // Load data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [])
  );

  const routineStats = getRoutineStats();
  const route = useRouter();

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.greetingContainer}>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.userName}>{userName || "Hi 👋 Mahmud "}</Text>
        </View>
        <View style={styles.dateContainer}>
          <Text style={styles.date}>{new Date().toLocaleDateString()}</Text>
          <Text style={styles.dayOfWeek}>
            {new Date().toLocaleDateString("en-US", { weekday: "long" })}
          </Text>
        </View>
      </View>

      {/* Motivation Message */}
      <View style={styles.motivationContainer}>
        <Text style={styles.motivationText}>{getMotivationMessage()}</Text>
      </View>

      {/* Progress Overview */}
      <View style={styles.progressSection}>
        <Text style={styles.sectionTitle}>Today&apos;s Progress</Text>
        {/* Daily Streak */}

        <DashboardCard
          title="Daily Streak"
          subtitle="Consecutive days with routines"
          value={`${routineStreak}`}
          icon="flame"
          color="#F59E0B"
        />
        <View style={styles.taskProgress}>
          {/* Routine Progress */}
          <ProgressCard
            title="Routine Progress"
            subtitle={`${routineStats.completed} of ${routineStats.total} completed`}
            value={`${Math.round(routineStats.percentage)}%`}
            icon="repeat"
            color="#3B82F6"
            showProgress
            progressValue={routineStats.percentage}
          />
          {/* Task Progress */}
          <ProgressCard
            title="Task Completion"
            subtitle={`${todayTasks.filter((t) => t.completed).length} of ${
              todayTasks.length
            } completed`}
            value={`${completionPercentage}%`}
            icon="checkmark-circle"
            color="#10B981"
            showProgress
            progressValue={completionPercentage}
          />
        </View>
      </View>

      {/* Today's Routines */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today&apos;s Routines</Text>
          <TouchableOpacity
            style={styles.viewAllButton}
            onPress={() => {
              route.push("/(tabs)/Routine");
            }}
          >
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {todayRoutines.length > 0 ? (
          todayRoutines.map((routine) => (
            <DashboardCard
              key={routine.id}
              title={
                routine.type === "morning"
                  ? "Morning Routine"
                  : "Evening Routine"
              }
              subtitle={
                routine.content.substring(0, 50) +
                (routine.content.length > 50 ? "..." : "")
              }
              value={routine.completed ? "Completed" : "Pending"}
              icon={routine.type === "morning" ? "sunny" : "moon"}
              color={routine.type === "morning" ? "#F59E0B" : "#8B5CF6"}
              completed={routine.completed}
              onToggleComplete={() => handleToggleRoutine(routine)}
            />
          ))
        ) : (
          <TouchableOpacity
            style={styles.emptyState}
            onPress={() => route.push("/(tabs)/Routine")}
          >
            <Ionicons name="add-circle-outline" size={48} color="#9CA3AF" />
            <Text style={styles.emptyStateText}>No routines for today</Text>
            <Text style={styles.emptyStateSubtext}>
              Tap to create your first routine
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Today's Tasks */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today&apos;s Tasks</Text>
          <TouchableOpacity
            style={styles.viewAllButton}
            onPress={() => {
              route.push("/(tabs)/Tasks");
            }}
          >
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {todayTasks.length > 0 ? (
          todayTasks.slice(0, 5).map(
            (
              task // Show only first 5 tasks
            ) => (
              <DashboardCard
                key={task.id}
                title={task.title}
                subtitle={
                  task.description?.substring(0, 40) +
                  (task.description && task.description.length > 40
                    ? "..."
                    : "")
                }
                value={""}
                icon="checkmark-done"
                color={
                  task.priority === "high"
                    ? "#EF4444"
                    : task.priority === "medium"
                    ? "#F59E0B"
                    : "#10B981"
                }
                completed={task.completed}
                onToggleComplete={() => handleToggleTask(task)}
              />
            )
          )
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="list-outline" size={48} color="#9CA3AF" />
            <Text style={styles.emptyStateText}>No tasks for today</Text>
            <Text style={styles.emptyStateSubtext}>
              Great! Enjoy your free time
            </Text>
          </View>
        )}

        {todayTasks.length > 5 && (
          <TouchableOpacity style={styles.showMoreButton}>
            <Text style={styles.showMoreText}>
              Show {todayTasks.length - 5} more tasks
            </Text>
            <Ionicons name="chevron-down" size={16} color="#6B7280" />
          </TouchableOpacity>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickActionButton}>
            <Ionicons name="add-circle" size={24} color="#3B82F6" />
            <Text style={styles.quickActionText}>Add Routine</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickActionButton}>
            <Ionicons name="add" size={24} color="#10B981" />
            <Text style={styles.quickActionText}>Add Task</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickActionButton}>
            <Ionicons name="analytics" size={24} color="#8B5CF6" />
            <Text style={styles.quickActionText}>View Stats</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingBottom: 16,
  },
  greetingContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: 16,
    color: "#6B7280",
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1F2937",
  },
  dateContainer: {
    alignItems: "flex-end",
  },
  date: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
  },
  dayOfWeek: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 2,
  },
  motivationContainer: {
    marginHorizontal: 16,
    marginBottom: 20,
    padding: 16,
    backgroundColor: "#EBF8FF",
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#3B82F6",
  },
  motivationText: {
    fontSize: 16,
    color: "#1E40AF",
    fontWeight: "500",
    textAlign: "center",
  },
  progressSection: {
    marginBottom: 24,
    marginHorizontal: 20,
  },
  taskProgress: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  progressScroll: {
    height: 140,
    marginTop: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1F2937",
  },
  viewAllButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  viewAllText: {
    fontSize: 14,
    color: "#3B82F6",
    fontWeight: "500",
  },
  emptyState: {
    alignItems: "center",
    padding: 32,
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderStyle: "dashed",
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#6B7280",
    marginTop: 12,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 4,
  },
  showMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    marginHorizontal: 16,
  },
  showMoreText: {
    fontSize: 14,
    color: "#6B7280",
    marginRight: 4,
  },
  quickActions: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 16,
  },
  quickActionButton: {
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    minWidth: 100,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  quickActionText: {
    fontSize: 12,
    color: "#4B5563",
    fontWeight: "500",
    marginTop: 8,
    textAlign: "center",
  },
});

export default Dashboard;
