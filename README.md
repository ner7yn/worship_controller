# WorshipControl

> Open-source OSC bridge between Ableton Live and your phone — built for worship teams.

## What it does (MVP)

```
Phone App  ──OSC/UDP──►  Max for Live  ──LiveAPI──►  Ableton Live
                ◄──────────────────────────────────
```

- Shows current song name, BPM, bar, beat
- Shows current section (locator) and next section
- Jump to any locator by name
- Play / Stop transport
- Set a section queue
- Works over local Wi-Fi (UDP)

---

## Architecture

```
worship-control/
├── max/                      # Max for Live device
│   ├── WorshipControl.maxpat # Main patch (open in Max/Ableton)
│   ├── package.json          # Node for Max dependencies
│   └── js/
│       ├── osc.js            # UDP OSC server (Node for Max)
│       ├── ableton.js        # LiveAPI – reads state, jumps to locators
│       ├── queue.js          # Section queue logic
│       └── state.js          # State model
│
├── expo/                     # React Native app (Expo)
│   ├── app/
│   │   ├── _layout.tsx       # Root layout
│   │   ├── index.tsx         # Main control screen
│   │   └── settings.tsx      # IP / port settings
│   ├── hooks/
│   │   └── useOSC.ts         # UDP OSC communication hook
│   ├── app.json
│   ├── package.json
│   └── babel.config.js
│
└── docs/
    └── WCP.md                # Protocol specification
```

---

## Setup

### 1. Max for Live Device

**Requirements:** Max 8.x, Node for Max, Ableton Live 10+

```bash
# Install Node for Max dependencies
cd max/
npm install
```

Then in Ableton Live:
1. Drag `max/WorshipControl.maxpat` into any MIDI or Audio track
2. In the device, set **Phone IP** to your phone's local IP address
3. Make sure your Mac firewall allows UDP on ports **9000** and **9001**

> **Note:** The `.maxpat` file is a JSON-format Max patch. You can open it directly in Max 8. It references `js/ableton.js` (runs in `[js]` object), `js/osc.js` (runs in `[node.script]`), and `js/queue.js` (runs in `[js]`).

### 2. Expo App

**Requirements:** Node 18+, Expo CLI, iOS or Android device on same Wi-Fi

```bash
cd expo/
npm install
npx expo start
```

Scan the QR code with Expo Go, or build a standalone app:

```bash
npx expo run:ios
# or
npx expo run:android
```

In the app:
1. Tap ⚙ → enter the **IP address of the computer running Ableton**
2. Tap ↻ to connect
3. The device status turns green when Max responds

---

## Protocol — WCP v1

All messages are **OSC over UDP**. Payloads are **JSON strings** passed as a single OSC string argument.

### State (Max → Phone), every 500ms

```
Address: /wcp/state
Arg:     JSON string
```

```json
{
  "version": 1,
  "type": "state",
  "song": { "name": "Oceans", "index": 0 },
  "playback": { "playing": true, "bar": 42, "beat": 3, "tempo": 72.0 },
  "section": { "current": "Bridge", "next": "Big Chorus" }
}
```

### Hello (Phone → Max)

```
Address: /wcp/hello
```

### Jump to section (Phone → Max)

```
Address: /wcp/goto
Arg:     "Bridge"   (string — exact locator name)
```

### Transport (Phone → Max)

```
Address: /wcp/transport
Arg:     "play" | "stop"
```

### Command (Phone → Max)

```
Address: /wcp/command
Arg:     JSON string
```

```json
{
  "version": 1,
  "type": "command",
  "action": "queue",
  "sections": ["Big Chorus", "Bridge", "Outro"]
}
```

---

## Ports

| Port | Direction | Purpose |
|------|-----------|---------|
| 9000 | Phone → Max | Commands (goto, transport, hello) |
| 9001 | Max → Phone | State broadcasts |

---

## Roadmap

- [ ] Repeat section
- [ ] Next / Previous in queue
- [ ] Next song
- [ ] AbleSet integration
- [ ] AI / voice control (Push-to-Talk)
- [ ] Multi-device support (multiple phones)

---

## License

MIT — do whatever you want with it.
