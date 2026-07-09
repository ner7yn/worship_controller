/**
 * WorshipControl - ableton.js
 * Interfaces with Ableton Live via LiveAPI (Max JS environment)
 * This runs inside a [js] object (NOT Node for Max)
 */

// Polled every 500ms via [metro] in the patch
var liveAPI = new LiveAPI(function() {}, "live_set");
var locatorAPI = new LiveAPI(function() {}, "live_set");

outlets = 1; // one outlet: JSON string

/**
 * Called by [metro] in the patch every 500ms
 */
function poll() {
  var state = buildState();
  outlet(0, JSON.stringify(state));
}

/**
 * Build the full WCP state object
 */
function buildState() {
  liveAPI.path = "live_set";

  var playing = liveAPI.get("is_playing")[0] === 1;
  var tempo   = liveAPI.get("tempo")[0];
  var bar     = Math.floor(liveAPI.get("current_song_time")[0] / 4) + 1;
  var beat    = Math.floor(liveAPI.get("current_song_time")[0] % 4) + 1;

  // Song name: grab from the set name (file path basename)
  var songName = getSongName();

  // Locators (cue points) - find current and next
  var locatorInfo = getCurrentLocator(liveAPI.get("current_song_time")[0]);

  return {
    version: 1,
    type: "state",
    song: {
      name: songName,
      index: 0
    },
    playback: {
      playing: playing,
      bar: bar,
      beat: beat,
      tempo: Math.round(tempo * 10) / 10
    },
    section: {
      current: locatorInfo.current,
      next: locatorInfo.next
    }
  };
}

/**
 * Get current song name from the Live set path
 */
function getSongName() {
  liveAPI.path = "live_set";
  var filePath = liveAPI.get("file_path");
  if (!filePath || filePath.length === 0) return "Untitled";
  var parts = filePath[0].split("/");
  var filename = parts[parts.length - 1];
  return filename.replace(".als", "");
}

/**
 * Get current and next locator names based on song time
 */
function getCurrentLocator(songTime) {
  liveAPI.path = "live_set";
  var numLocators = liveAPI.get("num_cue_points")[0];

  if (!numLocators || numLocators === 0) {
    return { current: "—", next: "—" };
  }

  var locators = [];
  for (var i = 0; i < numLocators; i++) {
    var locAPI = new LiveAPI(null, "live_set cue_points " + i);
    var time = locAPI.get("time")[0];
    var name = locAPI.get("name")[0];
    locators.push({ time: time, name: name });
  }

  // Sort by time
  locators.sort(function(a, b) { return a.time - b.time; });

  var current = "—";
  var next = "—";

  for (var j = 0; j < locators.length; j++) {
    if (locators[j].time <= songTime) {
      current = locators[j].name;
      next = (j + 1 < locators.length) ? locators[j + 1].name : "—";
    }
  }

  return { current: current, next: next };
}

/**
 * Jump to a locator by name
 * Called from the patch: [js ableton.js] receives message "goto <name>"
 */
function goto(sectionName) {
  liveAPI.path = "live_set";
  var numLocators = liveAPI.get("num_cue_points")[0];

  for (var i = 0; i < numLocators; i++) {
    var locAPI = new LiveAPI(null, "live_set cue_points " + i);
    var name = locAPI.get("name")[0];
    if (name === sectionName) {
      var time = locAPI.get("time")[0];
      liveAPI.set("current_song_time", time);
      post("Jumped to: " + sectionName + " at " + time + "\n");
      return;
    }
  }
  post("Section not found: " + sectionName + "\n");
}

/**
 * Play / Stop transport
 */
function transport(action) {
  liveAPI.path = "live_set";
  if (action === "play") {
    liveAPI.call("start_playing");
  } else if (action === "stop") {
    liveAPI.call("stop_playing");
  }
}
