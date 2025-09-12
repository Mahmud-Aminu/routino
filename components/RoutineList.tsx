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
  RoutineEntry,
  deleteRoutineEntry,
  getRoutineEntries,
  updateRoutineCompletion,
} from "../storage/routineStorage";

// Define props interface
interface RoutineListProps {
  filterDate?: string; // Optional date filter (YYYY-MM-DD)
  filterType?: "morning" | "night" | "all";
  onRoutinePress?: (routine: RoutineEntry) => void;
  showActions?: boolean;
  refreshTrigger?: number; // External trigger for refresh
}

/**
 * Reusable component for displaying a list of routine entries
 * Supports filtering, completion toggling, and deletion
 */
const RoutineList: React.FC<RoutineListProps> = ({
  filterDate,
  filterType = "all",
  onRoutinePress,
  showActions = true,
  refreshTrigger = 0,
}) => {
  // State management
  const [routines, setRoutines] = useState<RoutineEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  /**
   * Load routines from storage with applied filters
   */
  const loadRoutines = async () => {
    try {
      setLoading(true);
      const allRoutines = await getRoutineEntries();

      // Apply filters
      let filteredRoutines = allRoutines;

      // Filter by date if provided
      if (filterDate) {
        filteredRoutines = filteredRoutines.filter(
          (routine) => routine.date === filterDate
        );
      }

      // Filter by type if not 'all'
      if (filterType !== "all") {
        filteredRoutines = filteredRoutines.filter(
          (routine) => routine.type === filterType
        );
      }

      // Sort by date (newest first) and then by creation time
      filteredRoutines.sort((a, b) => {
        const dateComparison = b.date.localeCompare(a.date);
        if (dateComparison !== 0) return dateComparison;
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });

      setRoutines(filteredRoutines);
    } catch (error) {
      console.error("Error loading routines:", error);
      Alert.alert("Error", "Failed to load routines");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle pull-to-refresh
   */
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadRoutines();
    setRefreshing(false);
  };

  /**
   * Toggle routine completion status
   */
  const handleToggleCompletion = async (routine: RoutineEntry) => {
    try {
      await updateRoutineCompletion(routine.id, !routine.completed);
      await loadRoutines(); // Refresh list
    } catch (error) {
      console.error("Error toggling routine completion:", error);
      Alert.alert("Error", "Failed to update routine status");
    }
  };

  /**
   * Handle routine deletion with confirmation
   */
  const handleDeleteRoutine = (routine: RoutineEntry) => {
    Alert.alert(
      "Delete Routine",
      "Are you sure you want to delete this routine?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteRoutineEntry(routine.id);
              await loadRoutines(); // Refresh list
            } catch (error) {
              console.error("Error deleting routine:", error);
              Alert.alert("Error", "Failed to delete routine");
            }
          },
        },
      ]
    );
  };

  /**
   * Format date for display
   */
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (dateString === today.toISOString().split("T")[0]) {
      return "Today";
    } else if (dateString === yesterday.toISOString().split("T")[0]) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString();
    }
  };

  /**
   * Get icon and color based on routine type
   */
  const getRoutineTypeInfo = (type: "morning" | "night") => {
    return type === "morning"
      ? { icon: "sunny" as const, color: "#F59E0B" }
      : { icon: "moon" as const, color: "#8B5CF6" };
  };

  /**
   * Render individual routine item
   */
  const renderRoutineItem = ({ item }: { item: RoutineEntry }) => {
    const { icon, color } = getRoutineTypeInfo(item.type);

    return (
      <TouchableOpacity
        style={[
          styles.routineItem,
          item.completed && styles.routineItemCompleted,
        ]}
        onPress={() => onRoutinePress?.(item)}
        activeOpacity={0.7}
      >
        {/* Left section with icon and content */}
        <View style={styles.routineContent}>
          <View
            style={[styles.iconContainer, { backgroundColor: `${color}20` }]}
          >
            <Ionicons name={icon} size={20} color={color} />
          </View>

          <View style={styles.textContainer}>
            <View style={styles.headerRow}>
              <Text style={styles.routineType}>
                {item.type === "morning"
                  ? "Morning Routine"
                  : "Evening Routine"}
              </Text>
              <Text style={styles.routineDate}>{formatDate(item.date)}</Text>
            </View>

            <Text
              style={[
                styles.routineText,
                item.completed && styles.routineTextCompleted,
              ]}
              numberOfLines={3}
            >
              {item.content}
            </Text>
          </View>
        </View>

        {/* Right section with actions */}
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
                size={24}
                color={item.completed ? "#10B981" : "#9CA3AF"}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDeleteRoutine(item)}
            >
              <Ionicons name="trash-outline" size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
        )}

        {/* Completion indicator */}
        {item.completed && (
          <View
            style={[styles.completedIndicator, { backgroundColor: color }]}
          />
        )}
      </TouchableOpacity>
    );
  };

  /**
   * Render empty state
   */
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="calendar-outline" size={64} color="#9CA3AF" />
      <Text style={styles.emptyTitle}>No Routines Found</Text>
      <Text style={styles.emptyDescription}>
        {filterDate
          ? `No routines found for ${formatDate(filterDate)}`
          : "Start by adding your first routine!"}
      </Text>
    </View>
  );

  // Load routines on component mount and when filters change
  useEffect(() => {
    loadRoutines();
  }, [filterDate, filterType, refreshTrigger]);

  return (
    <View style={styles.container}>
      <FlatList
        data={routines}
        renderItem={renderRoutineItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={!loading ? renderEmptyState : null}
        contentContainerStyle={
          routines.length === 0 ? styles.emptyList : undefined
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
  routineItem: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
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
  routineItemCompleted: {
    opacity: 0.7,
  },
  routineContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  routineType: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
  },
  routineDate: {
    fontSize: 12,
    color: "#6B7280",
  },
  routineText: {
    fontSize: 14,
    color: "#4B5563",
    lineHeight: 20,
  },
  routineTextCompleted: {
    textDecorationLine: "line-through",
    color: "#9CA3AF",
  },
  actionsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 12,
  },
  toggleButton: {
    padding: 8,
    marginRight: 4,
  },
  toggleButtonCompleted: {
    // Add any specific styling for completed toggle
  },
  deleteButton: {
    padding: 8,
  },
  completedIndicator: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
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

export default RoutineList;
