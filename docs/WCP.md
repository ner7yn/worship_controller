# Worship Control Protocol (WCP) v1

## Overview

WCP is a minimal JSON-over-OSC/UDP protocol for controlling Ableton Live from a mobile device in a worship context.

## Design principles

1. **Phone is the brain** — all UI logic lives on the phone; Max is a thin bridge
2. **Stateless commands** — every command is complete by itself, no session state
3. **Versioned** — all messages include `"version": 1` for future compatibility
4. **Fault tolerant** — missing fields are ignored; old clients work with new Max

## Transport

- **Protocol:** OSC 1.0 over UDP
- **Encoding:** OSC string argument containing JSON (UTF-8)
- **Max listens:** `:9000`
- **Phone listens:** `:9001`

## Message types

### `/wcp/hello` — handshake

Phone → Max on connect or reconnect. No args.
Max responds by sending the current state immediately.

---

### `/wcp/state` — state broadcast

Max → Phone, every 500ms.

```typescript
{
  version: 1,
  type: "state",
  song: {
    name: string,      // Live set filename without .als
    index: number      // song index in setlist (future)
  },
  playback: {
    playing: boolean,
    bar: number,       // 1-based
    beat: number,      // 1-based
    tempo: number      // BPM, 1 decimal place
  },
  section: {
    current: string,   // name of current locator, or "—"
    next: string       // name of next locator, or "—"
  }
}
```

---

### `/wcp/goto` — jump to locator

Phone → Max. Single string arg: exact locator name.

```
/wcp/goto  "Bridge"
```

Max calls `liveAPI.set("current_song_time", ...)` to jump to the locator.

---

### `/wcp/transport` — play or stop

Phone → Max. Single string arg: `"play"` or `"stop"`.

```
/wcp/transport  "play"
```

---

### `/wcp/command` — structured command

Phone → Max. Single JSON string arg.

```typescript
{
  version: 1,
  type: "command",
  action: "queue" | "next" | "previous" | "repeat",
  sections?: string[]   // required for action="queue"
}
```

#### `action: "queue"`

Sets the section playback queue. Max will advance through the queue automatically (when implemented).

```json
{
  "version": 1,
  "type": "command",
  "action": "queue",
  "sections": ["Verse 1", "Chorus", "Bridge", "Chorus", "Outro"]
}
```

#### `action: "next"` / `action: "previous"`

Move forward or backward in the queue.

## Error handling

Max posts errors to the Max console and does not send error responses (MVP). The phone detects disconnection by the absence of `/wcp/state` messages for > 2 seconds.

## Future extensions (v2+)

```json
{
  "version": 2,
  "type": "state",
  ...
  "setlist": {
    "songs": ["Oceans", "Good Grace", "King of Kings"],
    "currentSongIndex": 1
  },
  "queue": {
    "sections": ["Chorus", "Bridge", "Outro"],
    "currentIndex": 0
  }
}
```
