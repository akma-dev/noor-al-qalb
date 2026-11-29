// --- Expanded Habit & Muhasabah Lists ---
const SALAH_ITEMS = [
  "Fajr",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Isha",
  "Tahajjud",
  "Ishraq / Duha",
  "Sunnah Rawatib"
];

const MORNING_MAMULAT = [
  "Morning Istighfar",
  "Morning Darood",
  "Morning Muraqabah",
  "Morning Adhkar",
  "Surah Yasin / Recitation"
];

const EVENING_MAMULAT = [
  "Evening Istighfar",
  "Evening Darood",
  "Evening Muraqabah",
  "Evening Adhkar",
  "Surah Al-Mulk Before Sleep"
];

const GOOD_DEEDS = [
  "Qur'an Recitation",
  "Sadaqah / Charity",
  "Kindness to Parents",
  "Lowering the Gaze",
  "Controlling Anger",
  "Helping Someone",
  "Making Dua for Others",
  "Feeding / Sharing Food",
  "Forgiving Someone",
  "Guarding the Tongue"
];

const COMMON_SINS = [
  { label: "Missed Salah", penalty: 22 },
  { label: "Delaying Salah", penalty: 12 },
  { label: "Doomscrolling / Wasted Time", penalty: 14 },
  { label: "Backbiting / Gossip", penalty: 18 },
  { label: "Listening to Music", penalty: 14 },
  { label: "Harsh Words / Anger", penalty: 15 },
  { label: "Dishonesty / Lying", penalty: 18 },
  { label: "Envy / Jealousy", penalty: 14 },
  { label: "Arrogance / Showing Off", penalty: 15 },
  { label: "Neglecting Duties", penalty: 12 }
];

// --- Hadith Qudsi & Qur'anic Reminders ---
const REMINDERS = {
  taubahBoth: {
    tag: "Hadith Qudsi • Vastness of Mercy & Open Door",
    paragraphs: [
      "“O My servant! Even if your sins are as numerous as the stars in the sky, even if your sins are as numerous as all the leaves on all the trees of the world, even if your sins are as numerous as all the sand particles of the entire earth, even if your sins are like the foam of the oceans of the world, then know that even then your sins are few, and My Mercy is greater. My servant, come to Me and I will forgive you.”",
      "“O My servant, if you made taubah but then returned to your sin, if you made taubah again and again returned to your sin, if you make taubah a hundred times and return to your sin a hundred times, even then My Door is open. Come to Me and I will accept your taubah.”"
    ]
  },
  mercy: {
    tag: "Ibn al-Qayyim & Hadith Qudsi • Reverence & Mercy",
    paragraphs: [
      "“We must not regard ādāb or sins as great or minor, but we should focus on the magnanimity of Who we are disobeying.” — Hāfiz Ibn al-Qayyim (رحمه الله)",
      "“O My servant! Even if your sins are as numerous as the stars in the sky, even if your sins are as numerous as all the leaves on all the trees of the world, even if your sins are as numerous as all the sand particles of the entire earth, even if your sins are like the foam of the oceans of the world, then know that even then your sins are few, and My Mercy is greater. My servant, come to Me and I will forgive you.”"
    ]
  },
  mujahadah: {
    tag: "Surah Al-‘Ankabut 29:69 • Promise to Strivers",
    paragraphs: [
      "“And those who strive for Us — We will surely guide them to Our ways. And indeed, Allah is with the doers of good.”"
    ]
  }
};

// --- Helper: Local Date String (YYYY-MM-DD) ---
function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getDayShortLabel(dateStr) {
  const parts = dateStr.split("-");
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

// --- Application State (Uniform Starting Neutral State = 20 Noor, Unlimited Growth) ---
const STORAGE_KEY = "noorAlQalbState_v2";
const NEUTRAL_START = 20;

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
  lightLevel: NEUTRAL_START,
  lastActiveDate: getTodayKey(),
  completedToday: [],
  history: {},
  customHabits: [
    { id: 1, name: "Avoid Listening to Music", type: "quit-sin", streak: 0 },
    { id: 2, name: "Read 2 Pages of Qur'an Translation", type: "build-deed", streak: 0 }
  ]
};

if (!state.history) state.history = {};
if (!state.lastActiveDate) state.lastActiveDate = getTodayKey();

function saveState() {
  state.history[getTodayKey()] = state.lightLevel;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// --- Automatic Midnight Reset Check ---
function checkMidnightReset() {
  const today = getTodayKey();
  if (state.lastActiveDate !== today) {
    state.history[state.lastActiveDate] = state.lightLevel;
    state.completedToday = [];
    state.lastActiveDate = today;
    saveState();
    initLists();
    renderHeart();
  }
}

// --- DOM Elements ---
const lightPercentageEl = document.getElementById("light-percentage");
const noorRankEl = document.getElementById("noor-rank");
const noorHeartLayer = document.getElementById("noor-heart-layer");
const glowBlur = document.getElementById("glow-blur");
const sunburstRays = document.getElementById("sunburst-rays");
const outerAura = document.getElementById("outer-aura");
const heartSvg = document.getElementById("qalb-svg");
const heartStatusText = document.getElementById("heart-status-text");
const taubahRipple = document.getElementById("taubah-ripple");
const reminderTag = document.getElementById("reminder-tag");
const reminderBody = document.getElementById("reminder-body");
const dhikrWhisper = document.getElementById("dhikr-whisper");
const historyGrid = document.getElementById("history-grid");

let isAudioOn = false;

// --- Spiritual Station Title Based on Unlimited Noor ---
function getNoorRank(lvl) {
  if (lvl < 15) return "• Clouded Heart";
  if (lvl < 40) return "• Spark of Iman";
  if (lvl < 75) return "• Steady Flame";
  if (lvl < 120) return "• Illuminated Qalb";
  if (lvl < 200) return "• Radiant Sanctuary";
  return "• Noor ‘Ala Noor";
}

// --- Render 7-Day Heart Log ---
function renderHistory() {
  historyGrid.innerHTML = "";
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const isToday = i === 0;
    const score = isToday ? state.lightLevel : state.history[key];

    const pill = document.createElement("div");
    pill.className = `day-pill ${isToday ? "today" : ""}`;

    let orbStyle = "background: rgba(255,255,255,0.08);";
    let scoreLabel = "—";

    if (typeof score === "number") {
      scoreLabel = `${score}`;
      if (score >= 70) {
        orbStyle = "background: #FDE68A; box-shadow: 0 0 10px #F59E0B;";
      } else if (score >= 20) {
        orbStyle = "background: #D97706;";
      } else {
        orbStyle = "background: #1E293B; border: 1px solid #334155;";
      }
    }

    pill.innerHTML = `
      <span class="day-name">${isToday ? "Today" : getDayShortLabel(key)}</span>
      <span class="day-orb" style="${orbStyle}"></span>
      <span class="day-score">${scoreLabel}</span>
    `;
    historyGrid.appendChild(pill);
  }
}

// --- Update Anatomical Heart Visuals (0 Floor, Unlimited Ceiling) ---
function renderHeart() {
  const lvl = Math.max(0, state.lightLevel);
  state.lightLevel = lvl;
  lightPercentageEl.textContent = `${lvl}`;
  noorRankEl.textContent = getNoorRank(lvl);

  // Visual brightness scales smoothly from 0 to 100, and stays at full radiance above 100
  const visualRatio = Math.min(1, lvl / 100);
  noorHeartLayer.style.opacity = visualRatio.toFixed(2);

  if (lvl < 15) {
    // Dark State: ZERO outer glow, ZERO rays, ZERO SVG blur, and complete silence
    noorHeartLayer.removeAttribute("filter");
    sunburstRays.style.opacity = "0";
    outerAura.style.opacity = "0";
    outerAura.style.transform = "scale(0.6)";
    heartSvg.style.animationDuration = "4.2s";
    dhikrWhisper.classList.remove("visible", "pulsing");
    heartStatusText.textContent =
      "The heart is dark and silent — yet the Door of Mercy is wide open. Press Taubah.";
  } else {
    // Illuminated State: Glow & sunburst rays scale smoothly and continue glowing endlessly
    noorHeartLayer.setAttribute("filter", "url(#softGlow)");
    glowBlur.setAttribute("stdDeviation", (Math.max(4, visualRatio * 15)).toFixed(1));
    sunburstRays.style.opacity = (visualRatio * 0.95).toFixed(2);
    outerAura.style.opacity = (visualRatio * 0.95).toFixed(2);
    outerAura.style.transform = `scale(${(0.72 + visualRatio * 0.5).toFixed(2)})`;
    heartSvg.style.animationDuration = `${(3.2 - visualRatio * 1.1).toFixed(1)}s`;

    dhikrWhisper.classList.add("visible");
    if (isAudioOn) {
      dhikrWhisper.classList.add("pulsing");
    } else {
      dhikrWhisper.classList.remove("pulsing");
    }

    if (lvl >= 100) {
      heartStatusText.textContent =
        "Noor ‘Ala Noor — Light upon light! Keep ascending through steadfast remembrance.";
    } else if (lvl >= 50) {
      heartStatusText.textContent =
        "Masha'Allah — Your heart is glowing warmly with remembrance and obedience.";
    } else {
      heartStatusText.textContent =
        "Your heart holds a living spark of Iman. Nurture it with Salah and dhikr.";
    }
  }

  saveState();
  renderHistory();
}

// --- Particle Beam Flying into the Heart ---
function spawnLightParticle(sourceEl) {
  if (!sourceEl) return;
  const rect = sourceEl.getBoundingClientRect();
  const heartRect = heartSvg.getBoundingClientRect();

  const orb = document.createElement("div");
  orb.className = "light-orb";
  const startX = rect.left + rect.width / 2;
  const startY = rect.top + rect.height / 2;
  const endX = heartRect.left + heartRect.width / 2;
  const endY = heartRect.top + heartRect.height * 0.55;

  orb.style.left = `${startX}px`;
  orb.style.top = `${startY}px`;
  document.getElementById("particle-layer").appendChild(orb);

  requestAnimationFrame(() => {
    orb.style.transform = `translate(${endX - startX}px, ${endY - startY}px) scale(1.6)`;
    orb.style.opacity = "0";
  });

  setTimeout(() => orb.remove(), 800);
}

function setReminder(type) {
  const item = REMINDERS[type];
  if (!item) return;
  reminderTag.textContent = item.tag;
  reminderBody.innerHTML = item.paragraphs
    .map((text, idx) => `<p class="${idx > 0 ? "second-hadith" : ""}">${text}</p>`)
    .join("");
}

// --- Render Checkable Habit Chips ---
function renderChipGroup(containerId, items, points) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  items.forEach((label) => {
    const isDone = state.completedToday.includes(label);
    const btn = document.createElement("button");
    btn.className = `habit-chip ${isDone ? "completed" : ""}`;
    btn.innerHTML = `<span>${label}</span><span>${isDone ? "✓" : `+${points}`}</span>`;

    btn.addEventListener("click", () => {
      if (!state.completedToday.includes(label)) {
        state.completedToday.push(label);
        state.lightLevel += points;
        spawnLightParticle(btn);
      } else {
        state.completedToday = state.completedToday.filter((item) => item !== label);
        state.lightLevel -= points;
      }
      renderChipGroup(containerId, items, points);
      renderHeart();
    });

    container.appendChild(btn);
  });
}

// --- Render Sins List ---
function renderSins() {
  const container = document.getElementById("sins-list");
  container.innerHTML = "";

  COMMON_SINS.forEach((sin) => {
    const btn = document.createElement("button");
    btn.className = "habit-chip sin-chip";
    btn.innerHTML = `<span>${sin.label}</span><span>-${sin.penalty}</span>`;

    btn.addEventListener("click", () => {
      state.lightLevel -= sin.penalty;
      setReminder("mercy");
      renderHeart();
    });

    container.appendChild(btn);
  });
}

// --- Render Custom Mujahadah Struggles ---
function renderCustomHabits() {
  const container = document.getElementById("custom-habits-container");
  container.innerHTML = "";

  state.customHabits.forEach((habit) => {
    const card = document.createElement("div");
    card.className = "custom-item";

    const streakLabel =
      habit.type === "quit-sin"
        ? `🛡️ ${habit.streak} Clean Day${habit.streak === 1 ? "" : "s"}`
        : `🌱 ${habit.streak} Day${habit.streak === 1 ? "" : "s"} Streak`;

    card.innerHTML = `
      <div class="custom-meta">
        <strong>${habit.name}</strong>
        <span class="streak-badge">${streakLabel}</span>
      </div>
      <div class="custom-actions">
        <button class="mini-btn win">${habit.type === "quit-sin" ? "Stayed Strong (+12)" : "Completed (+12)"}</button>
        <button class="mini-btn slip">${habit.type === "quit-sin" ? "Slipped (-15)" : "Missed (-10)"}</button>
        <button class="mini-btn del" title="Remove">✕</button>
      </div>
    `;

    const winBtn = card.querySelector(".win");
    const slipBtn = card.querySelector(".slip");
    const delBtn = card.querySelector(".del");

    winBtn.addEventListener("click", () => {
      habit.streak += 1;
      state.lightLevel += 12;
      spawnLightParticle(winBtn);
      setReminder("mujahadah");
      renderCustomHabits();
      renderHeart();
    });

    slipBtn.addEventListener("click", () => {
      habit.streak = 0;
      state.lightLevel -= habit.type === "quit-sin" ? 15 : 10;
      setReminder("mercy");
      renderCustomHabits();
      renderHeart();
    });

    delBtn.addEventListener("click", () => {
      state.customHabits = state.customHabits.filter((h) => h.id !== habit.id);
      renderCustomHabits();
      saveState();
    });

    container.appendChild(card);
  });
}

// --- Add New Custom Struggle ---
document.getElementById("custom-habit-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const nameInput = document.getElementById("habit-name");
  const typeSelect = document.getElementById("habit-type");
  const cleanName = nameInput.value.trim();
  if (!cleanName) return;

  state.customHabits.unshift({
    id: Date.now(),
    name: cleanName,
    type: typeSelect.value,
    streak: 0
  });

  nameInput.value = "";
  setReminder("mujahadah");
  renderCustomHabits();
  saveState();
});

// --- Always-Available Taubah Button ---
document.getElementById("taubah-btn").addEventListener("click", () => {
  taubahRipple.classList.remove("animate");
  void taubahRipple.offsetWidth;
  taubahRipple.classList.add("animate");

  if (state.lightLevel < NEUTRAL_START) {
    state.lightLevel = NEUTRAL_START;
  } else {
    state.lightLevel += 8;
  }

  setReminder("taubahBoth");
  renderHeart();
});

// --- Manual New Day Reset ---
document.getElementById("reset-day-btn").addEventListener("click", () => {
  state.completedToday = [];
  initLists();
  saveState();
});

// --- Tab Navigation ---
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
  });
});

// --- Soft "Allah, Allah" Heartbeat Pulse Audio (Silent when Heart is Dark) ---
let audioCtx = null;
let heartbeatInterval = null;

function playDoubleHeartbeat() {
  if (!audioCtx || state.lightLevel < 15) return;

  const now = audioCtx.currentTime;
  const volumeScale = Math.max(0.04, Math.min(1, state.lightLevel / 100) * 0.14);

  [0, 0.34].forEach((offset, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(idx === 0 ? 68 : 58, now + offset);

    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.exponentialRampToValueAtTime(volumeScale, now + offset + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.28);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.3);
  });
}

document.getElementById("audio-toggle").addEventListener("click", () => {
  isAudioOn = !isAudioOn;
  const icon = document.getElementById("audio-icon");

  if (isAudioOn) {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    icon.textContent = "🔊";
    playDoubleHeartbeat();
    heartbeatInterval = setInterval(playDoubleHeartbeat, 2400);
  } else {
    icon.textContent = "🔇";
    clearInterval(heartbeatInterval);
  }
  renderHeart();
});

// --- Initialize App ---
function initLists() {
  renderChipGroup("salah-list", SALAH_ITEMS, 10);
  renderChipGroup("morning-list", MORNING_MAMULAT, 8);
  renderChipGroup("evening-list", EVENING_MAMULAT, 8);
  renderChipGroup("good-deeds-list", GOOD_DEEDS, 8);
  renderSins();
  renderCustomHabits();
}

checkMidnightReset();
setInterval(checkMidnightReset, 60000);
initLists();
renderHeart();