# Daily Routine & Task Tracker

A React Native Expo app designed for managing daily routines and tasks with offline functionality, visual progress tracking, and customizable reminders. The app is modular, offline-first, and fully functional for personal productivity tracking.

## Features

1. **Dashboard**
   - Displays today’s morning and night routines with completion toggles.
   - Shows today’s tasks with toggles for marking them complete.
   - Visual representation of task completion percentage.
   - Tracks completed morning and night routines.

2. **Routine Management**
   - Separate management for morning and night routines.
   - Add, edit, or delete routines.
   - Toggle routines as completed.

3. **Task Management**
   - Add tasks with daily, weekly, or monthly recurrence.
   - Plan tasks up to 7 days in advance.
   - Mark tasks as completed.

4. **Profile Management**
   - Set user name and customize reminder times.
   - Schedule offline local notifications.

5. **Offline Local Notifications**
   - Daily reminders for routines and tasks.
   - Customizable notification times.

6. **Data Export**
   - Export all app data as a JSON file for backups or transfers.

7. **UI & Styling**
   - Clean, responsive interface using NativeWind (Tailwind for React Native).
   - Modular components for better organization.

8. **Offline-First Design**
   - Entire app works offline with local data storage.

## Project Structure

```
RoutineTasksApp
├── src
│   ├── components
│   │   ├── DashboardCard.tsx
│   │   ├── RoutineForm.tsx
│   │   ├── RoutineList.tsx
│   │   ├── TaskForm.tsx
│   │   └── TaskList.tsx
│   ├── screens
│   │   ├── Dashboard.tsx
│   │   ├── RoutineScreen.tsx
│   │   ├── TasksScreen.tsx
│   │   └── ProfileScreen.tsx
│   ├── storage
│   │   ├── routineStorage.ts
│   │   ├── taskStorage.ts
│   │   ├── profileStorage.ts
│   │   └── exportData.ts
│   ├── utils
│   │   └── notifications.ts
│   └── App.tsx
├── package.json
├── README.md
└── app.json
```

## Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd RoutineTasksApp
   ```

2. Install dependencies:
   ```bash
   npm install
   expo install
   ```

3. Run the app:
   ```bash
   expo start
   ```

## Usage

- **Dashboard**: View today’s routines, tasks, and completion percentages.
- **Routine Management**: Add/edit morning and night routines.
- **Task Management**: Add/edit daily/weekly/monthly tasks.
- **Profile Management**: Set name and reminder times.
- **Data Export**: Save all app data as JSON.

## Future Enhancements

- Push notifications for overdue tasks.
- Dark mode support.
- Sync across multiple devices via cloud storage.
- Gamification for streaks.