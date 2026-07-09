import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  TextInput,
  Modal,
} from "react-native";
import { Link } from "expo-router";
import { useOSC } from "../hooks/useOSC";

const COLORS = {
  bg: "#0a0a0f",
  surface: "#14141e",
  surfaceHigh: "#1e1e2e",
  border: "#2a2a3e",
  accent: "#7c6af7",
  accentDim: "#3d3580",
  green: "#4ade80",
  red: "#f87171",
  amber: "#fbbf24",
  text: "#e8e8f0",
  textDim: "#8888aa",
};

export default function MainScreen() {
  const { wcpState, connected, hostIP, gotoSection, sendTransport, sendCommand, reconnect } = useOSC();
  const [sectionInput, setSectionInput] = useState("");
  const [queueModal, setQueueModal] = useState(false);
  const [queueText, setQueueText] = useState("");

  const song = wcpState?.song;
  const playback = wcpState?.playback;
  const section = wcpState?.section;

  function handleGoto() {
    if (!sectionInput.trim()) return;
    gotoSection(sectionInput.trim());
    setSectionInput("");
  }

  function handleQueue() {
    try {
      const sections = queueText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      if (sections.length === 0) return;
      sendCommand({ type: "command", action: "queue", sections });
      setQueueModal(false);
      setQueueText("");
    } catch {
      Alert.alert("Error", "Invalid queue format");
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Connection status */}
      <View style={styles.statusBar}>
        <View style={[styles.dot, { backgroundColor: connected ? COLORS.green : COLORS.red }]} />
        <Text style={styles.statusText}>
          {connected ? `Connected · ${hostIP}` : `Disconnected`}
        </Text>
        <TouchableOpacity onPress={reconnect} style={styles.reconnectBtn}>
          <Text style={styles.reconnectText}>↻</Text>
        </TouchableOpacity>
        <Link href="/settings" asChild>
          <TouchableOpacity style={styles.settingsBtn}>
            <Text style={styles.settingsBtnText}>⚙</Text>
          </TouchableOpacity>
        </Link>
      </View>

      {/* Song info */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>NOW PLAYING</Text>
        <Text style={styles.songName}>{song?.name || "—"}</Text>
        <View style={styles.row}>
          <View style={styles.pill}>
            <Text style={styles.pillLabel}>TEMPO</Text>
            <Text style={styles.pillValue}>{playback?.tempo ?? "—"}</Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillLabel}>BAR</Text>
            <Text style={styles.pillValue}>{playback?.bar ?? "—"}</Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillLabel}>BEAT</Text>
            <Text style={styles.pillValue}>{playback?.beat ?? "—"}</Text>
          </View>
        </View>
      </View>

      {/* Section info */}
      <View style={styles.sectionRow}>
        <View style={[styles.sectionCard, styles.sectionCurrent]}>
          <Text style={styles.sectionLabel}>CURRENT</Text>
          <Text style={styles.sectionName}>{section?.current || "—"}</Text>
        </View>
        <View style={styles.sectionArrow}>
          <Text style={styles.arrowText}>→</Text>
        </View>
        <View style={[styles.sectionCard, styles.sectionNext]}>
          <Text style={styles.sectionLabel}>NEXT</Text>
          <Text style={styles.sectionName}>{section?.next || "—"}</Text>
        </View>
      </View>

      {/* Transport */}
      <View style={styles.transportRow}>
        <TouchableOpacity
          style={[styles.transportBtn, styles.playBtn]}
          onPress={() => sendTransport("play")}
        >
          <Text style={styles.transportIcon}>▶</Text>
          <Text style={styles.transportLabel}>PLAY</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.transportBtn, styles.stopBtn]}
          onPress={() => sendTransport("stop")}
        >
          <Text style={styles.transportIcon}>■</Text>
          <Text style={styles.transportLabel}>STOP</Text>
        </TouchableOpacity>
      </View>

      {/* Go to section */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>JUMP TO SECTION</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Section name…"
            placeholderTextColor={COLORS.textDim}
            value={sectionInput}
            onChangeText={setSectionInput}
            onSubmitEditing={handleGoto}
            returnKeyType="go"
          />
          <TouchableOpacity style={styles.goBtn} onPress={handleGoto}>
            <Text style={styles.goBtnText}>GO</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick section buttons */}
      {section && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>QUICK JUMP</Text>
          <View style={styles.quickRow}>
            {["Intro", "Verse 1", "Pre-Chorus", "Chorus", "Verse 2", "Bridge", "Outro"].map((s) => (
              <TouchableOpacity
                key={s}
                style={[
                  styles.quickBtn,
                  section.current === s && styles.quickBtnActive,
                ]}
                onPress={() => gotoSection(s)}
              >
                <Text
                  style={[
                    styles.quickBtnText,
                    section.current === s && styles.quickBtnTextActive,
                  ]}
                >
                  {s}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Queue */}
      <TouchableOpacity style={styles.queueOpenBtn} onPress={() => setQueueModal(true)}>
        <Text style={styles.queueOpenText}>☰  Set Section Queue</Text>
      </TouchableOpacity>

      {/* Queue Modal */}
      <Modal visible={queueModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Section Queue</Text>
            <Text style={styles.modalSub}>One section per line</Text>
            <TextInput
              style={styles.textArea}
              multiline
              placeholder={"Verse 1\nChorus\nBridge\nChorus\nOutro"}
              placeholderTextColor={COLORS.textDim}
              value={queueText}
              onChangeText={setQueueText}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setQueueModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSend} onPress={handleQueue}>
                <Text style={styles.modalSendText}>Send Queue</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 40 },

  statusBar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  statusText: { flex: 1, color: COLORS.textDim, fontSize: 13 },
  reconnectBtn: { padding: 4 },
  reconnectText: { color: COLORS.accent, fontSize: 18 },
  settingsBtn: { padding: 4 },
  settingsBtnText: { color: COLORS.textDim, fontSize: 18 },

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
    marginBottom: 8,
  },
  songName: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 12,
  },
  row: { flexDirection: "row", gap: 8 },
  pill: {
    flex: 1,
    backgroundColor: COLORS.surfaceHigh,
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
  },
  pillLabel: { color: COLORS.textDim, fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  pillValue: { color: COLORS.text, fontSize: 20, fontWeight: "700", marginTop: 2 },

  sectionRow: { flexDirection: "row", alignItems: "center", marginBottom: 12, gap: 6 },
  sectionCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionCurrent: { backgroundColor: COLORS.accentDim, borderColor: COLORS.accent },
  sectionNext: { backgroundColor: COLORS.surface },
  sectionLabel: { color: COLORS.textDim, fontSize: 10, fontWeight: "700", letterSpacing: 1.5 },
  sectionName: { color: COLORS.text, fontSize: 18, fontWeight: "700", marginTop: 4 },
  sectionArrow: { alignItems: "center" },
  arrowText: { color: COLORS.textDim, fontSize: 20 },

  transportRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  transportBtn: {
    flex: 1,
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  playBtn: { backgroundColor: "#1a3a1a", borderWidth: 1, borderColor: COLORS.green },
  stopBtn: { backgroundColor: "#3a1a1a", borderWidth: 1, borderColor: COLORS.red },
  transportIcon: { color: COLORS.text, fontSize: 22 },
  transportLabel: { color: COLORS.textDim, fontSize: 11, fontWeight: "700", letterSpacing: 1 },

  inputRow: { flexDirection: "row", gap: 10 },
  input: {
    flex: 1,
    backgroundColor: COLORS.surfaceHigh,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: COLORS.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  goBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    paddingHorizontal: 18,
    justifyContent: "center",
  },
  goBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },

  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  quickBtn: {
    backgroundColor: COLORS.surfaceHigh,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickBtnActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  quickBtnText: { color: COLORS.textDim, fontSize: 13, fontWeight: "600" },
  quickBtnTextActive: { color: "#fff" },

  queueOpenBtn: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  queueOpenText: { color: COLORS.accent, fontSize: 16, fontWeight: "600" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: COLORS.surfaceHigh,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: { color: COLORS.text, fontSize: 20, fontWeight: "700", marginBottom: 4 },
  modalSub: { color: COLORS.textDim, fontSize: 13, marginBottom: 16 },
  textArea: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    color: COLORS.text,
    fontSize: 15,
    height: 180,
    textAlignVertical: "top",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalBtns: { flexDirection: "row", gap: 10, marginTop: 16 },
  modalCancel: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: COLORS.surface,
  },
  modalCancelText: { color: COLORS.textDim, fontWeight: "600" },
  modalSend: {
    flex: 2,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: COLORS.accent,
  },
  modalSendText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
