import { View, TextInput, Text, StyleSheet } from "react-native";
import { useEffect, useState } from "react";

export default function DebounceScreen() {
  const [value, setValue] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value);
    }, 500);

    return () => clearTimeout(timer);
  }, [value]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Debounce Input</Text>

      <TextInput
        placeholder="Type to search..."
        value={value}
        onChangeText={setValue}
        style={styles.input}
      />

      <View style={styles.resultBox}>
        <Text style={styles.label}>Debounced Value</Text>
        <Text style={styles.value}>
          {debounced || "Waiting for input..."}
        </Text>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    backgroundColor: "#f5f5f5",
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },

  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ddd",
  },

  resultBox: {
    marginTop: 30,
    padding: 20,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },

  label: {
    fontSize: 14,
    color: "#666",
    marginBottom: 6,
  },

  value: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
});
