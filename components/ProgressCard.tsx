import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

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
  style?: StyleProp<ViewStyle>;
}

/**
 * Reusable dashboard card component for displaying key metrics and actions
 * Used throughout the dashboard to show routines, tasks, and statistics
 */
const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  subtitle,
  value,
  color = "#3B82F6",
  completed = false,
  showProgress = false,
  progressValue = 0,
}) => {
  return (
    <View style={[styles.card]}>
      {/* Header section with title (icon moves into progress circle when shown) */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{title}</Text>
        </View>
      </View>

      {/* Value display section */}
      <View style={styles.valueContainer}>
        {/* Circular progress for percentage values */}
        {showProgress && (
          <View style={styles.circularContainer}>
            <CircularProgress
              size={72}
              strokeWidth={6}
              progress={Math.min(Math.max(progressValue, 0), 100)}
              color={color}
            >
              <Text style={[styles.value, completed && styles.completedValue]}>
                {value}
              </Text>
            </CircularProgress>
          </View>
        )}
      </View>
      <View style={styles.subtContainer}>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
    marginHorizontal: 8,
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

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  titleContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 2,
  },
  subtContainer: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "flex-end",
    paddingTop: 10,
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "right",
  },
  valueContainer: {
    alignItems: "center",
    justifyContent: "center",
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
  circularContainer: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default DashboardCard;

// Simple circular progress using layered Views and rotation
const CircularProgress: React.FC<{
  size: number;
  strokeWidth: number;
  progress: number; // 0-100
  color: string;
  children?: React.ReactNode;
}> = ({ size, strokeWidth, progress, color, children }) => {
  const half = size / 2;
  const angle = (progress / 100) * 360;

  // For simplicity avoid complex SVGs: use two semicircles and rotate
  const leftRotation = angle > 180 ? 180 : angle;
  const rightRotation = angle > 180 ? angle - 180 : 0;

  // If progress is zero, render the stroke in gray
  const strokeColor = progress && progress > 0 ? color : "#D1D5DB"; // gray-300
  const contentColor = progress && progress > 0 ? color : "#9CA3AF"; // gray-400 for icon/text

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: half,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Background circle */}
      <View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: half,
          borderWidth: strokeWidth,
          borderColor: "#E5E7EB",
        }}
      />

      {/* Right semicircle */}
      <View
        style={{
          position: "absolute",
          width: size,
          height: size,
          transform: [{ rotate: `${rightRotation}deg` }],
        }}
      >
        <View
          style={{
            position: "absolute",
            top: 0,
            left: half,
            width: half,
            height: size,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              position: "absolute",
              left: -half,
              width: size,
              height: size,
              borderRadius: half,
              borderWidth: strokeWidth,
              borderColor: strokeColor,
            }}
          />
        </View>
      </View>

      {/* Left semicircle */}
      <View
        style={{
          position: "absolute",
          width: size,
          height: size,
          transform: [{ rotate: `${leftRotation}deg` }],
        }}
      >
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: half,
            height: size,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 0,
              width: size,
              height: size,
              borderRadius: half,
              borderWidth: strokeWidth,
              borderColor: strokeColor,
            }}
          />
        </View>
      </View>

      {/* Center children (icon) */}

      <View style={{ position: "absolute", alignItems: "center" }}>
        {/* If children is text or icon, color it gray when progress is 0 */}
        {children
          ? React.isValidElement(children)
            ? React.cloneElement(children as React.ReactElement, {
                color: (children as any).props?.color ?? contentColor,
                style: [
                  (children as any).props?.style,
                  {
                    color: (children as any).props?.color
                      ? undefined
                      : contentColor,
                  },
                ],
              })
            : children
          : null}
      </View>
    </View>
  );
};
