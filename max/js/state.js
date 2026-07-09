/**
 * WorshipControl - state.js
 * Manages internal state of the device
 */

var state = {
  version: 1,
  song: {
    name: "",
    index: -1
  },
  playback: {
    playing: false,
    bar: 0,
    beat: 0,
    tempo: 120
  },
  section: {
    current: "",
    next: ""
  }
};

function getState() {
  return state;
}

function updateSong(name, index) {
  state.song.name = name || "";
  state.song.index = index !== undefined ? index : -1;
}

function updatePlayback(playing, bar, beat, tempo) {
  state.playback.playing = !!playing;
  state.playback.bar = bar || 0;
  state.playback.beat = beat || 0;
  state.playback.tempo = tempo || 120;
}

function updateSection(current, next) {
  state.section.current = current || "";
  state.section.next = next || "";
}

function toJSON() {
  return JSON.stringify(state);
}
