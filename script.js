 // Load saved game (or start fresh at 0)
let score = Number(localStorage.getItem("score")) || 0;
let clickPower = Number(localStorage.getItem("clickPower")) || 1;
let upgradeBought = localStorage.getItem("upgradeBought") === "true";
let autoCount = Number(localStorage.getItem("autoCount")) || 0;
let autoCost = Number(localStorage.getItem("autoCost")) || 25;

// Save helper
function saveGame() {
  localStorage.setItem("score", score);
  localStorage.setItem("clickPower", clickPower);
  localStorage.setItem("upgradeBought", upgradeBought);
  localStorage.setItem("autoCount", autoCount);
  localStorage.setItem("autoCost", autoCost);
}

// Keep all screen text synced in one place
function updateUI() {
  document.getElementById("score").innerText = score;
  document.getElementById("upgradeBtn").innerText = upgradeBought
    ? "+2 Click Owned!"
    : "Buy +2 Click (Cost: 10)";
  document.getElementById("autoBtn").innerText =
    "Auto-Clicker +1/sec (Owned: " + autoCount + " | Cost: " + autoCost + ")";
}

function addPoint(event) {
  score = score + clickPower;
  saveGame();
  updateUI();

  if (event) {
    showFloatingNumber(event.clientX, event.clientY, "+" + clickPower);
  }

  if (score >= 10 && !upgradeBought) {
    document.getElementById("message").innerText = "You can afford the +2 Click upgrade!";
  } else if (score >= autoCost) {
    document.getElementById("message").innerText = "You can afford an Auto-Clicker!";
  }
}

function showFloatingNumber(x, y, text) {
  const num = document.createElement("div");
  num.className = "floating-num";
  num.innerText = text;
  num.style.left = (x - 10) + "px";
  num.style.top = (y - 20) + "px";
  document.body.appendChild(num);

  setTimeout(function () {
    num.remove();
  }, 800);

}

function buyUpgrade() {
  if (score >= 10 && !upgradeBought) {
    score = score - 10;
    clickPower = 2;
    upgradeBought = true;
    saveGame();
    updateUI();
    document.getElementById("message").innerText = "Upgraded! Every click now gives +2.";
  } else if (upgradeBought) {
    document.getElementById("message").innerText = "You already own this upgrade!";
  } else {
    document.getElementById("message").innerText = "Need 10 clicks to buy this!";
  }
}

function buyAutoClicker() {
  if (score >= autoCost) {
    score = score - autoCost;
    autoCount = autoCount + 1;
    autoCost = Math.round(autoCost * 1.5); // Each one costs 50% more
    saveGame();
    updateUI();
    document.getElementById("message").innerText = "Auto-clickers active: " + autoCount + "!";
  } else {
    document.getElementById("message").innerText = "Need " + autoCost + " clicks for an Auto-Clicker!";
  }
}

function resetGame() {
  score = 0;
  clickPower = 1;
  upgradeBought = false;
  autoCount = 0;
  autoCost = 25;
  localStorage.clear();
  updateUI();
  document.getElementById("message").innerText = "Game reset!";
}

// Auto-clicker loop (ticks every 1 second)
setInterval(function () {
  if (autoCount > 0) {
    score = score + autoCount;
    saveGame();
    updateUI();
  }
}, 1000);

const SOUND_STORAGE_KEY = "clicker_sound_enabled";
const soundToggleBtn = document.getElementById("soundToggle");

let soundEnabled = localStorage.getItem(SOUND_STORAGE_KEY) !== "false";
let audioCtx = null;

function getAudioContext() {
  if (!soundEnabled) return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone({ freq = 520, endFreq = 680, duration = 0.08, type = "triangle", gainPeak = 0.08 }) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playClickSound() {
  playTone({ freq: 440, endFreq: 580, duration: 0.06, type: "triangle", gainPeak: 0.07 });
}

function playUpgradeSound() {
  playTone({ freq: 523.25, endFreq: 783.99, duration: 0.14, type: "sine", gainPeak: 0.09 });
}

function syncSoundButton() {
  if (!soundToggleBtn) return;
  soundToggleBtn.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
  soundToggleBtn.setAttribute("aria-pressed", String(!soundEnabled));
  soundToggleBtn.classList.toggle("is-muted", !soundEnabled);
}

soundToggleBtn?.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
  syncSoundButton();
  if (soundEnabled) {
    playClickSound();
  }
});

syncSoundButton();