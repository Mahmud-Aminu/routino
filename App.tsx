import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";

// Import screens
import Dashboard from "./screens/Dashboard";
import RoutineScreen from "./screens/RoutineScreen";
import TasksScreen from "./screens/TasksScreen";
import ProfileScreen from "./screens/ProfileScreen";
import WelcomeScreen from "./screens/WelcomeScreen";
import PasswordLoginScreen from "./screens/PasswordLoginScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === "Dashboard") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "Routines") {
            iconName = focused ? "repeat" : "repeat-outline";
          } else if (route.name === "Tasks") {
            iconName = focused
              ? "checkmark-circle"
              : "checkmark-circle-outline";
          } else if (route.name === "Profile") {
            iconName = focused ? "person" : "person-outline";
          } else {
            iconName = "help-outline";
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#3B82F6",
        tabBarInactiveTintColor: "gray",
        tabBarStyle: {
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerStyle: {
          backgroundColor: "#3B82F6",
        },
        headerTintColor: "white",
        headerTitleStyle: {
          fontWeight: "bold",
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={Dashboard}
        options={{ title: "Dashboard" }}
      />
      <Tab.Screen
        name="Routines"
        component={RoutineScreen}
        options={{ title: "Routines" }}
      />
      <Tab.Screen
        name="Tasks"
        component={TasksScreen}
        options={{ title: "Tasks" }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "Profile" }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [screen, setScreen] = React.useState<"welcome" | "login" | "main">(
    "welcome"
  );
  const [loginError, setLoginError] = React.useState<string | undefined>(
    undefined
  );

  const handleStart = () => setScreen("login");
  const handleLogin = (password: string) => {
    // Simple password check (replace with secure logic in production)
    if (password === "1234") {
      setScreen("main");
      setLoginError(undefined);
    } else {
      setLoginError("Incorrect password");
    }
  };

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {screen === "welcome" && (
          <Stack.Screen name="Welcome">
            {() => <WelcomeScreen onStart={handleStart} />}
          </Stack.Screen>
        )}
        {screen === "login" && (
          <Stack.Screen name="Login">
            {() => (
              <PasswordLoginScreen onLogin={handleLogin} error={loginError} />
            )}
          </Stack.Screen>
        )}
        {screen === "main" && <Stack.Screen name="Main" component={MainTabs} />}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
