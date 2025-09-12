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
import { saveRoutineEntry } from "../storage/routineStorage";

// Define props interface
interface RoutineFormProps {
  onSubmit?: () => void;
  onCancel?: () => void;
  initialData?: {
    type: "morning" | "night";
    content: string;
    date: string;
  };
  isVisible: boolean;
}

/**
 * Form component for creating and editing routine entries
 * Handles both morning and evening routines with validation
 */
const RoutineForm: React.FC<RoutineFormProps> = ({
  onSubmit,
  onCancel,
  initialData,
  isVisible,
}) => {
  // Form state management
  const [routineType, setRoutineType] = useState<"morning" | "night">(
    initialData?.type || "morning"
  );
  const [content, setContent] = useState(initialData?.content || "");
  const [date, setDate] = useState(
    initialData?.date || new Date().toISOString().split("T")[0]
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Don't render if not visible
  if (!isVisible) return null;

  /**
   * Handle form submission with validation
   */
  const handleSubmit = async () => {
    // Validate form data
    if (!content.trim()) {
      Alert.alert("Validation Error", "Please enter routine content.");
      return;
    }

    if (!date) {
      Alert.alert("Validation Error", "Please select a date.");
      return;
    }

    try {
      setIsSubmitting(true);

      // Save the routine entry
      await saveRoutineEntry({
        type: routineType,
        content: content.trim(),
        date: date,
        completed: false,
      });

      // Reset form
      setContent("");
      setDate(new Date().toISOString().split("T")[0]);

      // Show success message
      Alert.alert("Success", "Routine added successfully!");

      // Call onSubmit callback
      onSubmit?.();
    } catch (error) {
      console.error("Error saving routine:", error);
      Alert.alert("Error", "Failed to save routine. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handle form cancellation
   */
  const handleCancel = () => {
    // Reset form to initial state
    setContent(initialData?.content || "");
    setDate(initialData?.date || new Date().toISOString().split("T")[0]);
    setRoutineType(initialData?.type || "morning");

    onCancel?.();
  };

  /**
   * Format date for display
   */
  const formatDateForInput = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>
            {initialData ? "Edit Routine" : "Add New Routine"}
          </Text>
          <TouchableOpacity onPress={handleCancel} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Routine Type Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>Routine Type</Text>
          <View style={styles.typeContainer}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                routineType === "morning" && styles.typeButtonActive,
              ]}
              onPress={() => setRoutineType("morning")}
            >
              <Ionicons
                name="sunny"
                size={20}
                color={routineType === "morning" ? "#fff" : "#F59E0B"}
              />
              <Text
                style={[
                  styles.typeButtonText,
                  routineType === "morning" && styles.typeButtonTextActive,
                ]}
              >
                Morning
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.typeButton,
                routineType === "night" && styles.typeButtonActive,
              ]}
              onPress={() => setRoutineType("night")}
            >
              <Ionicons
                name="moon"
                size={20}
                color={routineType === "night" ? "#fff" : "#8B5CF6"}
              />
              <Text
                style={[
                  styles.typeButtonText,
                  routineType === "night" && styles.typeButtonTextActive,
                ]}
              >
                Evening
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Date Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>Date</Text>
          <View style={styles.dateContainer}>
            <Ionicons name="calendar" size={20} color="#6B7280" />
            <Text style={styles.dateText}>{formatDateForInput(date)}</Text>
          </View>
          <Text style={styles.helper}>
            Routine will be created for {formatDateForInput(date)}
          </Text>
        </View>

        {/* Content Input */}
        <View style={styles.section}>
          <Text style={styles.label}>Routine Content</Text>
          <TextInput
            style={styles.textArea}
            value={content}
            onChangeText={setContent}
            placeholder={`Enter your ${routineType} routine activities...`}
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />
          <Text style={styles.helper}>
            Describe what activities you want to include in this routine
          </Text>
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
                ? "Update"
                : "Add Routine"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick Templates */}
        <View style={styles.section}>
          <Text style={styles.label}>Quick Templates</Text>
          <View style={styles.templateContainer}>
            <TouchableOpacity
              style={styles.templateButton}
              onPress={() =>
                setContent(
                  routineType === "morning"
                    ? "Wake up\nDrink water\nStretch\nMeditation\nPlan the day"
                    : "Review the day\nPlan tomorrow\nSkincare routine\nReading\nGratitude journal"
                )
              }
            >
              <Text style={styles.templateButtonText}>
                Use {routineType === "morning" ? "Morning" : "Evening"} Template
              </Text>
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
  typeContainer: {
    flexDirection: "row",
    gap: 12,
  },
  typeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
  },
  typeButtonActive: {
    backgroundColor: "#3B82F6",
    borderColor: "#3B82F6",
  },
  typeButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },
  typeButtonTextActive: {
    color: "#fff",
  },
  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  dateText: {
    marginLeft: 12,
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
    minHeight: 120,
  },
  helper: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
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
  templateContainer: {
    marginTop: 8,
  },
  templateButton: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },
  templateButtonText: {
    fontSize: 14,
    color: "#4B5563",
  },
});

export default RoutineForm;
