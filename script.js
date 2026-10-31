const dateDisplay = document.getElementById("dateDisplay");
const now = new Date();
dateDisplay.innerText = `Проект создан: ${now.toLocaleDateString("ru-RU")}`;

const AudioContext = window.AudioContext || window.webkitAudioContext;
const ctx = new AudioContext();

const masterGain = ctx.createGain();
masterGain.connect(ctx.destination);
masterGain.gain.value = 0.6;
const dest = ctx.createMediaStreamDestination();
masterGain.connect(dest);

const fxSliders = [
  document.getElementById("fx1"),
  document.getElementById("fx2"),
  document.getElementById("fx3"),
  document.getElementById("fx4"),
];

const container = document.getElementById("books-container");
const leftKnobs = document.querySelectorAll(".knob");
const sphere = document.getElementById("visualSphere");

const colors = ["#04061B", "#A30621", "#29A0C8", "#176EAC"];

// Список из 30 патчей (повторяется до 40 книг)
const patchList = [
  "subBass",
  "reeseBass",
  "acidBass",
  "fmBass",
  "wobbleBass",
  "growlBass",
  "supersawLead",
  "squareChipLead",
  "tranceLead",
  "pluckLead",
  "portamentoLead",
  "fmLead",
  "warmPad",
  "stringPad",
  "glassPad",
  "darkPad",
  "choirPad",
  "fmPiano",
  "analogPiano",
  "bellKeys",
  "clav",
  "kick",
  "snare",
  "hihat",
  "clap",
  "riser",
  "downlifter",
  "impact",
  "laserZap",
  "sciFiDrone",
  "subBass",
  "reeseBass",
  "acidBass",
  "fmBass",
  "wobbleBass",
  "growlBass",
  "supersawLead",
  "squareChipLead",
  "tranceLead",
  "pluckLead",
];

for (let s = 0; s < 4; s++) {
  const shelfDiv = document.createElement("div");
  shelfDiv.className = "shelf";
  for (let i = 0; i < 10; i++) {
    const book = document.createElement("div");
    book.className = "book";
    book.style.backgroundColor = colors[(i + s) % colors.length];
    book.addEventListener("mousedown", () => startSound(s, i, book));
    book.addEventListener("mouseup", () => stopSound(s, i));
    book.addEventListener("mouseleave", () => stopSound(s, i));
    shelfDiv.appendChild(book);
  }
  container.appendChild(shelfDiv);
}

const activeSounds = {};

function createNoiseBuffer() {
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}
const noiseBuffer = createNoiseBuffer();

function startSound(shelfIndex, bookIndex, bookElement) {
  const key = `${shelfIndex}-${bookIndex}`;
  if (activeSounds[key]) return;

  bookElement.style.opacity = "0.5";
  leftKnobs[shelfIndex].classList.add("active");
  sphere.classList.add("active");

  const now = ctx.currentTime;
  const duration = 10;
  const endTime = now + duration;

  const patchName = patchList[shelfIndex * 10 + bookIndex] || "subBass";
  const pitchShift = 0.5 + fxSliders[3].value / 100;
  const noiseReduction = fxSliders[0].value / 100;
  const noiseAdd = fxSliders[1].value / 100;
  const distortion = fxSliders[2].value / 100;

  const gainNode = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const panner = ctx.createStereoPanner();
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.loop = true;
  const noiseGain = ctx.createGain();
  noiseGain.gain.value = 0;

  panner.pan.setValueAtTime(bookIndex % 2 === 0 ? -0.4 : 0.4, now);

  let osc1Type = "sine",
    osc1Freq = 440;
  let osc2Type = "sine",
    osc2Freq = 440,
    osc2Level = 0;
  let filterType = "lowpass",
    filterFreq = 2000,
    filterQ = 1;
  let ampAttack = 0.01,
    ampDecay = 0.2,
    ampSustain = 0.5,
    ampRelease = 0.3;
  let useNoise = false;

  // Настройки по патчам из документа
  switch (patchName) {
    case "subBass":
      osc1Type = "sine";
      osc1Freq = 40 * pitchShift;
      filterType = "lowpass";
      filterFreq = 150;
      ampAttack = 0;
      ampDecay = 0.1;
      ampSustain = 1;
      ampRelease = 0.08;
      break;
    case "reeseBass":
      osc1Type = "sawtooth";
      osc1Freq = 60 * pitchShift;
      osc2Type = "sawtooth";
      osc2Freq = 60 * pitchShift * 1.01;
      osc2Level = 0.8;
      filterType = "lowpass";
      filterFreq = 500;
      filterQ = 2;
      ampAttack = 0.005;
      ampDecay = 0.2;
      ampSustain = 0.9;
      ampRelease = 0.15;
      break;
    case "acidBass":
      osc1Type = "sawtooth";
      osc1Freq = 80 * pitchShift;
      filterType = "lowpass";
      filterFreq = 400;
      filterQ = 7;
      ampAttack = 0;
      ampDecay = 0.15;
      ampSustain = 0;
      ampRelease = 0.1;
      break;
    case "fmBass":
      osc1Type = "sine";
      osc1Freq = 60 * pitchShift;
      osc2Type = "sine";
      osc2Freq = 120 * pitchShift;
      osc2Level = 0.5;
      filterType = "lowpass";
      filterFreq = 800;
      ampAttack = 0;
      ampDecay = 0.3;
      ampSustain = 0.6;
      ampRelease = 0.1;
      break;
    case "wobbleBass":
      osc1Type = "sawtooth";
      osc1Freq = 70 * pitchShift;
      osc2Type = "square";
      osc2Freq = 70 * pitchShift * 1.005;
      osc2Level = 0.5;
      filterType = "lowpass";
      filterFreq = 300;
      filterQ = 4;
      ampAttack = 0;
      ampDecay = 0.1;
      ampSustain = 1;
      ampRelease = 0.1;
      break;
    case "growlBass":
      osc1Type = "sawtooth";
      osc1Freq = 70 * pitchShift;
      osc2Type = "square";
      osc2Freq = 70 * pitchShift * 1.02;
      osc2Level = 0.6;
      filterType = "lowpass";
      filterFreq = 600;
      filterQ = 5;
      ampAttack = 0;
      ampDecay = 0.2;
      ampSustain = 0.9;
      ampRelease = 0.1;
      break;
    case "supersawLead":
      osc1Type = "sawtooth";
      osc1Freq = 440 * pitchShift;
      osc2Type = "sawtooth";
      osc2Freq = 440 * pitchShift * 1.01;
      osc2Level = 0.7;
      filterType = "lowpass";
      filterFreq = 6000;
      ampAttack = 0.01;
      ampDecay = 0.3;
      ampSustain = 0.8;
      ampRelease = 0.2;
      break;
    case "squareChipLead":
      osc1Type = "square";
      osc1Freq = 660 * pitchShift;
      filterType = "lowpass";
      filterFreq = 8000;
      ampAttack = 0;
      ampDecay = 0.1;
      ampSustain = 0.8;
      ampRelease = 0.05;
      break;
    case "tranceLead":
      osc1Type = "sawtooth";
      osc1Freq = 523 * pitchShift;
      osc2Type = "sawtooth";
      osc2Freq = 1046 * pitchShift;
      osc2Level = 0.4;
      filterType = "lowpass";
      filterFreq = 3000;
      filterQ = 2.5;
      ampAttack = 0.005;
      ampDecay = 0.2;
      ampSustain = 0.9;
      ampRelease = 0.3;
      break;
    case "pluckLead":
      osc1Type = "sawtooth";
      osc1Freq = 440 * pitchShift;
      osc2Type = "square";
      osc2Freq = 440 * pitchShift;
      osc2Level = 0.5;
      filterType = "lowpass";
      filterFreq = 2000;
      ampAttack = 0;
      ampDecay = 0.2;
      ampSustain = 0;
      ampRelease = 0.15;
      break;
    case "portamentoLead":
      osc1Type = "sawtooth";
      osc1Freq = 440 * pitchShift;
      filterType = "lowpass";
      filterFreq = 4000;
      ampAttack = 0.01;
      ampDecay = 0.2;
      ampSustain = 0.8;
      ampRelease = 0.2;
      break;
    case "fmLead":
      osc1Type = "sine";
      osc1Freq = 440 * pitchShift;
      osc2Type = "sine";
      osc2Freq = 1320 * pitchShift;
      osc2Level = 0.6;
      filterType = "lowpass";
      filterFreq = 5000;
      ampAttack = 0.005;
      ampDecay = 0.3;
      ampSustain = 0.7;
      ampRelease = 0.2;
      break;
    case "warmPad":
      osc1Type = "sawtooth";
      osc1Freq = 220 * pitchShift;
      osc2Type = "sawtooth";
      osc2Freq = 220 * pitchShift * 1.01;
      osc2Level = 0.8;
      filterType = "lowpass";
      filterFreq = 1200;
      filterQ = 1;
      ampAttack = 1;
      ampDecay = 1;
      ampSustain = 0.8;
      ampRelease = 2;
      break;
    case "stringPad":
      osc1Type = "sawtooth";
      osc1Freq = 330 * pitchShift;
      osc2Type = "sawtooth";
      osc2Freq = 330 * pitchShift * 1.02;
      osc2Level = 0.7;
      filterType = "lowpass";
      filterFreq = 2000;
      ampAttack = 0.6;
      ampDecay = 0.8;
      ampSustain = 0.85;
      ampRelease = 1.5;
      break;
    case "glassPad":
      osc1Type = "sine";
      osc1Freq = 880 * pitchShift;
      osc2Type = "triangle";
      osc2Freq = 1760 * pitchShift;
      osc2Level = 0.4;
      filterType = "highpass";
      filterFreq = 300;
      ampAttack = 1.5;
      ampDecay = 2;
      ampSustain = 0.7;
      ampRelease = 3;
      break;
    case "darkPad":
      osc1Type = "sawtooth";
      osc1Freq = 110 * pitchShift;
      useNoise = true;
      filterType = "lowpass";
      filterFreq = 700;
      filterQ = 2;
      ampAttack = 2;
      ampDecay = 1;
      ampSustain = 0.7;
      ampRelease = 3;
      break;
    case "choirPad":
      osc1Type = "sawtooth";
      osc1Freq = 330 * pitchShift;
      osc2Type = "sawtooth";
      osc2Freq = 330 * pitchShift * 1.005;
      osc2Level = 0.6;
      filterType = "bandpass";
      filterFreq = 800;
      filterQ = 3;
      ampAttack = 1.2;
      ampDecay = 1;
      ampSustain = 0.8;
      ampRelease = 2.5;
      break;
    case "fmPiano":
      osc1Type = "sine";
      osc1Freq = 440 * pitchShift;
      osc2Type = "sine";
      osc2Freq = 6160 * pitchShift;
      osc2Level = 0.5;
      filterType = "lowpass";
      filterFreq = 8000;
      ampAttack = 0;
      ampDecay = 1.5;
      ampSustain = 0.3;
      ampRelease = 0.8;
      break;
    case "analogPiano":
      osc1Type = "triangle";
      osc1Freq = 440 * pitchShift;
      osc2Type = "sawtooth";
      osc2Freq = 440 * pitchShift;
      osc2Level = 0.3;
      filterType = "lowpass";
      filterFreq = 2000;
      ampAttack = 0;
      ampDecay = 1;
      ampSustain = 0.4;
      ampRelease = 0.5;
      break;
    case "bellKeys":
      osc1Type = "sine";
      osc1Freq = 880 * pitchShift;
      osc2Type = "sine";
      osc2Freq = 3080 * pitchShift;
      osc2Level = 0.6;
      filterType = "highpass";
      filterFreq = 400;
      ampAttack = 0;
      ampDecay = 2;
      ampSustain = 0;
      ampRelease = 2;
      break;
    case "clav":
      osc1Type = "square";
      osc1Freq = 440 * pitchShift;
      osc2Type = "sawtooth";
      osc2Freq = 440 * pitchShift;
      osc2Level = 0.5;
      filterType = "bandpass";
      filterFreq = 1500;
      filterQ = 4;
      ampAttack = 0;
      ampDecay = 0.3;
      ampSustain = 0.3;
      ampRelease = 0.15;
      break;
    case "kick":
      osc1Type = "sine";
      osc1Freq = 40 * pitchShift;
      filterType = "lowpass";
      filterFreq = 200;
      ampAttack = 0;
      ampDecay = 0.3;
      ampSustain = 0;
      ampRelease = 0.1;
      break;
    case "snare":
      osc1Type = "triangle";
      osc1Freq = 200 * pitchShift;
      useNoise = true;
      filterType = "bandpass";
      filterFreq = 2000;
      filterQ = 2;
      ampAttack = 0;
      ampDecay = 0.15;
      ampSustain = 0;
      ampRelease = 0.1;
      break;
    case "hihat":
      useNoise = true;
      filterType = "highpass";
      filterFreq = 8000;
      ampAttack = 0;
      ampDecay = 0.05;
      ampSustain = 0;
      ampRelease = 0.05;
      break;
    case "clap":
      useNoise = true;
      filterType = "bandpass";
      filterFreq = 1500;
      filterQ = 2;
      ampAttack = 0;
      ampDecay = 0.1;
      ampSustain = 0;
      ampRelease = 0.1;
      break;
    case "riser":
      osc1Type = "sawtooth";
      osc1Freq = 200 * pitchShift;
      useNoise = true;
      filterType = "lowpass";
      filterFreq = 10000;
      ampAttack = 0;
      ampDecay = 4;
      ampSustain = 0;
      ampRelease = 0.5;
      break;
    case "downlifter":
      osc1Type = "sawtooth";
      osc1Freq = 1600 * pitchShift;
      filterType = "lowpass";
      filterFreq = 300;
      ampAttack = 0;
      ampDecay = 1;
      ampSustain = 0;
      ampRelease = 0.3;
      break;
    case "impact":
      osc1Type = "sine";
      osc1Freq = 40 * pitchShift;
      useNoise = true;
      filterType = "lowpass";
      filterFreq = 200;
      ampAttack = 0;
      ampDecay = 2;
      ampSustain = 0;
      ampRelease = 1;
      break;
    case "laserZap":
      osc1Type = "square";
      osc1Freq = 1200 * pitchShift;
      filterType = "lowpass";
      filterFreq = 4000;
      ampAttack = 0;
      ampDecay = 0.2;
      ampSustain = 0;
      ampRelease = 0.1;
      break;
    case "sciFiDrone":
      osc1Type = "sawtooth";
      osc1Freq = 110 * pitchShift;
      osc2Type = "square";
      osc2Freq = 110 * pitchShift * 1.015;
      osc2Level = 0.5;
      filterType = "lowpass";
      filterFreq = 400;
      filterQ = 6;
      ampAttack = 3;
      ampDecay = 2;
      ampSustain = 0.8;
      ampRelease = 4;
      break;
  }

  osc1.type = osc1Type;
  osc1.frequency.setValueAtTime(osc1Freq, now);
  if (osc2Level > 0) {
    osc2.type = osc2Type;
    osc2.frequency.setValueAtTime(osc2Freq, now);
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = osc2Level;
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    osc2.start(now);
    osc2.stop(endTime);
  }

  filter.type = filterType;
  filter.frequency.setValueAtTime(
    filterFreq * (0.5 + noiseReduction * 0.5),
    now,
  );
  filter.Q.value = filterQ;

  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.8, now + ampAttack);
  gainNode.gain.linearRampToValueAtTime(
    0.8 * ampSustain,
    now + ampAttack + ampDecay,
  );
  gainNode.gain.setValueAtTime(0.8 * ampSustain, endTime - 0.5);
  gainNode.gain.linearRampToValueAtTime(0, endTime);

  if (
    patchName.includes("wobble") ||
    patchName.includes("growl") ||
    patchName.includes("sciFi")
  ) {
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = patchName.includes("sciFi") ? 0.1 : 4;
    lfoGain.gain.value = patchName.includes("sciFi") ? 100 : 200;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);
    lfo.stop(endTime);
  }

  if (distortion > 0) {
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(44100);
    const k = distortion * 100;
    for (let i = 0; i < 44100; ++i) {
      const x = (i * 2) / 44100 - 1;
      curve[i] =
        ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    shaper.curve = curve;
    osc1.connect(shaper);
    shaper.connect(filter);
  } else {
    osc1.connect(filter);
  }

  if (useNoise || noiseAdd > 0) {
    noiseSource.connect(noiseGain);
    noiseGain.gain.setValueAtTime(useNoise ? 0.3 : noiseAdd * 0.5, now);
    noiseGain.connect(filter);
  }

  filter.connect(gainNode);
  gainNode.connect(panner);
  panner.connect(masterGain);

  osc1.start(now);
  osc1.stop(endTime);
  if (useNoise || noiseAdd > 0) {
    noiseSource.start(now);
    noiseSource.stop(endTime);
  }

  activeSounds[key] = { osc1, osc2, noiseSource, gainNode };
}

function stopSound(shelfIndex, bookIndex) {
  const key = `${shelfIndex}-${bookIndex}`;
  const sound = activeSounds[key];
  if (sound) {
    const now = ctx.currentTime;
    sound.gainNode.gain.cancelScheduledValues(now);
    sound.gainNode.gain.setValueAtTime(sound.gainNode.gain.value, now);
    sound.gainNode.gain.linearRampToValueAtTime(0, now + 0.1);
    try {
      sound.osc1.stop(now + 0.1);
      if (sound.osc2) sound.osc2.stop(now + 0.1);
      if (sound.noiseSource) sound.noiseSource.stop(now + 0.1);
    } catch (e) {}
    delete activeSounds[key];
    const book = container.children[shelfIndex].children[bookIndex];
    book.style.opacity = "1";
    leftKnobs[shelfIndex].classList.remove("active");
    sphere.classList.remove("active");
  }
}

// --- ЗАПИСЬ ---
let isRecording = false;
let mediaRecorder;
let recordedChunks = [];
let recordedBuffer;

const recBtn = document.getElementById("recBtn");
const playBtn = document.getElementById("playBtn");
const saveBtn = document.getElementById("saveBtn");
const againBtn = document.getElementById("againBtn");

recBtn.addEventListener("click", () => {
  if (isRecording) {
    mediaRecorder.stop();
    isRecording = false;
    recBtn.style.backgroundColor = "var(--dark-red)";
  } else {
    recordedChunks = [];
    mediaRecorder = new MediaRecorder(dest.stream);
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) recordedChunks.push(e.data);
    };
    mediaRecorder.onstop = () => {
      recordedBuffer = new Blob(recordedChunks, { type: "audio/webm" });
    };
    mediaRecorder.start();
    isRecording = true;
    recBtn.style.backgroundColor = "#fff";
  }
});

playBtn.addEventListener("click", () => {
  if (recordedBuffer) new Audio(URL.createObjectURL(recordedBuffer)).play();
});

againBtn.addEventListener("click", () => {
  recordedBuffer = null;
  recordedChunks = [];
  alert("Запись очищена");
});

saveBtn.addEventListener("click", () => {
  if (recordedBuffer) {
    const url = URL.createObjectURL(recordedBuffer);
    const a = document.createElement("a");
    a.href = url;
    a.download = "book_music.webm";
    a.click();
  } else {
    alert("Сначала сделай запись!");
  }
});

document.body.addEventListener(
  "click",
  () => {
    if (ctx.state === "suspended") ctx.resume();
  },
  { once: true },
);
