/**
 * WorshipControl - queue.js
 * Section queue management
 * Runs inside [js] object in the patch
 */

outlets = 2;
// outlet 0: current section to go to
// outlet 1: JSON queue state

var queue = [];
var currentIndex = -1;

/**
 * Set a new queue
 * Called as: queue ["Verse","Chorus","Bridge"]
 */
function setQueue(jsonArr) {
  try {
    queue = JSON.parse(jsonArr);
    currentIndex = 0;
    post("Queue set: " + queue.join(", ") + "\n");
    outputQueueState();
  } catch(e) {
    post("Queue parse error: " + e.message + "\n");
  }
}

/**
 * Advance to next section in queue
 */
function next() {
  if (currentIndex < queue.length - 1) {
    currentIndex++;
    outlet(0, queue[currentIndex]);
    outputQueueState();
  } else {
    post("Queue: already at end\n");
  }
}

/**
 * Go back to previous section
 */
function previous() {
  if (currentIndex > 0) {
    currentIndex--;
    outlet(0, queue[currentIndex]);
    outputQueueState();
  } else {
    post("Queue: already at start\n");
  }
}

/**
 * Jump to specific index
 */
function jumpTo(index) {
  if (index >= 0 && index < queue.length) {
    currentIndex = index;
    outlet(0, queue[currentIndex]);
    outputQueueState();
  }
}

/**
 * Clear queue
 */
function clear() {
  queue = [];
  currentIndex = -1;
  outputQueueState();
}

function outputQueueState() {
  outlet(1, JSON.stringify({
    queue: queue,
    currentIndex: currentIndex,
    current: currentIndex >= 0 ? queue[currentIndex] : null,
    next: currentIndex >= 0 && currentIndex < queue.length - 1 ? queue[currentIndex + 1] : null
  }));
}
