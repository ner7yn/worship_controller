/**
 * WorshipControl - osc.js
 * Handles OSC message parsing and sending via Node for Max
 * This file runs in the [node.script] object inside the .amxd patch
 */

const Max = require("max-api");
const osc = require("osc");

// UDP port for receiving OSC from phone
const UDP_PORT = 9000;
// UDP port for sending OSC to phone
const SEND_PORT = 9001;
// Phone IP (can be changed via Max param)
let phoneIP = "192.168.1.100";
let udpPort = null;

// ---- Start UDP listener ----
function startUDP() {
  udpPort = new osc.UDPPort({
    localAddress: "0.0.0.0",
    localPort: UDP_PORT,
    remoteAddress: phoneIP,
    remotePort: SEND_PORT,
    metadata: true
  });

  udpPort.on("ready", () => {
    Max.post("OSC UDP ready on port " + UDP_PORT);
    Max.outlet("status", "ready");
  });

  udpPort.on("message", (oscMsg) => {
    handleIncoming(oscMsg);
  });

  udpPort.on("error", (err) => {
    Max.post("OSC error: " + err.message);
  });

  udpPort.open();
}

// ---- Handle incoming OSC from phone ----
function handleIncoming(msg) {
  Max.post("OSC in: " + msg.address);

  switch (msg.address) {
    case "/wcp/hello":
      // Phone connected - we'll send state from main patch
      Max.outlet("command", "hello");
      break;

    case "/wcp/command":
      // JSON payload in first arg
      try {
        var payload = JSON.parse(msg.args[0].value);
        Max.outlet("command", JSON.stringify(payload));
      } catch (e) {
        Max.post("Bad JSON: " + e.message);
      }
      break;

    case "/wcp/goto":
      var section = msg.args[0].value;
      Max.outlet("goto", section);
      break;

    case "/wcp/transport":
      var action = msg.args[0].value; // "play" | "stop"
      Max.outlet("transport", action);
      break;

    default:
      Max.post("Unknown OSC address: " + msg.address);
  }
}

// ---- Send state to phone ----
Max.addHandler("sendState", (jsonStr) => {
  if (!udpPort) return;
  udpPort.send({
    address: "/wcp/state",
    args: [{ type: "s", value: jsonStr }]
  });
});

// ---- Update phone IP ----
Max.addHandler("setPhoneIP", (ip) => {
  phoneIP = ip;
  Max.post("Phone IP set to: " + ip);
  if (udpPort) {
    udpPort.options.remoteAddress = ip;
  }
});

// ---- Boot ----
startUDP();
Max.post("WorshipControl OSC node started");
