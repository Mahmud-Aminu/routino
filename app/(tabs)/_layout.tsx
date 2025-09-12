import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <Tabs
      screenOptions={({ route, navigation }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: React.ComponentProps<typeof Ionicons>["name"];
          if (route.name === "Dashboard") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "Routine") {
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
        tabBarSafeAreaInsets: { bottom: bottomInset },
        tabBarStyle: {
          paddingBottom: bottomInset,
          paddingTop: 6,
          height: 56 + bottomInset,
        },
        // show a top header with a settings icon
        headerShown: true,
        headerRight: () => (
          <View style={{ marginRight: 12 }}>
            <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
              <Ionicons name="settings-outline" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
        ),
        headerStyle: {
          backgroundColor: "#3B82F6",
        },
        headerTintColor: "white",
        headerTitleStyle: {
          fontWeight: "bold",
        },
      })}
    >
      {/* Explicit tab order */}
      <Tabs.Screen name="Dashboard" options={{ title: "Home" }} />
      <Tabs.Screen name="Routine" options={{ title: "Routines" }} />
      <Tabs.Screen name="Tasks" options={{ title: "Tasks" }} />
      <Tabs.Screen name="Profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
