import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { getRoutineEntries } from "./routineStorage";
import { getTaskEntries } from "./taskStorage";
import { getUserProfile } from "./profileStorage";

// Define the structure of exported data
export interface ExportedData {
  exportDate: string;
  version: string;
  profile: any;
  routines: any[];
  tasks: any[];
  statistics: {
    totalRoutines: number;
    totalTasks: number;
    completedRoutines: number;
    completedTasks: number;
  };
}

/**
 * Collect all app data for export
 * @returns Complete data object ready for export
 */
export const collectExportData = async (): Promise<ExportedData> => {
  try {
    // Get all data from storage
    const profile = await getUserProfile();
    const routines = await getRoutineEntries();
    const tasks = await getTaskEntries();

    // Calculate statistics
    const completedRoutines = routines.filter((r) => r.completed).length;
    const completedTasks = tasks.filter((t) => t.completed).length;

    const exportData: ExportedData = {
      exportDate: new Date().toISOString(),
      version: "1.0.0",
      profile: {
        ...profile,
        // Remove sensitive data if needed
      },
      routines,
      tasks,
      statistics: {
        totalRoutines: routines.length,
        totalTasks: tasks.length,
        completedRoutines,
        completedTasks,
      },
    };

    return exportData;
  } catch (error) {
    console.error("Error collecting export data:", error);
    throw error;
  }
};

/**
 * Export data as JSON file and share it
 * @param filename - Optional custom filename (without extension)
 * @returns Success status
 */
export const exportDataAsJSON = async (filename?: string): Promise<boolean> => {
  try {
    // Collect all data
    const exportData = await collectExportData();

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    const defaultFilename = `daily_routine_backup_${timestamp}`;
    const finalFilename = `${filename || defaultFilename}.json`;

    // Convert data to JSON string
    const jsonData = JSON.stringify(exportData, null, 2);

    // Define file path in the document directory
    const filePath = `${FileSystem.documentDirectory}${finalFilename}`;

    // Write file to device storage
    await FileSystem.writeAsStringAsync(filePath, jsonData, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    // Check if sharing is available on the device
    const isAvailable = await Sharing.isAvailableAsync();

    if (isAvailable) {
      // Share the file
      await Sharing.shareAsync(filePath, {
        mimeType: "application/json",
        dialogTitle: "Export Daily Routine Data",
        UTI: "public.json",
      });
    } else {
      console.log("Sharing is not available on this platform");
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error exporting data as JSON:", error);
    throw error;
  }
};

/**
 * Export data as CSV format for spreadsheet applications
 * @returns Success status
 */
export const exportDataAsCSV = async (): Promise<boolean> => {
  try {
    const routines = await getRoutineEntries();
    const tasks = await getTaskEntries();

    // Generate CSV content for routines
    const routineHeaders = "Type,Date,Content,Completed,Created At\n";
    const routineRows = routines
      .map(
        (r) =>
          `"${r.type}","${r.date}","${r.content}","${r.completed}","${r.createdAt}"`
      )
      .join("\n");
    const routineCSV = routineHeaders + routineRows;

    // Generate CSV content for tasks
    const taskHeaders =
      "Title,Description,Start Date,End Date,Frequency,Priority,Completed,Created At\n";
    const taskRows = tasks
      .map(
        (t) =>
          `"${t.title}","${t.description || ""}","${t.startDate}","${
            t.endDate
          }","${t.frequency}","${t.priority}","${t.completed}","${t.createdAt}"`
      )
      .join("\n");
    const taskCSV = taskHeaders + taskRows;

    // Combine both CSV files
    const combinedCSV = `ROUTINES\n${routineCSV}\n\nTASKS\n${taskCSV}`;

    const timestamp = new Date().toISOString().split("T")[0];
    const filename = `daily_routine_data_${timestamp}.csv`;
    const filePath = `${FileSystem.documentDirectory}${filename}`;

    await FileSystem.writeAsStringAsync(filePath, combinedCSV, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(filePath, {
        mimeType: "text/csv",
        dialogTitle: "Export Daily Routine Data as CSV",
      });
    }

    return true;
  } catch (error) {
    console.error("Error exporting data as CSV:", error);
    throw error;
  }
};

/**
 * Get export statistics for display
 * @returns Statistics object
 */
export const getExportStatistics = async () => {
  try {
    const exportData = await collectExportData();
    return exportData.statistics;
  } catch (error) {
    console.error("Error getting export statistics:", error);
    return {
      totalRoutines: 0,
      totalTasks: 0,
      completedRoutines: 0,
      completedTasks: 0,
    };
  }
};

/**
 * Validate exported data structure
 * @param data - Data to validate
 * @returns Boolean indicating if data is valid
 */
export const validateExportData = (data: any): boolean => {
  try {
    return (
      data &&
      typeof data === "object" &&
      data.exportDate &&
      data.version &&
      data.profile &&
      Array.isArray(data.routines) &&
      Array.isArray(data.tasks) &&
      data.statistics
    );
  } catch (error) {
    console.error("Error validating export data:", error);
    return false;
  }
};
