/**
 * useOSC.ts
 * Custom hook for OSC UDP communication with Max for Live
 * Uses react-native-udp for socket communication
 */

import { useEffect, useRef, useCallback, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface WCPState {
  version: number;
  type: "state";
  song: { name: string; index: number };
  playback: { playing: boolean; bar: number; beat: number; tempo: number };
  section: { current: string; next: string };
}

const STORAGE_KEY_IP = "@wcp_host_ip";
const DEFAULT_IP = "192.168.1.100";
const SEND_PORT = 9000;   // Max listens here
const RECV_PORT = 9001;   // We listen here

export function useOSC() {
  const socketRef = useRef<any>(null);
  const [hostIP, setHostIPState] = useState(DEFAULT_IP);
  const [connected, setConnected] = useState(false);
  const [wcpState, setWcpState] = useState<WCPState | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  // Load saved IP on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY_IP).then((val) => {
      if (val) setHostIPState(val);
    });
  }, []);

  // Build and open UDP socket
  useEffect(() => {
    let socket: any;
    try {
      // react-native-udp
      const dgram = require("react-native-udp");
      socket = dgram.createSocket({ type: "udp4", reusePort: true });
      socketRef.current = socket;

      socket.bind(RECV_PORT, () => {
        console.log("WCP: UDP socket bound on :" + RECV_PORT);
        setConnected(true);
        // Say hello to Max
        sendHello(socket, hostIP);
      });

      socket.on("message", (msg: Buffer) => {
        handleMessage(msg.toString());
      });

      socket.on("error", (err: Error) => {
        console.error("WCP socket error:", err.message);
        setLastError(err.message);
        setConnected(false);
      });
    } catch (e: any) {
      console.warn("UDP not available (probably web preview):", e.message);
    }

    return () => {
      try { socket?.close(); } catch (_) {}
    };
  }, [hostIP]);

  function sendHello(socket: any, ip: string) {
    sendOSC(socket, ip, "/wcp/hello", []);
  }

  function handleMessage(raw: string) {
    // We receive raw OSC, but for simplicity Max sends /wcp/state with JSON string
    // Try to extract JSON from the message
    try {
      // OSC messages are binary; in our setup Max packs JSON as a string arg
      // We parse from the raw buffer looking for the JSON part
      const jsonStart = raw.indexOf("{");
      if (jsonStart === -1) return;
      const jsonStr = raw.substring(jsonStart);
      const state: WCPState = JSON.parse(jsonStr);
      if (state.type === "state") {
        setWcpState(state);
        setConnected(true);
        setLastError(null);
      }
    } catch (_) {
      // Not a valid state message, ignore
    }
  }

  function sendOSC(socket: any, ip: string, address: string, args: any[]) {
    // Build a minimal OSC message (string address + string args)
    // For production, use a proper OSC library
    const payload = buildOSCString(address, args);
    socket?.send(payload, 0, payload.length, SEND_PORT, ip, (err: any) => {
      if (err) {
        setLastError("Send error: " + err.message);
        setConnected(false);
      }
    });
  }

  /**
   * Build a simple OSC message with one optional JSON string argument
   */
  function buildOSCString(address: string, args: string[]): Buffer {
    function padTo4(s: string): Buffer {
      const buf = Buffer.from(s + "\0", "utf8");
      const padded = Buffer.alloc(Math.ceil(buf.length / 4) * 4);
      buf.copy(padded);
      return padded;
    }

    const addrBuf = padTo4(address);
    const typeBuf = padTo4(args.length > 0 ? ",s" : ",");
    const parts = [addrBuf, typeBuf];
    for (const arg of args) {
      parts.push(padTo4(arg));
    }
    return Buffer.concat(parts);
  }

  // ---- Public API ----

  const gotoSection = useCallback((section: string) => {
    const s = socketRef.current;
    if (!s) return;
    sendOSC(s, hostIP, "/wcp/goto", [section]);
  }, [hostIP]);

  const sendCommand = useCallback((payload: object) => {
    const s = socketRef.current;
    if (!s) return;
    sendOSC(s, hostIP, "/wcp/command", [JSON.stringify(payload)]);
  }, [hostIP]);

  const sendTransport = useCallback((action: "play" | "stop") => {
    const s = socketRef.current;
    if (!s) return;
    sendOSC(s, hostIP, "/wcp/transport", [action]);
  }, [hostIP]);

  const setHostIP = useCallback((ip: string) => {
    setHostIPState(ip);
    AsyncStorage.setItem(STORAGE_KEY_IP, ip);
  }, []);

  const sendHelloNow = useCallback(() => {
    const s = socketRef.current;
    if (!s) return;
    sendHello(s, hostIP);
  }, [hostIP]);

  return {
    wcpState,
    connected,
    lastError,
    hostIP,
    setHostIP,
    gotoSection,
    sendCommand,
    sendTransport,
    reconnect: sendHelloNow,
  };
}
