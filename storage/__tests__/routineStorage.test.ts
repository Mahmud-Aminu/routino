import { Routine } from "../../types";
import {
  deleteRoutineEntry,
  getRoutineEntries,
  saveRoutineEntry,
} from "../routineStorage";

describe("Routine Storage", () => {
  it("should save and retrieve a routine", async () => {
    const routine: Routine = {
      name: "Test Routine",
      type: "morning",
      completed: false,
      content: "Test content",
      date: new Date().toISOString().split("T")[0],
    };
    await saveRoutineEntry(routine);
    const routines = await getRoutineEntries();
    expect(routines.some((r) => r.id === "test-id")).toBe(true);
    await deleteRoutineEntry("test-id");
  });
});
