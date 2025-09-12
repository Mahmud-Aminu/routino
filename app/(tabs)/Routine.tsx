import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

// Import components
import RoutineForm from "@/components/RoutineForm";
import RoutineList from "@/components/RoutineList";

/**
 * Screen for managing routines (morning and evening)
 * Allows adding, viewing, and editing routine entries
 */
const RoutineScreen: React.FC = () => {
  // State management
  const [showForm, setShowForm] = useState(false);
  const [filterType, setFilterType] = useState<"all" | "morning" | "night">(
    "all"
  );
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  /**
   * Handle form submission
   */
  const handleFormSubmit = () => {
    setShowForm(false);
    setRefreshTrigger((prev) => prev + 1); // Trigger list refresh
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
  const getFilterButtonStyle = (type: "all" | "morning" | "night") => [
    styles.filterButton,
    filterType === type && styles.filterButtonActive,
  ];

  /**
   * Get filter button text style based on active state
   */
  const getFilterTextStyle = (type: "all" | "morning" | "night") => [
    styles.filterText,
    filterType === type && styles.filterTextActive,
  ];

  /**
   * Get icon and color for routine type
   */
  const getRoutineTypeInfo = (type: "morning" | "night") => {
    return type === "morning"
      ? { icon: "sunny" as const, color: "#F59E0B" }
      : { icon: "moon" as const, color: "#8B5CF6" };
  };

  return (
    <View style={styles.container}>
      {/* Header with filters and add button */}
      <View style={styles.header}>
        <View style={styles.filtersContainer}>
          <TouchableOpacity
            style={getFilterButtonStyle("all")}
            onPress={() => setFilterType("all")}
          >
            <Ionicons
              name="list"
              size={16}
              color={filterType === "all" ? "#fff" : "#6B7280"}
            />
            <Text style={getFilterTextStyle("all")}>All</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={getFilterButtonStyle("morning")}
            onPress={() => setFilterType("morning")}
          >
            <Ionicons
              name="sunny"
              size={16}
              color={filterType === "morning" ? "#fff" : "#F59E0B"}
            />
            <Text style={getFilterTextStyle("morning")}>Morning</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={getFilterButtonStyle("night")}
            onPress={() => setFilterType("night")}
          >
            <Ionicons
              name="moon"
              size={16}
              color={filterType === "night" ? "#fff" : "#8B5CF6"}
            />
            <Text style={getFilterTextStyle("night")}>Evening</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowForm(true)}
        >
          <Ionicons name="add" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: "#FEF3C7" }]}>
            <Ionicons name="sunny" size={20} color="#F59E0B" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statValue}>7</Text>
            <Text style={styles.statLabel}>Morning Routines</Text>
          </View>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: "#E0E7FF" }]}>
            <Ionicons name="moon" size={20} color="#8B5CF6" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statValue}>5</Text>
            <Text style={styles.statLabel}>Evening Routines</Text>
          </View>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: "#D1FAE5" }]}>
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statValue}>85%</Text>
            <Text style={styles.statLabel}>Completion</Text>
          </View>
        </View>
      </View>

      {/* Routine List */}
      <View style={styles.listContainer}>
        <RoutineList
          filterType={filterType}
          showActions={true}
          refreshTrigger={refreshTrigger}
          onRoutinePress={(routine) => {
            // Handle routine press - could navigate to edit screen
            console.log("Routine pressed:", routine.id);
          }}
        />
      </View>

      {/* Floating Action Button with Quick Actions */}
      <View style={styles.fabContainer}>
        <TouchableOpacity
          style={[styles.quickFab, { backgroundColor: "#F59E0B20" }]}
          onPress={() => {
            // Quick add morning routine
            setShowForm(true);
          }}
        >
          <Ionicons name="sunny" size={20} color="#F59E0B" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickFab, { backgroundColor: "#8B5CF620" }]}
          onPress={() => {
            // Quick add evening routine
            setShowForm(true);
          }}
        >
          <Ionicons name="moon" size={20} color="#8B5CF6" />
        </TouchableOpacity>
      </View>

      {/* Form Modal */}
      <Modal
        visible={showForm}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <RoutineForm
          isVisible={showForm}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      </Modal>

      {/* Empty State Overlay (shown when no routines exist) */}
      {/* This would be handled by the RoutineList component */}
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  filtersContainer: {
    flexDirection: "row",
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
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  statContent: {
    flex: 1,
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
  },
  listContainer: {
    flex: 1,
    marginTop: 8,
  },
  fabContainer: {
    position: "absolute",
    right: 16,
    bottom: 20,
    alignItems: "center",
    gap: 12,
  },
  quickFab: {
    width: 48,
    height: 48,
    borderRadius: 24,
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

export default RoutineScreen;
