import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { saveTaskEntry, TaskEntry } from "../storage/taskStorage";

// Define props interface
interface TaskFormProps {
  onSubmit?: (newTask: TaskEntry) => void;
  onCancel?: () => void;
  initialData?: Partial<TaskEntry>;
  isVisible: boolean;
}

/**
 * Form component for creating and editing task entries
 * Supports daily, weekly, and monthly recurring tasks with priority levels
 */
const TaskForm: React.FC<TaskFormProps> = ({
  onSubmit,
  onCancel,
  initialData,
  isVisible,
}) => {
  // Form state management
  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(
    initialData?.description || ""
  );
  const [startDate, setStartDate] = useState(
    initialData?.startDate || new Date().toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState(
    initialData?.endDate ||
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0]
  );
  const [frequency, setFrequency] = useState<"daily" | "weekly" | "monthly">(
    initialData?.frequency || "daily"
  );
  const [priority, setPriority] = useState<"low" | "medium" | "high">(
    initialData?.priority || "medium"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Don't render if not visible
  if (!isVisible) return null;

  /**
   * Handle form submission with validation
   */
  const handleSubmit = async () => {
    // Validate form data
    if (!title.trim()) {
      Alert.alert("Validation Error", "Please enter a task title.");
      return;
    }

    if (!startDate || !endDate) {
      Alert.alert("Validation Error", "Please select start and end dates.");
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      Alert.alert("Validation Error", "End date must be after start date.");
      return;
    }

    try {
      setIsSubmitting(true);

      // Save the task entry
      await saveTaskEntry({
        title: title.trim(),
        description: description.trim(),
        startDate,
        endDate,
        frequency,
        priority,
        completed: false,
      });

      // Reset form
      resetForm();

      // Show success message
      Alert.alert("Success", "Task added successfully!");

      // Call onSubmit callback
      if (onSubmit) {
        onSubmit({
          title: title.trim(),
          description: description.trim(),
          startDate,
          endDate,
          frequency,
          priority,
          completed: false,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error("Error saving task:", error);
      Alert.alert("Error", "Failed to save task. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Reset form to initial state
   */
  const resetForm = () => {
    setTitle("");
    setDescription("");
    setStartDate(new Date().toISOString().split("T")[0]);
    setEndDate(
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0]
    );
    setFrequency("daily");
    setPriority("medium");
  };

  /**
   * Handle form cancellation
   */
  const handleCancel = () => {
    // Reset form to initial state or provided data
    setTitle(initialData?.title || "");
    setDescription(initialData?.description || "");
    setStartDate(
      initialData?.startDate || new Date().toISOString().split("T")[0]
    );
    setEndDate(
      initialData?.endDate ||
        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0]
    );
    setFrequency(initialData?.frequency || "daily");
    setPriority(initialData?.priority || "medium");

    onCancel?.();
  };

  /**
   * Get frequency info for display
   */
  const getFrequencyInfo = (freq: string) => {
    switch (freq) {
      case "daily":
        return { icon: "repeat", color: "#10B981", label: "Daily" };
      case "weekly":
        return { icon: "calendar", color: "#3B82F6", label: "Weekly" };
      case "monthly":
        return { icon: "calendar-outline", color: "#8B5CF6", label: "Monthly" };
      default:
        return { icon: "repeat", color: "#6B7280", label: "Daily" };
    }
  };

  /**
   * Get priority info for display
   */
  const getPriorityInfo = (prio: string) => {
    switch (prio) {
      case "low":
        return { icon: "arrow-down", color: "#10B981", label: "Low" };
      case "medium":
        return { icon: "remove", color: "#F59E0B", label: "Medium" };
      case "high":
        return { icon: "arrow-up", color: "#EF4444", label: "High" };
      default:
        return { icon: "remove", color: "#F59E0B", label: "Medium" };
    }
  };

  /**
   * Format date for display
   */
  const formatDateForDisplay = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>
            {initialData ? "Edit Task" : "Add New Task"}
          </Text>
          <TouchableOpacity onPress={handleCancel} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Task Title */}
        <View style={styles.section}>
          <Text style={styles.label}>Task Title *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Enter task title..."
            placeholderTextColor="#9CA3AF"
            maxLength={100}
          />
        </View>

        {/* Task Description */}
        <View style={styles.section}>
          <Text style={styles.label}>Description (Optional)</Text>
          <TextInput
            style={styles.textArea}
            value={description}
            onChangeText={setDescription}
            placeholder="Add task description or notes..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            maxLength={500}
          />
        </View>

        {/* Date Range */}
        <View style={styles.section}>
          <Text style={styles.label}>Date Range</Text>
          <View style={styles.dateRow}>
            <View style={styles.dateContainer}>
              <Text style={styles.dateLabel}>Start Date</Text>
              <View style={styles.dateInput}>
                <Ionicons name="calendar" size={16} color="#6B7280" />
                <Text style={styles.dateText}>
                  {formatDateForDisplay(startDate)}
                </Text>
              </View>
            </View>

            <View style={styles.dateContainer}>
              <Text style={styles.dateLabel}>End Date</Text>
              <View style={styles.dateInput}>
                <Ionicons name="calendar" size={16} color="#6B7280" />
                <Text style={styles.dateText}>
                  {formatDateForDisplay(endDate)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Frequency Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>Frequency</Text>
          <View style={styles.optionsContainer}>
            {(["daily", "weekly", "monthly"] as const).map((freq) => {
              const { icon, color, label } = getFrequencyInfo(freq);
              return (
                <TouchableOpacity
                  key={freq}
                  style={[
                    styles.optionButton,
                    frequency === freq && styles.optionButtonActive,
                  ]}
                  onPress={() => setFrequency(freq)}
                >
                  <Ionicons
                    name={icon as any}
                    size={18}
                    color={frequency === freq ? "#fff" : color}
                  />
                  <Text
                    style={[
                      styles.optionText,
                      frequency === freq && styles.optionTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Priority Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>Priority</Text>
          <View style={styles.optionsContainer}>
            {(["low", "medium", "high"] as const).map((prio) => {
              const { icon, color, label } = getPriorityInfo(prio);
              return (
                <TouchableOpacity
                  key={prio}
                  style={[
                    styles.optionButton,
                    priority === prio && styles.optionButtonActive,
                  ]}
                  onPress={() => setPriority(prio)}
                >
                  <Ionicons
                    name={icon as any}
                    size={18}
                    color={priority === prio ? "#fff" : color}
                  />
                  <Text
                    style={[
                      styles.optionText,
                      priority === prio && styles.optionTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancel}
            disabled={isSubmitting}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.submitButton,
              isSubmitting && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting
                ? "Saving..."
                : initialData
                ? "Update Task"
                : "Add Task"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick Templates */}
        <View style={styles.section}>
          <Text style={styles.label}>Quick Templates</Text>
          <View style={styles.templateGrid}>
            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => {
                setTitle("Daily Exercise");
                setDescription("30 minutes of physical activity");
                setFrequency("daily");
                setPriority("high");
              }}
            >
              <Ionicons name="fitness" size={20} color="#10B981" />
              <Text style={styles.templateText}>Exercise</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => {
                setTitle("Read Books");
                setDescription("Read for at least 30 minutes");
                setFrequency("daily");
                setPriority("medium");
              }}
            >
              <Ionicons name="book" size={20} color="#3B82F6" />
              <Text style={styles.templateText}>Reading</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => {
                setTitle("Weekly Planning");
                setDescription("Plan goals and tasks for the upcoming week");
                setFrequency("weekly");
                setPriority("high");
              }}
            >
              <Ionicons name="calendar-outline" size={20} color="#8B5CF6" />
              <Text style={styles.templateText}>Planning</Text>
            </TouchableOpacity>
          </View>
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
  form: {
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1F2937",
  },
  closeButton: {
    padding: 8,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 16,
    fontSize: 16,
    color: "#374151",
  },
  textArea: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 16,
    fontSize: 16,
    color: "#374151",
    minHeight: 100,
  },
  dateRow: {
    flexDirection: "row",
    gap: 12,
  },
  dateContainer: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 4,
  },
  dateInput: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 12,
  },
  dateText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#374151",
  },
  optionsContainer: {
    flexDirection: "row",
    gap: 8,
  },
  optionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
  },
  optionButtonActive: {
    backgroundColor: "#3B82F6",
    borderColor: "#3B82F6",
  },
  optionText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  optionTextActive: {
    color: "#fff",
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6B7280",
  },
  submitButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#3B82F6",
    alignItems: "center",
  },
  submitButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  templateGrid: {
    flexDirection: "row",
    gap: 8,
  },
  templateButton: {
    flex: 1,
    alignItems: "center",
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
  },
  templateText: {
    marginTop: 4,
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
  },
});

export default TaskForm;
