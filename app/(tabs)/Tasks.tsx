import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as Progress from "react-native-progress";

// Import components
import TaskForm from "@/components/TaskForm";
import TaskList from "@/components/TaskList";
import {
  getTaskCompletionPercentage,
  getTaskEntries,
  getTodaysTasks,
} from "@/storage/taskStorage";

/**
 * Screen for managing tasks (daily, weekly, monthly)
 * Allows adding, viewing, filtering, and editing task entries
 */
const TasksScreen: React.FC = () => {
  // State management
  const [showForm, setShowForm] = useState(false);
  const [filterMode, setFilterMode] = useState<
    "today" | "all" | "completed" | "pending"
  >("today");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [completionPercentage, setCompletionPercentage] = useState(0);
  const [taskStats, setTaskStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    todayTotal: 0,
    todayCompleted: 0,
  });

  /**
   * Load task statistics
   */
  const loadTaskStats = async () => {
    try {
      const [allTasks, todayTasks, percentage] = await Promise.all([
        getTaskEntries(),
        getTodaysTasks(),
        getTaskCompletionPercentage(),
      ]);

      const completed = allTasks.filter((t) => t.completed).length;
      const todayCompleted = todayTasks.filter((t) => t.completed).length;

      setTaskStats({
        total: allTasks.length,
        completed,
        pending: allTasks.length - completed,
        todayTotal: todayTasks.length,
        todayCompleted,
      });

      setCompletionPercentage(percentage);
    } catch (error) {
      console.error("Error loading task stats:", error);
    }
  };

  /**
   * Handle form submission
   */
  const handleFormSubmit = () => {
    setShowForm(false);
    setRefreshTrigger((prev) => prev + 1); // Trigger list refresh
    loadTaskStats(); // Refresh stats
  };

  /**
   * Handle form cancellation
   */
  const handleFormCancel = () => {
    setShowForm(false);
  };

  /**
   * Get filter button style based on active state
   */
  const getFilterButtonStyle = (mode: string) => [
    styles.filterButton,
    filterMode === mode && styles.filterButtonActive,
  ];

  /**
   * Get filter button text style based on active state
   */
  const getFilterTextStyle = (mode: string) => [
    styles.filterText,
    filterMode === mode && styles.filterTextActive,
  ];

  /**
   * Get list props based on current filter mode
   */
  const getListProps = () => {
    switch (filterMode) {
      case "today":
        return { showTodayOnly: true, filterCompleted: null };
      case "completed":
        return { showTodayOnly: false, filterCompleted: true };
      case "pending":
        return { showTodayOnly: false, filterCompleted: false };
      default:
        return { showTodayOnly: false, filterCompleted: null };
    }
  };

  // Load stats when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadTaskStats();
    }, [])
  );

  // Refresh stats when refresh trigger changes
  React.useEffect(() => {
    if (refreshTrigger > 0) {
      loadTaskStats();
    }
  }, [refreshTrigger]);

  return (
    <View style={styles.container}>
      {/* Header with filters */}
      <View style={styles.header}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersContainer}
          contentContainerStyle={styles.filtersContent}
        >
          <TouchableOpacity
            style={getFilterButtonStyle("today")}
            onPress={() => setFilterMode("today")}
          >
            <Ionicons
              name="today"
              size={16}
              color={filterMode === "today" ? "#fff" : "#3B82F6"}
            />
            <Text style={getFilterTextStyle("today")}>Today</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={getFilterButtonStyle("all")}
            onPress={() => setFilterMode("all")}
          >
            <Ionicons
              name="list"
              size={16}
              color={filterMode === "all" ? "#fff" : "#6B7280"}
            />
            <Text style={getFilterTextStyle("all")}>All Tasks</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={getFilterButtonStyle("pending")}
            onPress={() => setFilterMode("pending")}
          >
            <Ionicons
              name="time"
              size={16}
              color={filterMode === "pending" ? "#fff" : "#F59E0B"}
            />
            <Text style={getFilterTextStyle("pending")}>Pending</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={getFilterButtonStyle("completed")}
            onPress={() => setFilterMode("completed")}
          >
            <Ionicons
              name="checkmark-circle"
              size={16}
              color={filterMode === "completed" ? "#fff" : "#10B981"}
            />
            <Text style={getFilterTextStyle("completed")}>Completed</Text>
          </TouchableOpacity>
        </ScrollView>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowForm(true)}
        >
          <Ionicons name="add" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Progress Overview */}
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Todays Progress</Text>
          <Text style={styles.progressPercentage}>{completionPercentage}%</Text>
        </View>

        <Progress.Bar
          progress={completionPercentage / 100}
          width={null}
          height={8}
          color="#10B981"
          unfilledColor="#E5E7EB"
          borderWidth={0}
          style={styles.progressBar}
        />

        <View style={styles.progressStats}>
          <Text style={styles.progressStatsText}>
            {taskStats.todayCompleted} of {taskStats.todayTotal} tasks completed
          </Text>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: "#DBEAFE" }]}>
            <Ionicons name="list" size={20} color="#3B82F6" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statValue}>{taskStats.total}</Text>
            <Text style={styles.statLabel}>Total Tasks</Text>
          </View>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: "#D1FAE5" }]}>
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statValue}>{taskStats.completed}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: "#FEF3C7" }]}>
            <Ionicons name="time" size={20} color="#F59E0B" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statValue}>{taskStats.pending}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>
      </View>

      {/* Current Filter Info */}
      <View style={styles.filterInfo}>
        <Text style={styles.filterInfoText}>
          {filterMode === "today" && "Tasks scheduled for today"}
          {filterMode === "all" && "All your tasks"}
          {filterMode === "completed" && "Completed tasks"}
          {filterMode === "pending" && "Pending tasks"}
        </Text>
      </View>

      {/* Task List */}
      <View style={styles.listContainer}>
        <TaskList
          {...getListProps()}
          showActions={true}
          refreshTrigger={refreshTrigger}
          onTaskPress={(task) => {
            // Handle task press - could navigate to edit screen
            console.log("Task pressed:", task.id);
          }}
        />
      </View>

      {/* Floating Quick Actions */}
      <View style={styles.fabContainer}>
        <TouchableOpacity
          style={[styles.quickFab, { backgroundColor: "#10B98120" }]}
          onPress={() => {
            // Quick add daily task
            setShowForm(true);
          }}
        >
          <Ionicons name="repeat" size={18} color="#10B981" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickFab, { backgroundColor: "#3B82F620" }]}
          onPress={() => {
            // Quick add weekly task
            setShowForm(true);
          }}
        >
          <Ionicons name="calendar" size={18} color="#3B82F6" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickFab, { backgroundColor: "#8B5CF620" }]}
          onPress={() => {
            // Quick add monthly task
            setShowForm(true);
          }}
        >
          <Ionicons name="calendar-outline" size={18} color="#8B5CF6" />
        </TouchableOpacity>
      </View>

      {/* Form Modal */}
      <Modal
        visible={showForm}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <TaskForm
          isVisible={showForm}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingLeft: 16,
    paddingRight: 8,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  filtersContainer: {
    flex: 1,
    marginRight: 8,
  },
  filtersContent: {
    paddingRight: 16,
    alignItems: "center",
    gap: 8,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: "#3B82F6",
    borderColor: "#3B82F6",
  },
  filterText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: "500",
    color: "#6B7280",
  },
  filterTextActive: {
    color: "#fff",
  },
  addButton: {
    backgroundColor: "#3B82F6",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  progressContainer: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
  },
  progressPercentage: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#10B981",
  },
  progressBar: {
    marginBottom: 8,
  },
  progressStats: {
    alignItems: "center",
  },
  progressStatsText: {
    fontSize: 14,
    color: "#6B7280",
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statContent: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
  },
  filterInfo: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  filterInfoText: {
    fontSize: 14,
    color: "#6B7280",
    fontStyle: "italic",
  },
  listContainer: {
    flex: 1,
  },
  fabContainer: {
    position: "absolute",
    right: 16,
    bottom: 20,
    alignItems: "center",
    gap: 8,
  },
  quickFab: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export default TasksScreen;
