import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

// Define props interface for type safety
interface DashboardCardProps {
  title: string;
  subtitle?: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  color?: string;
  onPress?: () => void;
  completed?: boolean;
  onToggleComplete?: () => void;
  showProgress?: boolean;
  progressValue?: number;
}

/**
 * Reusable dashboard card component for displaying key metrics and actions
 * Used throughout the dashboard to show routines, tasks, and statistics
 */
const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  subtitle,
  value,
  icon,
  color = "#3B82F6",
  onPress,
  completed = false,
  onToggleComplete,
  showProgress = false,
  progressValue = 0,
}) => {
  return (
    <TouchableOpacity
      style={[styles.card, onPress && styles.pressableCard]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      {/* Header section with icon and title */}
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
          <Ionicons name={icon} size={24} color={color} />
        </View>

        <View style={styles.titleContainer}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        <View style={styles.valueContainer}>
          {value && <Text style={styles.value}>{value}</Text>}
        </View>
        {/* Toggle button for completion status */}
        {onToggleComplete && (
          <TouchableOpacity
            style={[
              styles.toggleButton,
              completed && styles.toggleButtonCompleted,
            ]}
            onPress={onToggleComplete}
          >
            <Ionicons
              name={completed ? "checkmark" : "ellipse-outline"}
              size={20}
              color={completed ? "#fff" : "#9CA3AF"}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Completion indicator stripe */}
      {completed && (
        <View style={[styles.completedIndicator, { backgroundColor: color }]} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
    marginHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    position: "relative",
    overflow: "hidden",
  },
  pressableCard: {
    // Add visual feedback for pressable cards
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
  },
  toggleButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  toggleButtonCompleted: {
    backgroundColor: "#10B981",
    borderColor: "#10B981",
  },
  valueContainer: {
    alignItems: "flex-start",
  },
  value: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 8,
  },
  completedValue: {
    textDecorationLine: "line-through",
    color: "#6B7280",
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  progressBackground: {
    flex: 1,
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    marginRight: 8,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
    minWidth: 2,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
    minWidth: 35,
    textAlign: "right",
  },
  completedIndicator: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
});

export default DashboardCard;
