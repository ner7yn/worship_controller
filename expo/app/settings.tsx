import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { useOSC } from "../hooks/useOSC";

const COLORS = {
  bg: "#0a0a0f",
  surface: "#14141e",
  surfaceHigh: "#1e1e2e",
  border: "#2a2a3e",
  accent: "#7c6af7",
  green: "#4ade80",
  red: "#f87171",
  text: "#e8e8f0",
  textDim: "#8888aa",
};

export default function SettingsScreen() {
  const { hostIP, setHostIP } = useOSC();
  const [inputIP, setInputIP] = useState(hostIP);

  function validateIP(ip: string) {
    const parts = ip.split(".");
    if (parts.length !== 4) return false;
    return parts.every((p) => {
      const n = parseInt(p, 10);
      return !isNaN(n) && n >= 0 && n <= 255;
    });
  }

  function handleSave() {
    if (!validateIP(inputIP)) {
      Alert.alert("Invalid IP", "Please enter a valid IPv4 address (e.g. 192.168.1.100)");
      return;
    }
    setHostIP(inputIP);
    Alert.alert("Saved", "Host IP updated. Reconnecting…", [
      { text: "OK", onPress: () => router.back() },
    ]);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>ABLETON HOST IP</Text>
        <Text style={styles.helpText}>
          Enter the IP address of the Mac or PC running Ableton Live. Both devices must be on the same Wi-Fi network.
        </Text>
        <TextInput
          style={styles.input}
          value={inputIP}
          onChangeText={setInputIP}
          placeholder="192.168.1.100"
          placeholderTextColor={COLORS.textDim}
          keyboardType="numbers-and-punctuation"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Save & Reconnect</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>PORTS (FIXED)</Text>
        <View style={styles.portRow}>
          <View style={styles.portItem}>
            <Text style={styles.portLabel}>App listens on</Text>
            <Text style={styles.portValue}>UDP :9001</Text>
          </View>
          <View style={styles.portItem}>
            <Text style={styles.portLabel}>Max listens on</Text>
            <Text style={styles.portValue}>UDP :9000</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>WCP PROTOCOL</Text>
        <Text style={styles.helpText}>
          WorshipControl Protocol v1 — JSON over OSC/UDP.{"\n"}
          All messages are exchanged as /wcp/* OSC addresses with a JSON string payload.
        </Text>
        <View style={styles.codeBlock}>
          <Text style={styles.code}>{`/wcp/hello          → announce
/wcp/state  ← JSON  → Ableton state
/wcp/goto   → name  → jump to locator
/wcp/transport → play|stop
/wcp/command → { action, sections }`}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>MAX FOR LIVE SETUP</Text>
        <Text style={styles.helpText}>
          1. Copy the <Text style={styles.mono}>max/</Text> folder to your Max packages folder.{"\n"}
          2. In Max, run <Text style={styles.mono}>npm install</Text> inside the <Text style={styles.mono}>max/</Text> folder.{"\n"}
          3. Drag <Text style={styles.mono}>WorshipControl.maxpat</Text> into any Ableton track.{"\n"}
          4. Set the Phone IP param in the device to this phone's IP.{"\n"}
          5. Open this app and tap ↻ to connect.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>ABOUT</Text>
        <Text style={styles.helpText}>
          WorshipControl v1.0.0{"\n"}
          Open-source. MIT License.{"\n"}
          github.com/your-org/worship-control
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 40 },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardLabel: {
    color: COLORS.textDim,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  helpText: {
    color: COLORS.textDim,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 12,
  },
  input: {
    backgroundColor: COLORS.surfaceHigh,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS.text,
    fontSize: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    fontFamily: "monospace",
  },
  saveBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  saveBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  portRow: { flexDirection: "row", gap: 10 },
  portItem: {
    flex: 1,
    backgroundColor: COLORS.surfaceHigh,
    borderRadius: 10,
    padding: 12,
  },
  portLabel: { color: COLORS.textDim, fontSize: 11, marginBottom: 4 },
  portValue: { color: COLORS.text, fontSize: 16, fontWeight: "700", fontFamily: "monospace" },

  codeBlock: {
    backgroundColor: COLORS.bg,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  code: { color: COLORS.green, fontSize: 12, fontFamily: "monospace", lineHeight: 20 },
  mono: { fontFamily: "monospace", color: COLORS.text },
});
