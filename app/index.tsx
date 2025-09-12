import { useRouter } from "expo-router";
import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import PinPad from "@/components/PinPad";
import { getRandomItem } from "@/utils/rondomPicker";
import motivationsData from "../data/motivation.json";

const WelcomeScreen = () => {
  const [motivationSMS, setMotivationSMS] = React.useState("");
  const [pin, setPin] = React.useState("");
  const route = useRouter();

  React.useEffect(() => {
    const motivation = getRandomItem<string>(motivationsData.motivations);
    if (motivation) setMotivationSMS(motivation);
  }, []);

  const onLoginHandler = (enteredPin: string) => {
    route.replace("/(tabs)/Dashboard");
  };

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/icon.png")}
        style={{ width: 100, height: 100 }}
      />
      <View>
        <Text style={styles.subtitle}>{motivationSMS}</Text>
      </View>
      <View>
        <PinPad pin={pin} setPin={setPin} onEnter={onLoginHandler} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-evenly",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 24,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 32,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#007BFF",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  inputContainer: {
    margin: 16,
  },
  input: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    fontSize: 16,
    // Shadow for iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    // Shadow for Android
    elevation: 5,
  },
});

export default WelcomeScreen;
