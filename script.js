// DOM refs
const tabs = document.querySelectorAll(".tab");
const panes = {
  uploads: document.getElementById("pane-uploads"),
  transitions: document.getElementById("pane-transitions"),
  aichat: document.getElementById("pane-aichat"),
};
const fileInput = document.getElementById("file-input");
const video = document.getElementById("viewer");
const scrubber = document.getElementById("scrubber");
const playToggle = document.getElementById("play-toggle");
const playIcon = document.getElementById("play-icon");
const pauseIcon = document.getElementById("pause-icon");
const rew = document.getElementById("rew");
const fwd = document.getElementById("fwd");
const ffwd = document.getElementById("ffwd");
const fsBtn = document.getElementById("fs-btn");
const aiLog = document.getElementById("ai-log");
const aiInput = document.getElementById("ai-input");
const aiSend = document.getElementById("ai-send");
const applyBtn = document.getElementById("apply");

// --- Tabs ---
tabs.forEach(t => {
  t.addEventListener("click", () => {
    tabs.forEach(x => x.classList.remove("active"));
    t.classList.add("active");
    const key = t.dataset.tab;
    Object.entries(panes).forEach(([k, el]) => el.classList.toggle("show", k === key));
  });
});

// --- Upload video ---
fileInput.addEventListener("change", e => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const url = URL.createObjectURL(f);
  video.src = url;
  video.load();
  video.onloadedmetadata = () => {
    alert("Video uploaded! You can start editing.");
    scrubber.value = 0;
    playIcon.style.display = "";
    pauseIcon.style.display = "none";
  };
});

// --- Play/pause + transport ---
function setPlaying(isPlaying){
  playIcon.style.display = isPlaying ? "none" : "";
  pauseIcon.style.display = isPlaying ? "" : "none";
}
playToggle.addEventListener("click", () => {
  if (video.paused) { video.play(); setPlaying(true); }
  else { video.pause(); setPlaying(false); }
});
rew.addEventListener("click", () => video.currentTime = Math.max(0, video.currentTime - 5));
fwd.addEventListener("click", () => video.currentTime = Math.min(video.duration || 0, video.currentTime + 5));
ffwd.addEventListener("click", () => video.currentTime = Math.min(video.duration || 0, video.currentTime + 15));
video.addEventListener("ended", () => setPlaying(false));

// --- Scrubber binds ---
video.addEventListener("timeupdate", () => {
  if (!isFinite(video.duration) || video.duration === 0) return;
  const v = Math.round((video.currentTime / video.duration) * 1000);
  scrubber.value = v;
});
scrubber.addEventListener("input", () => {
  if (!isFinite(video.duration) || video.duration === 0) return;
  const t = (+scrubber.value / 1000) * video.duration;
  video.currentTime = t;
});

// --- Fullscreen toggle for the frame ---
fsBtn.addEventListener("click", () => {
  const frame = document.querySelector(".frame");
  if (!document.fullscreenElement) frame.requestFullscreen?.();
  else document.exitFullscreen?.();
});

// --- Transition application ---
const tiles = document.querySelectorAll(".tile");
function clearEffect(){
  video.classList.remove(
    "effect-fade","effect-slide","effect-circle","effect-colorwipe",
    "effect-linewipe","effect-matchmove","effect-flow","effect-stack"
  );
}
tiles.forEach(tile => {
  tile.addEventListener("click", () => {
    tiles.forEach(x => x.classList.remove("selected"));
    tile.classList.add("selected");

    const fx = tile.dataset.effect;
    clearEffect();

    // map to class (retrigger by forcing reflow)
    if (fx !== "none"){
      const map = {
        fade:"effect-fade",
        slide:"effect-slide",
        circle:"effect-circle",
        colorwipe:"effect-colorwipe",
        linewipe:"effect-linewipe",
        matchmove:"effect-matchmove",
        flow:"effect-flow",
        stack:"effect-stack",
      };
      const cls = map[fx];
      void video.offsetWidth; // reflow
      video.classList.add(cls);
    }
  });
});

// --- AI Chat mock ---
function pushAI(role, text){
  const p = document.createElement("div");
  p.className = "ai-msg";
  p.textContent = `${role}: ${text}`;
  aiLog.appendChild(p);
  aiLog.scrollTop = aiLog.scrollHeight;
}
aiSend?.addEventListener("click", () => {
  const q = (aiInput.value || "").trim();
  if (!q) return;
  pushAI("You", q);
  // simple mock "model"
  const ideas = [
    "Try a dissolve at 00:03 and a slide at 00:12.",
    "Boost brightness by 8% during outdoor shots.",
    "Speed ramp 1.25x from 00:18–00:23 for energy.",
    "Cut on beat at every 1.0s for this clip.",
    "Add a colour wipe when the beat drops."
  ];
  const tip = ideas[Math.floor(Math.random()*ideas.length)];
  pushAI("AI", tip);
  aiInput.value = "";
});

// --- Submit button (demo) ---
applyBtn.addEventListener("click", () => {
  const fxTile = document.querySelector(".tile.selected");
  const fxName = fxTile ? fxTile.dataset.effect : "none";
  alert(`Saved edit:\n• Transition = ${fxName}\n• Current time = ${video.currentTime.toFixed(2)}s`);
});
