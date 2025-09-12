import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  TaskEntry,
  deleteTaskEntry,
  getTaskEntries,
  getTodaysTasks,
  updateTaskCompletion,
} from "../storage/taskStorage";

// Define props interface
interface TaskListProps {
  filterCompleted?: boolean | null; // null = all, true = completed, false = incomplete
  showTodayOnly?: boolean;
  onTaskPress?: (task: TaskEntry) => void;
  showActions?: boolean;
  refreshTrigger?: number; // External trigger for refresh
}

/**
 * Reusable component for displaying a list of task entries
 * Supports filtering, completion toggling, and deletion
 */
const TaskList: React.FC<TaskListProps> = ({
  filterCompleted = null,
  showTodayOnly = false,
  onTaskPress,
  showActions = true,
  refreshTrigger = 0,
}) => {
  // State management
  const [tasks, setTasks] = useState<TaskEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  /**
   * Load tasks from storage with applied filters
   */
  const loadTasks = async () => {
    try {
      setLoading(true);

      // Get tasks based on filter
      let allTasks: TaskEntry[];
      if (showTodayOnly) {
        allTasks = await getTodaysTasks();
      } else {
        allTasks = await getTaskEntries();
      }

      // Apply completion filter
      let filteredTasks = allTasks;
      if (filterCompleted !== null) {
        filteredTasks = filteredTasks.filter(
          (task) => task.completed === filterCompleted
        );
      }

      // Sort tasks by priority and creation date
      filteredTasks.sort((a, b) => {
        // Priority order: high > medium > low
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        const priorityDiff =
          priorityOrder[b.priority] - priorityOrder[a.priority];

        if (priorityDiff !== 0) return priorityDiff;

        // If same priority, sort by creation date (newest first)
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });

      setTasks(filteredTasks);
    } catch (error) {
      console.error("Error loading tasks:", error);
      Alert.alert("Error", "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle pull-to-refresh
   */
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadTasks();
    setRefreshing(false);
  };

  /**
   * Toggle task completion status
   */
  const handleToggleCompletion = async (task: TaskEntry) => {
    try {
      await updateTaskCompletion(task.id, !task.completed);
      await loadTasks(); // Refresh list
    } catch (error) {
      console.error("Error toggling task completion:", error);
      Alert.alert("Error", "Failed to update task status");
    }
  };

  /**
   * Handle task deletion with confirmation
   */
  const handleDeleteTask = (task: TaskEntry) => {
    Alert.alert(
      "Delete Task",
      `Are you sure you want to delete "${task.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteTaskEntry(task.id);
              await loadTasks(); // Refresh list
            } catch (error) {
              console.error("Error deleting task:", error);
              Alert.alert("Error", "Failed to delete task");
            }
          },
        },
      ]
    );
  };

  /**
   * Get priority info for display
   */
  const getPriorityInfo = (priority: "low" | "medium" | "high") => {
    switch (priority) {
      case "high":
        return { color: "#EF4444", icon: "arrow-up", label: "High" };
      case "medium":
        return { color: "#F59E0B", icon: "remove", label: "Medium" };
      case "low":
        return { color: "#10B981", icon: "arrow-down", label: "Low" };
      default:
        return { color: "#6B7280", icon: "remove", label: "Medium" };
    }
  };

  /**
   * Get frequency info for display
   */
  const getFrequencyInfo = (frequency: "daily" | "weekly" | "monthly") => {
    switch (frequency) {
      case "daily":
        return { color: "#10B981", icon: "repeat", label: "Daily" };
      case "weekly":
        return { color: "#3B82F6", icon: "calendar", label: "Weekly" };
      case "monthly":
        return { color: "#8B5CF6", icon: "calendar-outline", label: "Monthly" };
      default:
        return { color: "#6B7280", icon: "repeat", label: "Daily" };
    }
  };

  /**
   * Format date range for display
   */
  const formatDateRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate).toLocaleDateString();
    const end = new Date(endDate).toLocaleDateString();
    return start === end ? start : `${start} - ${end}`;
  };

  /**
   * Check if task is due soon (within 3 days)
   */
  const isDueSoon = (endDate: string) => {
    const end = new Date(endDate);
    const today = new Date();
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3 && diffDays > 0;
  };

  /**
   * Check if task is overdue
   */
  const isOverdue = (endDate: string) => {
    const end = new Date(endDate);
    const today = new Date();
    return end < today;
  };

  /**
   * Render individual task item
   */
  const renderTaskItem = ({ item }: { item: TaskEntry }) => {
    const priorityInfo = getPriorityInfo(item.priority);
    const frequencyInfo = getFrequencyInfo(item.frequency);
    const dueSoon = isDueSoon(item.endDate);
    const overdue = isOverdue(item.endDate);

    return (
      <TouchableOpacity
        style={[
          styles.taskItem,
          item.completed && styles.taskItemCompleted,
          overdue && !item.completed && styles.taskItemOverdue,
          dueSoon && !item.completed && styles.taskItemDueSoon,
        ]}
        onPress={() => onTaskPress?.(item)}
        activeOpacity={0.7}
      >
        {/* Priority indicator */}
        <View
          style={[
            styles.priorityIndicator,
            { backgroundColor: priorityInfo.color },
          ]}
        />

        {/* Main content */}
        <View style={styles.taskContent}>
          <View style={styles.taskHeader}>
            <Text
              style={[
                styles.taskTitle,
                item.completed && styles.taskTitleCompleted,
              ]}
            >
              {item.title}
            </Text>

            <View style={styles.taskMeta}>
              <View
                style={[
                  styles.frequencyBadge,
                  { backgroundColor: `${frequencyInfo.color}20` },
                ]}
              >
                <Ionicons
                  name={frequencyInfo.icon as any}
                  size={12}
                  color={frequencyInfo.color}
                />
                <Text
                  style={[styles.frequencyText, { color: frequencyInfo.color }]}
                >
                  {frequencyInfo.label}
                </Text>
              </View>
            </View>
          </View>

          {item.description ? (
            <Text
              style={[
                styles.taskDescription,
                item.completed && styles.taskDescriptionCompleted,
              ]}
            >
              {item.description}
            </Text>
          ) : null}

          <View style={styles.taskFooter}>
            <Text style={styles.dateRange}>
              {formatDateRange(item.startDate, item.endDate)}
            </Text>

            {overdue && !item.completed && (
              <View style={styles.overdueBadge}>
                <Text style={styles.overdueText}>Overdue</Text>
              </View>
            )}

            {dueSoon && !item.completed && (
              <View style={styles.dueSoonBadge}>
                <Text style={styles.dueSoonText}>Due Soon</Text>
              </View>
            )}
          </View>
        </View>

        {/* Actions */}
        {showActions && (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                item.completed && styles.toggleButtonCompleted,
              ]}
              onPress={() => handleToggleCompletion(item)}
            >
              <Ionicons
                name={item.completed ? "checkmark-circle" : "ellipse-outline"}
                size={28}
                color={item.completed ? "#10B981" : "#9CA3AF"}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDeleteTask(item)}
            >
              <Ionicons name="trash-outline" size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  /**
   * Render empty state
   */
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="checkmark-done-outline" size={64} color="#9CA3AF" />
      <Text style={styles.emptyTitle}>No Tasks Found</Text>
      <Text style={styles.emptyDescription}>
        {showTodayOnly
          ? "No tasks scheduled for today. Great job!"
          : "Start by adding your first task to stay productive!"}
      </Text>
    </View>
  );

  // Load tasks on component mount and when filters change
  useEffect(() => {
    loadTasks();
  }, [filterCompleted, showTodayOnly, refreshTrigger]);

  return (
    <View style={styles.container}>
      <FlatList
        data={tasks}
        renderItem={renderTaskItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={!loading ? renderEmptyState : null}
        contentContainerStyle={
          tasks.length === 0 ? styles.emptyList : undefined
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  taskItem: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
    position: "relative",
    overflow: "hidden",
  },
  taskItemCompleted: {
    opacity: 0.7,
  },
  taskItemOverdue: {
    borderLeftColor: "#EF4444",
    borderLeftWidth: 4,
  },
  taskItemDueSoon: {
    borderLeftColor: "#F59E0B",
    borderLeftWidth: 4,
  },
  priorityIndicator: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  taskContent: {
    flex: 1,
    marginRight: 8,
  },
  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    flex: 1,
    marginRight: 8,
  },
  taskTitleCompleted: {
    textDecorationLine: "line-through",
    color: "#9CA3AF",
  },
  taskMeta: {
    alignItems: "flex-end",
  },
  frequencyBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  frequencyText: {
    fontSize: 12,
    fontWeight: "500",
    marginLeft: 4,
  },
  taskDescription: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
    marginBottom: 8,
  },
  taskDescriptionCompleted: {
    textDecorationLine: "line-through",
    color: "#9CA3AF",
  },
  taskFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateRange: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  overdueBadge: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  overdueText: {
    fontSize: 10,
    color: "#EF4444",
    fontWeight: "600",
  },
  dueSoonBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  dueSoonText: {
    fontSize: 10,
    color: "#F59E0B",
    fontWeight: "600",
  },
  actionsContainer: {
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 8,
  },
  toggleButton: {
    padding: 8,
    marginBottom: 8,
  },
  toggleButtonCompleted: {
    // Add any specific styling for completed toggle
  },
  deleteButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  emptyList: {
    flex: 1,
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4B5563",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 24,
  },
});

export default TaskList;
