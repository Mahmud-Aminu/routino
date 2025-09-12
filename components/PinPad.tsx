import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface PinPadProps {
  pin: string;
  setPin: (pin: string) => void;
  maxLength?: number;
  onEnter?: (pin: string) => void;
}

const PinPad: React.FC<PinPadProps> = ({
  pin,
  setPin,
  maxLength = 6,
  onEnter,
}) => {
  const handlePress = (value: string) => {
    if (value === "Clear") {
      setPin("");
    } else if (value === "Enter" && pin === "1234") {
      onEnter && onEnter(pin);
    } else {
      if (pin.length < maxLength) setPin(pin + value);
    }
  };

  const renderButton = (value: string) => (
    <TouchableOpacity
      key={value}
      style={styles.button}
      onPress={() => handlePress(value)}
    >
      <Text style={styles.buttonText}>{value}</Text>
    </TouchableOpacity>
  );

  const buttons = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    ["Clear", "0", "Enter"],
  ];

  return (
    <View style={styles.container}>
      {/* PIN display */}
      <View style={styles.pinContainer}>
        <Text style={styles.pinText}>{"*".repeat(pin.length)}</Text>
      </View>

      {/* Buttons */}
      {buttons.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((btn) => renderButton(btn))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
  },
  pinContainer: {
    backgroundColor: "#fff",
    width: "80%",
    padding: 10,
    borderRadius: 12,
    marginBottom: 40,
    alignItems: "center",
    // Shadow for iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    // Shadow for Android
    elevation: 5,
  },
  pinText: {
    fontSize: 32,
    letterSpacing: 12,
  },
  row: {
    flexDirection: "row",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#fff",
    width: 60,
    height: 60,
    marginHorizontal: 10,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    // Shadow for iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    // Shadow for Android
    elevation: 5,
  },
  buttonText: {
    fontSize: 24,
    fontWeight: "bold",
  },
});

export default PinPad;
