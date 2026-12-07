// ============================================================================
// 櫻花村學園物語 - 拼豆偶像像素娃娃風 × 豐富生機方塊城鎮 RPG (最終定稿版)
// ============================================================================

// === 1. 原創多風格晶片 BGM 與音效合成引擎 (零外部音檔依賴) ===
const AudioEngine = {
  ctx: null,
  bgmEnabled: true,
  sfxEnabled: true,
  volume: 0.35,
  currentTrack: "",
  stepIndex: 0,
  timerId: null,

  tracks: {
    lolita: {
      tempo: 260, wave: "sine", bassWave: "triangle",
      notes: [659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33, 659.25, 880, 783.99, 659.25, 523.25],
      bass:  [261.63, 329.63, 392.00, 329.63, 220.00, 261.63, 349.23, 392.00]
    },
    knight: {
      tempo: 280, wave: "square", bassWave: "sawtooth",
      notes: [392.00, 523.25, 523.25, 659.25, 587.33, 523.25, 493.88, 523.25, 659.25, 783.99, 659.25, 523.25],
      bass:  [130.81, 196.00, 130.81, 196.00, 146.83, 196.00, 130.81, 196.00]
    },
    mage: {
      tempo: 310, wave: "triangle", bassWave: "sine",
      notes: [440.00, 523.25, 659.25, 830.61, 987.77, 830.61, 659.25, 523.25, 493.88, 587.33, 739.99, 880.00],
      bass:  [110.00, 164.81, 130.81, 196.00, 123.47, 185.00, 110.00, 164.81]
    },
    healer: {
      tempo: 380, wave: "sine", bassWave: "sine",
      notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.00, 698.46, 523.25, 587.33, 659.25, 523.25],
      bass:  [130.81, 196.00, 174.61, 220.00, 146.83, 220.00, 130.81, 196.00]
    },
    archer: {
      tempo: 250, wave: "triangle", bassWave: "triangle",
      notes: [587.33, 659.25, 880.00, 987.77, 1174.66, 987.77, 880.00, 659.25, 587.33, 440.00, 587.33, 659.25],
      bass:  [146.83, 220.00, 196.00, 220.00, 146.83, 220.00, 164.81, 220.00]
    },
    thief: {
      tempo: 220, wave: "square", bassWave: "triangle",
      notes: [329.63, 392.00, 493.88, 523.25, 493.88, 392.00, 369.99, 329.63, 493.88, 587.33, 659.25, 493.88],
      bass:  [82.41, 123.47, 98.00, 123.47, 82.41, 123.47, 92.50, 123.47]
    },
    princess: {
      tempo: 300, wave: "sine", bassWave: "triangle",
      notes: [783.99, 659.25, 523.25, 880.00, 783.99, 659.25, 987.77, 880.00, 783.99, 1046.50, 987.77, 783.99],
      bass:  [261.63, 329.63, 392.00, 349.23, 440.00, 523.25, 392.00, 493.88]
    },
    alchemist: {
      tempo: 230, wave: "triangle", bassWave: "square",
      notes: [523.25, 622.25, 783.99, 622.25, 587.33, 739.99, 880.00, 739.99, 523.25, 783.99, 1046.50, 783.99],
      bass:  [130.81, 196.00, 146.83, 220.00, 130.81, 196.00, 155.56, 196.00]
    },
    boss: {
      tempo: 185, wave: "sawtooth", bassWave: "sawtooth",
      notes: [293.66, 311.13, 440.00, 466.16, 440.00, 349.23, 311.13, 293.66, 587.33, 554.37, 466.16, 440.00],
      bass:  [73.42, 73.42, 87.31, 77.78, 73.42, 73.42, 110.00, 77.78]
    }
  },

  init() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    } catch (e) {}
  },

  setTrack(trackName) {
    if (!this.tracks[trackName]) trackName = "lolita";
    if (this.currentTrack === trackName && this.timerId) return;
    this.currentTrack = trackName;
    this.stepIndex = 0;
    if (this.timerId) clearInterval(this.timerId);

    const tr = this.tracks[trackName];
    this.timerId = setInterval(() => {
      if (!this.bgmEnabled || this.volume <= 0.01) return;
      this.init();
      if (!this.ctx) return;
      const note = tr.notes[this.stepIndex % tr.notes.length];
      const bass = tr.bass[this.stepIndex % tr.bass.length];
      this.playNote(note, tr.wave, (tr.tempo / 1000) * 0.85, this.volume * 0.14);
      if (this.stepIndex % 2 === 0) {
        this.playNote(bass, tr.bassWave, (tr.tempo / 1000) * 1.4, this.volume * 0.12);
      }
      this.stepIndex++;
    }, tr.tempo);
  },

  playNote(freq, type, duration, vol) {
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(max(0.001, vol), t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + duration);
    } catch (e) {}
  },

  sfx(freq, type, duration, delay = 0, volScale = 0.22) {
    if (!this.sfxEnabled || this.volume <= 0.01) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(max(0.001, this.volume * volScale), t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + duration);
    } catch (e) {}
  },

  click() { this.sfx(680, "square", 0.07); },
  step() { this.sfx(155, "triangle", 0.04, 0, 0.1); },
  door() { this.sfx(392, "triangle", 0.08, 0); this.sfx(523.25, "triangle", 0.12, 0.07); },
  jump() { this.sfx(320, "square", 0.08, 0); this.sfx(540, "square", 0.12, 0.06); },
  talk() { this.sfx(440, "square", 0.07, 0); this.sfx(587, "square", 0.09, 0.07); },
  collect() { this.sfx(587.3, "square", 0.08, 0); this.sfx(880, "square", 0.08, 0.07); this.sfx(1174.6, "square", 0.22, 0.14); },
  heal() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => this.sfx(n, "sine", 0.18, i * 0.08, 0.25)); },
  laser() { this.sfx(880, "sawtooth", 0.12, 0); this.sfx(220, "sawtooth", 0.25, 0.08); },
  hurt() { this.sfx(196, "sawtooth", 0.14, 0); this.sfx(130.8, "sawtooth", 0.22, 0.12); },
  victory() { [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((n, i) => this.sfx(n, "square", 0.16, i * 0.13)); },
  gacha() { [392, 440, 494, 523, 587, 659, 784, 1046].forEach((n, idx) => this.sfx(n, "square", 0.07, idx * 0.05)); }
};

// === 2. 原生鍵盤狀態監聽器 ===
const keysHeld = {};
window.addEventListener("keydown", (e) => {
  const blockKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"];
  if (blockKeys.includes(e.code) || blockKeys.includes(e.key)) {
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    e.preventDefault();
  }
  keysHeld[e.code] = true;
  if (e.key) keysHeld[e.key.toLowerCase()] = true;
}, { passive: false });

window.addEventListener("keyup", (e) => {
  keysHeld[e.code] = false;
  if (e.key) keysHeld[e.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
  for (let k in keysHeld) keysHeld[k] = false;
});

// === 3. 拼豆偶像像素繪圖引擎 ===
const P = 4;

function drawPixelGrid(matrix, palette, centerX, bottomY, scaleUnit = P, flipX = 1) {
  noStroke();
  const rows = matrix.length;
  const cols = matrix[0].length;
  const startX = Math.round(centerX - (cols * scaleUnit) / 2);
  const startY = Math.round(bottomY - rows * scaleUnit);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const key = matrix[r][c];
      if (key === "." || !palette[key]) continue;
      fill(palette[key]);
      const drawCol = flipX === 1 ? c : (cols - 1 - c);
      rect(
        startX + drawCol * scaleUnit,
        startY + r * scaleUnit,
        scaleUnit,
        scaleUnit
      );
    }
  }
}

const BEAD_LOLITA_IDLE = [
  "....OO....OO....",
  "...ORRO..ORRO...",
  "..OORRRROOOORRO.",
  ".OOHLLLLLLLLHOO.",
  ".OHHHLLLLLLHHHO.",
  "OHHSSSSSSSSSSHHO",
  "OHHSSESSSSESHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSBBSSSSBBSHHO",
  ".OHHSSSSSSSSHHHO",
  "OHH.OOWRRWOO.HHO",
  "OH.OSCCCCCCSO.HO",
  "OH.OCCCCCCCCO.HO",
  ".OOCCCCCCCCCCOO.",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_LOLITA_WALK = [
  "....OO....OO....",
  "...ORRO..ORRO...",
  "..OORRRROOOORRO.",
  ".OOHLLLLLLLLHOO.",
  ".OHHHLLLLLLHHHO.",
  "OHHSSSSSSSSSSHHO",
  "OHHSSESSSSESHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSBBSSSSBBSHHO",
  ".OHHSSSSSSSSHHHO",
  "OHH.OOWRRWOO.HHO",
  "OH.OSCCCCCCSO.HO",
  "OH.OCCCCCCCCO.HO",
  ".OOCCCCCCCCCCOO.",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "..OOWW....WWOO..",
  "..OOKK....KKOO..",
  "...OO......OO..."
];

const BEAD_RUBY = [
  "....OOOOOOOO....",
  "..OOHLLLLLLHOO..",
  ".ORROHHHHHHHHOO.",
  "ORRRHHHHHHHHHHHO",
  "OHHHSSSSSSSSHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSBBSSSSBBSHHO",
  ".OHHSSSSSSSSHHHO",
  "..OOCCCCCCCCOO..",
  ".OSCCCCCCCCCCSO.",
  ".OAAWWWWWWWWAAO.",
  ".OCCCCCCCCCCCCO.",
  "..OARRAWWWRRAO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_PRINCESS = [
  "..OOO......OOO..",
  ".ORROOOOOOOORRO.",
  "ORRRHLLLLLLHRRRO",
  "OHHHLLLLLLLLHHHO",
  "OHHHSSSSSSSSHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSBBSSSSBBSHHO",
  ".OHHSSSSSSSSHHHO",
  "OHH.OOWRRWOO.HHO",
  "OH.OSCCCCCCSO.HO",
  "..OCCCCCCCCCCO..",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_MAGE = [
  ".....OOOOOO.....",
  "...OOHHYYHHOO...",
  "..OOHLLLLLLHOO..",
  ".OOHHHHHHHHHHOO.",
  ".OHHSSSSSSSSHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSSESSSSESHHHO",
  "OHHSBBSSSSBBSHHO",
  "OHHHSSSSSSSSHHHO",
  "OHH.OOWRRWOO.HHO",
  "OH.OSCCCCCCSO.HO",
  "OH.OCCCCCCCCO.HO",
  ".OOAAWWWWWWAAOO.",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_HEALER = [
  ".OOOO......OOOO.",
  "OHLLHOOOOOOHLLHO",
  "OHHYYHHHHHHYYHHO",
  ".OHHHLLLLLLHHHO.",
  ".OHHSSSSSSSSHHHO",
  ".OHSSESSSSESSSHO",
  ".OHSSESSSSESSSHO",
  ".OHSBBSSSSBBSSHO",
  "..OHSSSSSSSSSHO.",
  "...OOWWRRWWOO...",
  "..OSCCCCCCCCSO..",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_ARCHER = [
  ".....OOOOOO.....",
  "...OOHLLLLHOO...",
  "..OOHHHHHHHHHOO.",
  ".OOHYYHHHHHHHOO.",
  ".OHHSSSSSSSSHHHO",
  ".OHSSESSSSESSSHO",
  ".OHSSESSSSESSSHO",
  ".OHSBBSSSSBBSSHO",
  "..OHSSSSSSSSSHO.",
  "...OOCCCCCCOO...",
  "..OSCCCCCCCCSO..",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_KNIGHT = [
  "....OOOOOO.OOO..",
  "..OOHLLLLHOORRO.",
  ".OOHHHHHHHHOOHO.",
  ".OHHSSSSSSSSHHHO",
  ".OHSSESSSSESSSHO",
  ".OHSSESSSSESSSHO",
  ".OHSBBSSSSBBSSHO",
  "..OHSSSSSSSSSHO.",
  "...OOWWRRWWOO...",
  "..OSCCCCCCCCSO..",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const BEAD_THIEF = [
  "....OOOOOOOO....",
  "..OOHLLLLLLHOO..",
  ".OOHHHHHHHHHHOO.",
  ".OHHSSSSSSSSHHHO",
  ".OHSSESSSSESSSHO",
  ".OHSSESSSSESSSHO",
  "OHHSBBSSSSBBSHHO",
  "OHHHSSSSSSSSHHHO",
  "OHH.OOWRRWOO.HHO",
  "OH.OSCCCCCCSO.HO",
  "..OAAWWWWWWAAO..",
  "..OCCCCCCCCCCO..",
  "...OOWW..WWOO...",
  "...OOKK..KKOO...",
  "....OO....OO...."
];

const SPRITE_ROSALIA = [
  "........PP..RR..PP............",
  "......PPPP.RRRR.PPPP..........",
  ".....PPP..RRRRRR..PPP......YY.",
  "....PP..SSSSSSSSSS..PP....YRRY",
  "...PP..SSSSSSSSSSSS..PP...YYYY",
  "..PP..SSSSHHHHHHSSSS..PP...YY.",
  "..P..SSSSHHHHHHHHSSSS..P...GG.",
  ".PP..SSSHHEESSSSEEHSSS..PP.GG.",
  ".P..SSSSHHESSSSSSEHSSSS..P.GG.",
  ".P..SSSSBBSSSSSSSSBBSSS..P.GG.",
  ".P..SSSSSHHHHHHHHHSSSSS..P.GG.",
  "PP..SSSSSS..KKKK..SSSSSS.PPGG.",
  "P..SSSSSS..KKYYKK..SSSSSS.PGG.",
  "P..SSSSS..SKKRRKKS..SSSSS.PGG.",
  "P..SSSS..KKKKKKKKKK..SSSS.PGG.",
  "P..SSSS.KKKYYYYYYKKK.SSSS.PGG.",
  "P..PPP..RRRRRRRRRRRR..PPP..GG.",
  "P..PPP.KKRRRRRRRRRRKK.PPP..GG.",
  "..PPPP.WWWWWWWWWWWWWW.PPPP.GG.",
  "..PPP.KKKKKKKKKKKKKKKK.PPP.GG.",
  "..PPP.RRRRYYYYYYYYRRRR.PPP.GG.",
  ".PPPP.KKKKRRRRRRRRKKKK.PPPPGG.",
  ".PPP.WWWWWWWWWWWWWWWWWW.PPPGG.",
  ".PPP.KKKKKKKKKKKKKKKKKK.PPPGG.",
  ".PP..RRRRRRRRRRRRRRRRRR..PPGG.",
  ".....YYYY..........YYYY....GG."
];

const SPRITE_HAT_CROWN = ["...O..OO..O...", "..OYYYYYYYYO..", "..OOOOOOOOOO.."];
const SPRITE_HAT_FOX = ["..OO......OO..", ".ORRO....ORRO.", "OWWWWWWWWWWWWO", "OWWRWWRRWWRWWO", ".OOOOOOOOOOOO."];
const SPRITE_HAT_WITCH = ["......OO......", ".....OPPO.....", "....OPPPPO....", "...OPPYYPPO...", "..OOOOOOOOOO.."];

const SPRITE_SHIBA = ["..O......O..", ".OOO....OOO.", ".OOOOOOOOOO.", ".OOEOOOEOOO.", ".OOWOOOOOWO.", ".OOCCCCCCOO.", "..CCCNNCCC..", "...OOOOOO...", "..OOOOOOOO..", "..OOOOOOOO..", "..OO.OO.OO..", "..CC....CC.."];
const SPRITE_CAT = ["..W......W..", ".WPW....WPW.", ".WWWWWWWWWW.", ".WWEWWWWEWW.", ".WWWWYYWWWW.", ".WWBWWWWBWW.", "..WWWWWWWW..", "..RRRRRRRR..", "..WWWYYWWW..", "..WWWWWWWW..", "..WW.WW.WW..", "..WW....WW.."];
const SPRITE_FAIRY = ["..CC....CC..", ".CCCC..CCCC.", ".CC.YYYY.CC.", "...YYYYYY...", "...YEWWEY...", "....YYYY....", ".....YY....."];

const SPRITE_CHEST = [
  "..OOOOOOOO..",
  ".OTTTTTTTTO.",
  "OTTTTTTTTTTO",
  "OYYYYYYYYYYO",
  "OTTTTYYTTTTO",
  "OTTTTTTTTTTO",
  ".OOOOOOOOOO."
];

const BUILDING_PAGODA_CASTLE = [
  "...........OO...........",
  "..........OYYO..........",
  "........OORRRROO........",
  "......OORRRRRRRROO......",
  "....OORRRRRRRRRRRROO....",
  "..OOYYYYYYYYYYYYYYYYOO..",
  "....OOWWWWWWWWWWWWOO....",
  "....OOWBBWWYYWWBBWOO....",
  "..OORRRRRRRRRRRRRRRROO..",
  "OOYYYYYYYYYYYYYYYYYYYYOO",
  "..OOWWWWWWWWWWWWWWWWOO..",
  "..OOWBBWWWDDDDWWWBBWOO..",
  "..OOWWWWWWDDDDWWWWWWOO..",
  "..OOOOOOOOOOOOOOOOOOOO.."
];

const BUILDING_TOWN_HOUSE = [
  ".......OOOOOOOOOO.......",
  ".....OORRRRRRRRRROO.....",
  "...OORRRRRRRRRRRRRROO...",
  ".OOYYYYYYYYYYYYYYYYYYOO.",
  "..OOWWWWWWWWWWWWWWWWOO..",
  "..OOWBBWWWWWWWWWWBBWOO..",
  "..OOWWWWWWDDDDWWWWWWOO..",
  "..OOWWWWWWDDDDWWWWWWOO..",
  "..OOOOOOOOOOOOOOOOOOOO.."
];

const BUILDING_MAGIC_TOWER = [
  ".........OO.........",
  "........OYYO........",
  ".......OPPPPO.......",
  "......OPPPPPPO......",
  ".....OPPPPPPPPO.....",
  "....OOYYYYYYYYOO....",
  ".....OOWWWWWWOO.....",
  ".....OOWYYYYWOO.....",
  ".....OOWWWWWWOO.....",
  "....OOWWDDDDWWOO....",
  "....OOWWDDDDWWOO....",
  "....OOOOOOOOOOOO...."
];

const PIXEL_ROUND_TREE = [
  "....OOOOOO....",
  "..OOGGLLGGOO..",
  ".OOGGLLLLGGOO.",
  "OOGGGGGGGGGGOO",
  "OOGGGGGGGGGGOO",
  ".OODDDDDDDDOO.",
  "..OOOOOOOOOO..",
  ".....OTTO.....",
  ".....OTTO.....",
  "....OOOOOO...."
];

// === 4. 全域遊戲狀態、時間系統與大型世界設定 ===
const WORLD_W = 3200;
const WORLD_H = 2400;

let gameState = "TITLE";
let playerName = "小櫻";
let nameInput;

let score = 0;
let coins = 150;
let maxHp = 5;
let hp = 5;
let invulnTimer = 0;
let speedBoostTimer = 0;
let stepSoundTimer = 0;
let waterSplashTimer = 0;

let gameMinutes = 8 * 60;
let timePhase = "MORNING";

let player = {
  id: "hero_lolita",
  role: "粉紅雙馬尾蘿莉塔少女",
  x: 1600, y: 1240, z: 0, vz: 0,
  baseSpeed: 5.2,
  facing: 1,
  isMoving: false,
  walkCycle: 0,
  hat: "none",
  outfit: "lolita",
  pet: "none"
};
let petPos = { x: 1550, y: 1240 };

let cam = {
  x: 1600, y: 1240,
  targetX: 1600, targetY: 1240,
  zoom: 1.0, targetZoom: 1.0,
  angle: 0, targetAngle: 0,
  isDragging: false,
  dragStartX: 0, dragStartY: 0,
  camStartX: 0, camStartY: 0,
  freePanMode: false,
  viewPreset: "CLOSE"
};

let buildings = [];
let activeBuilding = null;
let indoorPlayer = { x: 400, y: 460 };
let returnOutdoorPos = { x: 1600, y: 1240 };

let npcs = [];
let relics = [];
let relicUnlockPopup = { active: false, timer: 0, relic: null };
let portalUnlocked = false;
let portalAnimTimer = 0;

let outdoorTrees = [];
let streetLamps = [];
let worldCoins = [];
let sheepList = [];

const gachaPool = [
  { id: "princess", name: "銀白雙馬尾女僕裝", type: "outfit", desc: "銀白雙馬尾搭配藍色雙蝴蝶結禮服" },
  { id: "healer", name: "焦糖團子聖光裝", type: "outfit", desc: "可愛雙團子頭與金絲帶純白洋裝" },
  { id: "mage", name: "紫羅蘭星辰長捲髮", type: "outfit", desc: "夢幻紫大波浪捲髮與星光法袍" },
  { id: "crown", name: "純金小皇冠", type: "hat", desc: "閃耀著童話光芒的迷你皇冠" },
  { id: "foxMask", name: "祭典白狐面具", type: "hat", desc: "和風神社祭典白狐面具" },
  { id: "witchHat", name: "星星魔法帽", type: "hat", desc: "綴有金色星星的紫色尖帽" },
  { id: "shiba", name: "跟班小柴犬", type: "pet", desc: "忠心可愛的赤柴夥伴" },
  { id: "cat", name: "幸運招財貓", type: "pet", desc: "繫著金鈴鐺的白貓夥伴" },
  { id: "fairy", name: "櫻花光精靈", type: "pet", desc: "散發溫暖光芒的迷你精靈" },
  { id: "potion", name: "生命回復藥水", type: "item", desc: "飲用後立刻回復 2 顆愛心" },
  { id: "dango", name: "加速三色糰子", type: "item", desc: "食用後移動速度提升 15 秒" }
];
let inventory = [];
let activeNPC = null;
let shopTab = "GACHA";
let systemMsg = "花費 50 金幣抽一次和風轉蛋！";

let healAnimTimer = 0;
let boss = {
  x: 0, y: 0,
  phase: 1,
  phaseTimer: 0,
  vulnerable: false,
  lasers: [],
  vines: [],
  safeZones: [],
  gemOrder: [],
  gemStep: 0,
  pillars: []
};

let endingTimer = 0;
let confetti = [];
let transition = { active: false, alpha: 0, targetState: "PLAYING" };

let worldPetals = [];
let titlePetals = [];
let flowers = [];
let butterflies = [];
let fireflies = [];

// === 5. 初始化八大明快城鎮領地、獨立 NPC、專屬聖物與野外生態 ===
function initWorldData() {
  buildings = [
    {
      id: "b_lolita", name: "粉紅蘿莉塔領地", buildingName: "粉紅薔薇城堡", track: "lolita",
      territoryX: 1300, territoryY: 1300, territoryW: 720, territoryH: 520,
      grassA: "#a3d977", grassB: "#92cc66", wallColor: "#f8bbd0", roofColor: "#ff758f",
      signPos: { x: 1660, y: 1765 },
      x: 1660, y: 1500, scale: 8,
      colBox: { x: 1564, y: 1410, w: 192, h: 90 },
      door: { x: 1660, y: 1515 },
      indoorTheme: { wall: "#59384d", floor: "#f7cad0", carpet: "#ff4d6d", accent: "#ffdf6b" },
      chest: { x: 580, y: 240, opened: false, rewardCoins: 80, label: "草莓馬卡龍禮盒" },
      npcId: "npc_lolita_friend"
    },
    {
      id: "b_princess", name: "公主領地", buildingName: "皇家玫瑰宮殿", track: "princess",
      territoryX: 200, territoryY: 220, territoryW: 680, territoryH: 580,
      grassA: "#99d98c", grassB: "#84cc78", wallColor: "#fff3b0", roofColor: "#ff8fab",
      signPos: { x: 540, y: 745 },
      x: 540, y: 470, scale: 8,
      colBox: { x: 444, y: 380, w: 192, h: 90 },
      door: { x: 540, y: 485 },
      indoorTheme: { wall: "#4a3b52", floor: "#f4e1d2", carpet: "#ff8fab", accent: "#ffd166" },
      chest: { x: 220, y: 240, opened: false, rewardCoins: 90, label: "王室金幣寶箱" },
      npcId: "npc_princess"
    },
    {
      id: "b_knight", name: "騎士領地", buildingName: "銀白騎士堡壘", track: "knight",
      territoryX: 200, territoryY: 1350, territoryW: 680, territoryH: 590,
      grassA: "#8ecae6", grassB: "#7ab8d9", wallColor: "#e5e9f0", roofColor: "#3b6ea5",
      signPos: { x: 540, y: 1885 },
      x: 540, y: 1590, scale: 8,
      colBox: { x: 444, y: 1500, w: 192, h: 90 },
      door: { x: 540, y: 1605 },
      indoorTheme: { wall: "#2e3440", floor: "#81a1c1", carpet: "#3b6ea5", accent: "#e5e9f0" },
      chest: { x: 580, y: 250, opened: false, rewardCoins: 80, label: "騎士團補給箱" },
      npcId: "npc_knight"
    },
    {
      id: "b_mage", name: "魔法師領地", buildingName: "星辰魔法高塔", track: "mage",
      territoryX: 930, territoryY: 180, territoryW: 580, territoryH: 560,
      grassA: "#b8c0ff", grassB: "#a3adfa", wallColor: "#e0aaff", roofColor: "#7b5294",
      signPos: { x: 1220, y: 690 },
      x: 1220, y: 420, scale: 8,
      colBox: { x: 1156, y: 330, w: 128, h: 90 },
      door: { x: 1220, y: 435 },
      indoorTheme: { wall: "#1f1b38", floor: "#3b3355", carpet: "#7b5294", accent: "#ffdf6b" },
      chest: { x: 220, y: 240, opened: false, rewardCoins: 90, label: "星光魔導寶箱" },
      npcId: "npc_mage"
    },
    {
      id: "b_healer", name: "治療師領地", buildingName: "聖光白色聖堂", track: "healer",
      territoryX: 1730, territoryY: 180, territoryW: 600, territoryH: 560,
      grassA: "#b5e48c", grassB: "#99d98c", wallColor: "#ffffff", roofColor: "#ffd166",
      signPos: { x: 2030, y: 690 },
      x: 2030, y: 420, scale: 8,
      colBox: { x: 1950, y: 335, w: 160, h: 85 },
      door: { x: 2030, y: 435 },
      indoorTheme: { wall: "#5c6b73", floor: "#f8f9fa", carpet: "#f5d77f", accent: "#a3be8c" },
      chest: { x: 580, y: 240, opened: false, rewardCoins: 80, label: "聖堂祝福藥箱" },
      npcId: "npc_healer"
    },
    {
      id: "b_archer", name: "弓箭手領地", buildingName: "翡翠精靈木屋", track: "archer",
      territoryX: 2410, territoryY: 260, territoryW: 660, territoryH: 670,
      grassA: "#76c893", grassB: "#52b69a", wallColor: "#f4e1d2", roofColor: "#2d6a4f",
      signPos: { x: 2740, y: 880 },
      x: 2740, y: 540, scale: 8,
      colBox: { x: 2660, y: 455, w: 160, h: 85 },
      door: { x: 2740, y: 555 },
      indoorTheme: { wall: "#2d4a36", floor: "#a3b18a", carpet: "#588157", accent: "#ffdf6b" },
      chest: { x: 220, y: 250, opened: false, rewardCoins: 80, label: "精靈樹洞寶箱" },
      npcId: "npc_archer"
    },
    {
      id: "b_alchemist", name: "藥劑師領地", buildingName: "大型鍊金工房", track: "alchemist",
      territoryX: 2410, territoryY: 1330, territoryW: 660, territoryH: 650,
      grassA: "#90e0ef", grassB: "#72d6e8", wallColor: "#f8f9fa", roofColor: "#ff70a6",
      signPos: { x: 2740, y: 1930 },
      x: 2740, y: 1580, scale: 8,
      colBox: { x: 2660, y: 1495, w: 160, h: 85 },
      door: { x: 2740, y: 1595 },
      indoorTheme: { wall: "#2b3a42", floor: "#8d99ae", carpet: "#74c69d", accent: "#ff70a6" },
      chest: { x: 580, y: 250, opened: false, rewardCoins: 90, label: "鍊金術師秘寶箱" },
      npcId: "npc_alchemist"
    },
    {
      id: "b_thief", name: "盜賊領地", buildingName: "暗影寶藏神殿", track: "thief",
      territoryX: 1250, territoryY: 1890, territoryW: 740, territoryH: 470,
      grassA: "#cdb4db", grassB: "#bda0cc", wallColor: "#e5e9f0", roofColor: "#5a3d7a",
      signPos: { x: 1620, y: 2310 },
      x: 1620, y: 2110, scale: 8,
      colBox: { x: 1524, y: 2020, w: 192, h: 90 },
      door: { x: 1620, y: 2125 },
      indoorTheme: { wall: "#16161d", floor: "#333344", carpet: "#5a3d7a", accent: "#ffdf6b" },
      chest: { x: 220, y: 240, opened: false, rewardCoins: 100, label: "暗影公會密庫" },
      npcId: "npc_thief"
    }
  ];

  outdoorTrees = [
    { x: 110, y: 220, pink: true }, { x: 115, y: 420, pink: false }, { x: 110, y: 650, pink: true },
    { x: 120, y: 920, pink: false }, { x: 260, y: 940, pink: true }, { x: 420, y: 910, pink: false },
    { x: 820, y: 920, pink: true }, { x: 960, y: 880, pink: false }, { x: 1120, y: 910, pink: true },
    { x: 1350, y: 890, pink: true }, { x: 1850, y: 890, pink: true }, { x: 2080, y: 910, pink: false },
    { x: 2240, y: 880, pink: true }, { x: 3110, y: 380, pink: true }, { x: 3110, y: 740, pink: false },
    { x: 110, y: 1320, pink: false }, { x: 115, y: 1680, pink: true }, { x: 120, y: 2080, pink: false },
    { x: 340, y: 2120, pink: true }, { x: 640, y: 2140, pink: false }, { x: 940, y: 2100, pink: true },
    { x: 1080, y: 1580, pink: false }, { x: 1080, y: 1840, pink: true },
    { x: 2180, y: 1480, pink: true }, { x: 2180, y: 1760, pink: false }, { x: 2180, y: 2080, pink: true },
    { x: 2480, y: 2140, pink: false }, { x: 2820, y: 2120, pink: true }, { x: 3110, y: 1520, pink: true },
    { x: 3110, y: 1880, pink: false }
  ];

  streetLamps = [
    { x: 660, y: 1110 }, { x: 980, y: 1110 }, { x: 1320, y: 1110 },
    { x: 1880, y: 1110 }, { x: 2220, y: 1110 }, { x: 2560, y: 1110 },
    { x: 1554, y: 660 }, { x: 1554, y: 880 }, { x: 1554, y: 1380 }, { x: 1554, y: 1820 },
    { x: 530, y: 860 }, { x: 530, y: 1260 }, { x: 2700, y: 980 }, { x: 2700, y: 1260 }
  ];

  worldCoins = [
    { x: 320, y: 1060, taken: false }, { x: 780, y: 1060, taken: false },
    { x: 1180, y: 980, taken: false }, { x: 1980, y: 980, taken: false },
    { x: 2380, y: 1060, taken: false }, { x: 2920, y: 1140, taken: false },
    { x: 1080, y: 1420, taken: false }, { x: 1080, y: 1960, taken: false },
    { x: 2180, y: 1360, taken: false }, { x: 2180, y: 1940, taken: false },
    { x: 480, y: 2160, taken: false }, { x: 860, y: 2160, taken: false },
    { x: 2420, y: 2160, taken: false }, { x: 2940, y: 2160, taken: false },
    { x: 1600, y: 820, taken: false }
  ];

  sheepList = [
    { baseX: 340, baseY: 1010, phase: 0.4 },
    { baseX: 430, baseY: 1030, phase: 2.1 },
    { baseX: 520, baseY: 995, phase: 4.0 }
  ];

  relics = [
    { id: "r_lolita", owner: "粉紅蘿莉塔少女", name: "永恆薔薇胸針", color: "#ff758f", desc: "由粉色寶石與純白玫瑰交織而成的華麗胸針，散發溫暖花香。", collected: false },
    { id: "r_knight", owner: "銀白盔甲騎士", name: "誓約之盾", color: "#88c0d0", desc: "象徵無畏勇氣與守護信念的神聖銀藍盾牌。", collected: false },
    { id: "r_mage", owner: "紫袍魔法師", name: "星月魔法書", color: "#b48ead", desc: "記載著古老星辰與夜空奧秘的紫色魔導書。", collected: false },
    { id: "r_healer", owner: "聖光治療師", name: "生命之淚", color: "#eceff4", desc: "蘊含純淨治癒力量的透明聖光寶石。", collected: false },
    { id: "r_archer", owner: "森林弓箭手", name: "精靈之弦", color: "#a3be8c", desc: "凝聚翡翠森林風精靈祝福的神秘長弓弦。", collected: false },
    { id: "r_thief", owner: "黑兜帽盜賊", name: "幻影之鑰", color: "#ebcb8b", desc: "能夠開啟世界一切隱藏寶庫與結界的黃金秘鑰。", collected: false },
    { id: "r_princess", owner: "王國童話公主", name: "王冠之心", color: "#ff8fab", desc: "象徵王國榮耀與愛民之心的粉金色鑽石。", collected: false },
    { id: "r_alchemist", owner: "實驗藥劑師", name: "永恆藥劑", color: "#74c69d", desc: "在鍊金爐中歷經千次調配而成的七彩發光魔藥。", collected: false }
  ];

  npcs = [
    {
      id: "npc_lolita_friend", name: "甜點師露比", role: "蘿莉塔甜點師",
      buildingId: "b_lolita", relicId: "r_lolita",
      sprite: BEAD_RUBY,
      palette: { O: "#2c1e26", H: "#ff85a1", L: "#ffc2d1", S: "#ffe8d6", E: "#2c1e26", B: "#ff9ebb", W: "#ffffff", R: "#e04868", C: "#2d6a4f", A: "#ff758f", K: "#4a2c2a" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 1490, y: 1580, chat: "早安！趁著早晨陽光，我正在粉紅花園採集新鮮薔薇花露呢！" },
        NOON:    { x: 1810, y: 1560, chat: "中午茶會時間到了！快進粉紅城堡裡面找我領取聖物吧！" },
        DUSK:    { x: 1510, y: 1620, chat: "黃昏的粉橘色天空跟草莓馬卡龍最配了～" },
        NIGHT:   { x: 1660, y: 1570, chat: "夜晚的城堡點亮了暖暖的燈火，進去室內聊聊吧！" }
      },
      story: "我是守護粉紅薔薇城堡的甜點師露比。這枚「永恆薔薇胸針」見證了櫻花村最甜美的友情約定！",
      question: "【夢幻烘焙・文化】日本傳統點心「三色糰子」不包含哪種顏色？",
      options: ["A. 櫻花粉紅", "B. 艾草綠色", "C. 靛青藍色"],
      answer: 2, reward: 60, solved: false
    },
    {
      id: "npc_knight", name: "亞瑟騎士", role: "銀白盔甲騎士",
      buildingId: "b_knight", relicId: "r_knight",
      sprite: BEAD_KNIGHT,
      palette: { O: "#1d263b", H: "#274c77", L: "#6096ba", S: "#ffe8d6", E: "#1d263b", B: "#ff9ebb", W: "#ffffff", R: "#ffdf6b", C: "#4ea8de", A: "#bde0fe", K: "#2b2d42" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 690, y: 1620, chat: "早晨最適合揮劍鍛鍊！想接受騎士試煉的話請進入堡壘！" },
        NOON:    { x: 400, y: 1660, chat: "正午太陽正烈，我在巡視騎士堡壘的防線。" },
        DUSK:    { x: 690, y: 1680, chat: "夕陽西下，守護村莊的使命一刻也不能鬆懈。" },
        NIGHT:   { x: 540, y: 1650, chat: "深夜由我來守夜，進入堡壘內可以向我挑戰聖物試煉。" }
      },
      story: "身為銀白騎士團長，我立誓守護櫻花村的和平。通過我的勇氣考驗，這面「誓約之盾」就託付給你了！",
      question: "【騎士試煉・日文】「謝謝」的日文平假名寫法是哪一個？",
      options: ["A. ありがとう", "B. さようなら", "C. おはよう"],
      answer: 0, reward: 60, solved: false
    },
    {
      id: "npc_mage", name: "星辰梅林", role: "紫袍魔法師",
      buildingId: "b_mage", relicId: "r_mage",
      sprite: BEAD_MAGE,
      palette: { O: "#241734", H: "#7b2cbf", L: "#c77dff", S: "#ffe8d6", E: "#241734", B: "#ff9ebb", W: "#ffffff", R: "#e04868", Y: "#ffdf6b", C: "#ff4d6d", A: "#ffccd5", K: "#4a1c40" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 1060, y: 480, chat: "早安冒險者，星辰魔法塔內收藏著古老的魔法知識。" },
        NOON:    { x: 1370, y: 480, chat: "白天的星象雖然隱沒，但魔力依然在塔內流動。" },
        DUSK:    { x: 1090, y: 520, chat: "黃昏是晝夜交替的魔力時刻，進去塔裡看看吧！" },
        NIGHT:   { x: 1370, y: 540, chat: "看這片璀璨星空！夜晚正是星月魔法書力量最強的時候！" }
      },
      story: "我世代研讀星象與程式奧秘。「星月魔法書」能指引迷途者找到通往薔薇女王殿堂的道路。",
      question: "【魔法奧秘・程式】p5.js 中每秒重複執行畫面更新的是哪個函式？",
      options: ["A. setup()", "B. draw()", "C. preload()"],
      answer: 1, reward: 70, solved: false
    },
    {
      id: "npc_healer", name: "聖女愛麗絲", role: "聖光治療師",
      buildingId: "b_healer", relicId: "r_healer",
      sprite: BEAD_HEALER,
      palette: { O: "#3d2616", H: "#9c6644", L: "#ddb892", S: "#ffe8d6", E: "#3d2616", B: "#ff9ebb", W: "#ffffff", Y: "#ffd166", R: "#ff9f1c", C: "#fff3b0", A: "#ffd166", K: "#582f0e" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 1870, y: 500, chat: "早晨的露水最適合灌溉藥草田了，願聖光祝福你。" },
        NOON:    { x: 2180, y: 480, chat: "如果旅途疲累了，隨時歡迎進入白色聖堂休息。" },
        DUSK:    { x: 1900, y: 520, chat: "黃昏的微風好溫柔，聖堂內的「生命之淚」正在發光呢。" },
        NIGHT:   { x: 2030, y: 490, chat: "夜晚的螢火蟲與聖堂燭光一樣溫暖人心。" }
      },
      story: "白色聖堂永遠為受傷的旅人敞開大門。「生命之淚」能淨化黑化薔薇的詛咒，請務必帶上它！",
      question: "【治癒祝福・健康】下列哪一項習慣最有助於保護眼睛與專注力？",
      options: ["A. 關燈滑手機", "B. 每用眼 30 分鐘休息 10 分鐘", "C. 熬夜玩遊戲"],
      answer: 1, reward: 60, solved: false
    },
    {
      id: "npc_archer", name: "精靈羅賓", role: "森林弓箭手",
      buildingId: "b_archer", relicId: "r_archer",
      sprite: BEAD_ARCHER,
      palette: { O: "#2b1922", H: "#a4133c", L: "#ff4d6d", S: "#ffe8d6", E: "#2b1922", B: "#ff9ebb", W: "#ffffff", Y: "#ffdf6b", C: "#ff8500", A: "#ffb703", K: "#4a2c2a" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 2580, y: 660, chat: "清晨的森林充滿鳥鳴與花香，精靈的箭矢從不偏離目標！" },
        NOON:    { x: 2890, y: 660, chat: "正午陽光穿過樹葉灑下光斑，進精靈木屋看看我的收藏吧。" },
        DUSK:    { x: 2600, y: 720, chat: "黃昏時林間起霧了，小心別迷路喔。" },
        NIGHT:   { x: 2740, y: 620, chat: "夜晚的翡翠森林有螢火蟲引路，木屋裡也點著溫暖燈火。" }
      },
      story: "我與翡翠森林的精靈一同守護這片淨土。「精靈之弦」蘊含大自然的疾風之力，能助你閃避一切攻擊！",
      question: "【自然守護・環保】下列哪種行為最能減少日常生活碳足跡？",
      options: ["A. 每天獨自開車", "B. 自備環保杯與餐具", "C. 購買過度包裝商品"],
      answer: 1, reward: 60, solved: false
    },
    {
      id: "npc_thief", name: "暗影傑克", role: "黑兜帽盜賊",
      buildingId: "b_thief", relicId: "r_thief",
      sprite: BEAD_THIEF,
      palette: { O: "#241422", H: "#590d22", L: "#a4133c", S: "#ffe8d6", E: "#241422", B: "#ff9ebb", W: "#ffffff", R: "#ff4d6d", C: "#9d4edd", A: "#e0aaff", K: "#241422" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 1450, y: 2150, chat: "呼啊…大白天的陽光太刺眼了，我還是比較喜歡神殿裡。" },
        NOON:    { x: 1780, y: 2150, chat: "噓！我正在檢查寶藏庫的機關，想拿聖物就進神殿找我。" },
        DUSK:    { x: 1470, y: 2180, chat: "黃昏正是暗影行動的好時機…" },
        NIGHT:   { x: 1790, y: 2180, chat: "嘿嘿，夜晚才是我的主場！我發現了開啟最終封印的線索喔！" }
      },
      story: "別看我一身黑兜帽，我只從邪惡勢力手中奪回寶物。「幻影之鑰」就是開啟中央最終傳送門的關鍵！",
      question: "【情報偵查・資安】收到來路不明的中獎簡訊連結時應該怎麼做？",
      options: ["A. 立刻點擊輸入密碼", "B. 轉傳給朋友", "C. 保持警覺不點擊並刪除"],
      answer: 2, reward: 80, solved: false
    },
    {
      id: "npc_princess", name: "芙蘿拉公主", role: "王國童話公主",
      buildingId: "b_princess", relicId: "r_princess",
      sprite: BEAD_PRINCESS,
      palette: { O: "#1d263b", H: "#adb5bd", L: "#f8f9fa", S: "#ffe8d6", E: "#1d263b", B: "#ff9ebb", W: "#ffffff", R: "#3a86ff", C: "#2b2d42", A: "#ffffff", K: "#1d263b" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 680, y: 560, chat: "早安！我最喜歡早晨在玫瑰噴泉庭園散步了。" },
        NOON:    { x: 400, y: 560, chat: "宮殿大廳裡準備了皇家下午茶，進來坐坐吧！" },
        DUSK:    { x: 660, y: 600, chat: "黃昏的晚霞把白牆染成粉金色，真像童話故事呢。" },
        NIGHT:   { x: 540, y: 550, chat: "夜晚的星光好美，希望薔薇女王也能早日恢復往日的溫柔。" }
      },
      story: "薔薇女王曾經是我最敬愛的姊姊，卻被暗影魔力蒙蔽了雙眼。請帶著「王冠之心」喚醒她吧！",
      question: "【王室算術・邏輯】1 個馬卡龍 15 金幣，買 4 個付 100 金幣應找回多少？",
      options: ["A. 40 金幣", "B. 50 金幣", "C. 60 金幣"],
      answer: 0, reward: 70, solved: false
    },
    {
      id: "npc_alchemist", name: "鍊金蘇菲", role: "實驗藥劑師",
      buildingId: "b_alchemist", relicId: "r_alchemist",
      sprite: BEAD_RUBY,
      palette: { O: "#1b3a2b", H: "#52b788", L: "#b7e4c7", S: "#ffe8d6", E: "#1b3a2b", B: "#ff9ebb", W: "#ffffff", R: "#ff70a6", C: "#4ea8de", A: "#ffdf6b", K: "#3d2616" },
      indoorX: 400, indoorY: 220,
      outdoorSchedule: {
        MORNING: { x: 2560, y: 1640, chat: "早安！剛調配好一鍋會發光的彩虹藥水，要進工房看看嗎？" },
        NOON:    { x: 2890, y: 1640, chat: "正午溫度最適合提煉賢者之石了！" },
        DUSK:    { x: 2580, y: 1700, chat: "夕陽照在玻璃燒瓶上折射出好漂亮的顏色！" },
        NIGHT:   { x: 2740, y: 1650, chat: "夜晚的實驗室最安靜，正好進行「永恆藥劑」的最後測試！" }
      },
      story: "經過無數次實驗，我終於煉成了這瓶「永恆藥劑」！它會在你面對最終強敵前賦予滿滿的生命能量！",
      question: "【鍊金科學・自然】水在標準一大氣壓下幾度會沸騰變成水蒸氣？",
      options: ["A. 50 度", "B. 100 度", "C. 150 度"],
      answer: 1, reward: 70, solved: false
    }
  ];
}

// === 6. 初始化與完全重置 ===
function setup() {
  createCanvas(windowWidth, windowHeight);
  noSmooth();
  textFont("monospace");

  nameInput = createInput(playerName);
  nameInput.attribute("maxlength", "10");
  nameInput.style("font-family", "monospace");
  nameInput.style("font-size", "16px");
  nameInput.style("text-align", "center");
  nameInput.style("background-color", "#2e273d");
  nameInput.style("color", "#fae6ec");
  nameInput.style("border", "3px solid #f4b8c8");
  nameInput.style("outline", "none");

  const flowerColors = ["#ff758f", "#ffd166", "#ffffff", "#c77dff", "#ff8fab"];
  for (let i = 0; i < 240; i++) {
    flowers.push({
      x: floor(random(60, WORLD_W - 60) / 4) * 4,
      y: floor(random(60, WORLD_H - 60) / 4) * 4,
      color: random(flowerColors)
    });
  }

  for (let i = 0; i < 42; i++) {
    butterflies.push({
      x: random(200, WORLD_W - 200),
      y: random(200, WORLD_H - 200),
      color: random(["#ffdf6b", "#ff758f", "#a8e6cf", "#ffffff"]),
      phase: random(TWO_PI)
    });
  }

  for (let i = 0; i < 75; i++) {
    fireflies.push({
      x: random(100, WORLD_W - 100),
      y: random(100, WORLD_H - 100),
      phase: random(TWO_PI)
    });
  }

  for (let i = 0; i < 65; i++) {
    titlePetals.push({
      x: random(width), y: random(height),
      size: random([4, 8]), speedY: random(1, 2.2),
      speedX: random(-0.8, 0.8), angle: random(TWO_PI)
    });
  }

  for (let i = 0; i < 120; i++) {
    worldPetals.push({
      x: random(WORLD_W), y: random(WORLD_H),
      size: random([4, 8]), speedY: random(0.8, 1.8),
      speedX: random(-0.6, 0.6), angle: random(TWO_PI)
    });
  }

  resetFullGame();
}

function resetFullGame() {
  score = 0;
  coins = 150;
  hp = maxHp;
  invulnTimer = 0;
  speedBoostTimer = 0;
  waterSplashTimer = 0;
  portalUnlocked = false;
  portalAnimTimer = 0;
  gameMinutes = 8 * 60;
  timePhase = "MORNING";

  player.x = 1600;
  player.y = 1240;
  player.z = 0;
  player.vz = 0;
  player.facing = 1;
  player.hat = "none";
  player.outfit = "lolita";
  player.pet = "none";
  petPos = { x: 1550, y: 1240 };

  cam.x = 1600;
  cam.y = 1240;
  cam.targetX = 1600;
  cam.targetY = 1240;
  cam.zoom = 1.0;
  cam.targetZoom = 1.0;
  cam.angle = 0;
  cam.targetAngle = 0;
  cam.freePanMode = false;
  cam.viewPreset = "CLOSE";

  activeBuilding = null;
  activeNPC = null;
  relicUnlockPopup = { active: false, timer: 0, relic: null };

  inventory = [
    { id: "lolita", name: "金粉長捲髮蝴蝶結裝", type: "outfit", desc: "金髮大紅蝴蝶結與粉白蕾絲蓬蓬裙" }
  ];
  systemMsg = "花費 50 金幣抽一次和風轉蛋！";
  initWorldData();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// === 7. 主繪圖迴圈與轉場控制 ===
function draw() {
  if (gameState === "TITLE") {
    nameInput.show();
    nameInput.position(width / 2 - 110, height * 0.64);
    nameInput.size(220, 36);
    drawTitleScreen();
  } else {
    nameInput.hide();
    if (gameState === "PLAYING") {
      updateGameTime();
      updatePlaying();
      drawPlayingScreen();
    } else if (gameState === "INDOOR") {
      updateGameTime();
      updateIndoor();
      drawIndoorScreen();
    } else if (gameState === "QUIZ") {
      if (activeBuilding) drawIndoorScreen();
      else drawPlayingScreen();
      drawQuizModal();
    } else if (gameState === "WARDROBE") {
      if (activeBuilding) drawIndoorScreen();
      else drawPlayingScreen();
      drawWardrobeModal();
    } else if (gameState === "BOSS_HEAL") {
      updateBossHeal();
      drawBossHealScreen();
    } else if (gameState === "BOSS_FIGHT") {
      updateBossFight();
      drawBossFightScreen();
    } else if (gameState === "GAMEOVER") {
      drawGameOverScreen();
    } else if (gameState === "ENDING") {
      updateEnding();
      drawEndingScreen();
    }
  }

  if (relicUnlockPopup.active) {
    relicUnlockPopup.timer--;
    drawRelicUnlockBanner(relicUnlockPopup.relic);
    if (relicUnlockPopup.timer <= 0) relicUnlockPopup.active = false;
  }

  if (transition.active) {
    transition.alpha += 12;
    fill(255, 224, 236, min(255, transition.alpha));
    noStroke();
    rect(0, 0, width, height);
    for (let i = 0; i < 25; i++) {
      fill(random(["#ff758f", "#ffdf6b", "#a8e6cf", "#b48ead"]));
      rect(random(width), random(height), 8, 8);
    }
    if (transition.alpha >= 255) {
      resetFullGame();
      gameState = transition.targetState;
      AudioEngine.setTrack("lolita");
      transition.active = false;
      transition.alpha = 0;
    }
  }
}

// === 8. 遊戲內時間系統 ===
function updateGameTime() {
  if (frameCount % 6 === 0) {
    gameMinutes = (gameMinutes + 1) % (24 * 60);
  }
  let hour = floor(gameMinutes / 60);
  if (hour >= 5 && hour < 11) timePhase = "MORNING";
  else if (hour >= 11 && hour < 16) timePhase = "NOON";
  else if (hour >= 16 && hour < 19) timePhase = "DUSK";
  else timePhase = "NIGHT";
}

function getFormattedTime() {
  let h = nf(floor(gameMinutes / 60), 2);
  let m = nf(gameMinutes % 60, 2);
  const labels = {
    MORNING: "🌅 早晨",
    NOON:    "☀️ 中午",
    DUSK:    "🌇 黃昏",
    NIGHT:   "🌙 夜晚"
  };
  return `${labels[timePhase]} ${h}:${m}`;
}

// === 9. 復古 16-bit 飄櫻主畫面 ===
function drawTitleScreen() {
  background("#7cc6fe");
  noStroke();

  fill("#ffffff");
  rect(width * 0.15, height * 0.16, 90, 28); rect(width * 0.17, height * 0.14, 50, 14);
  rect(width * 0.72, height * 0.20, 110, 32); rect(width * 0.75, height * 0.18, 60, 14);

  fill("#95d5b2"); rect(0, height * 0.65, width, height * 0.35);
  fill("#74c69d"); rect(0, height * 0.72, width, height * 0.28);

  fill("#e5e9f0"); rect(width * 0.25, height * 0.61, width * 0.5, 24);
  drawPixelGrid(BUILDING_PAGODA_CASTLE, { O: "#2c1e26", Y: "#ffd166", R: "#ff758f", W: "#ffffff", B: "#8ecae6", D: "#5c3a21" }, width * 0.5, height * 0.67, 8);
  drawPixelGrid(PIXEL_ROUND_TREE, { O: "#2c1e26", G: "#52b788", L: "#95d5b2", D: "#2d6a4f", T: "#8c5832" }, width * 0.22, height * 0.67, 7);
  drawPixelGrid(PIXEL_ROUND_TREE, { O: "#2c1e26", G: "#52b788", L: "#95d5b2", D: "#2d6a4f", T: "#8c5832" }, width * 0.78, height * 0.67, 7);

  drawPlayerAvatar(width * 0.5, height * 0.61, 4, 1, false);

  for (let p of titlePetals) {
    p.y += p.speedY;
    p.x += sin(p.angle) * 0.8 + p.speedX;
    p.angle += 0.03;
    if (p.y > height) { p.y = -8; p.x = random(width); }
    if (p.x < 0) p.x = width;
    if (p.x > width) p.x = 0;

    fill("#ffc2d1");
    rect(floor(p.x / 4) * 4, floor(p.y / 4) * 4, p.size, p.size);
  }

  let titleW = min(width * 0.85, 560), titleH = 110;
  let titleX = width / 2 - titleW / 2, titleY = height * 0.08;
  fill("#2c1e26");
  rect(titleX, titleY, titleW, titleH);
  stroke("#ffd166");
  strokeWeight(4);
  noFill();
  rect(titleX + 6, titleY + 6, titleW - 12, titleH - 12);

  noStroke();
  textAlign(CENTER, CENTER);
  fill("#fff5f7");
  textSize(min(width * 0.055, 36));
  text("櫻花村學園物語", width / 2, titleY + 42);
  fill("#ffd166");
  textSize(12);
  text("CHIBI PIXEL DOLLS・BRIGHT TOWN REALMS・8 RELICS", width / 2, titleY + 80);

  fill("#2c1e26");
  textSize(14);
  text("請輸入冒險者暱稱：", width / 2, height * 0.64 - 18);

  let btnW = 240, btnH = 52;
  let btnX = width / 2 - btnW / 2, btnY = height * 0.76;
  let isHover = mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH;

  fill("#2c1e26");
  rect(btnX + 4, btnY + 4, btnW, btnH);
  fill(isHover ? "#ff8fab" : "#ff4d6d");
  rect(btnX, btnY, btnW, btnH);
  stroke("#ffffff");
  strokeWeight(4);
  noFill();
  rect(btnX, btnY, btnW, btnH);

  noStroke();
  fill("#ffffff");
  textSize(19);
  text("▶ PRESS START", width / 2, btnY + btnH / 2);
}

// === 10. 室外大世界移動、深水區扣血與明快方塊城鎮地貌繪製 ===
function getMoveInputVector() {
  let moveX = 0, moveY = 0;
  if (keyIsDown(LEFT_ARROW) || keyIsDown(65) || keysHeld["ArrowLeft"] || keysHeld["KeyA"] || keysHeld["a"]) moveX -= 1;
  if (keyIsDown(RIGHT_ARROW) || keyIsDown(68) || keysHeld["ArrowRight"] || keysHeld["KeyD"] || keysHeld["d"]) moveX += 1;
  if (keyIsDown(UP_ARROW) || keyIsDown(87) || keysHeld["ArrowUp"] || keysHeld["KeyW"] || keysHeld["w"]) moveY -= 1;
  if (keyIsDown(DOWN_ARROW) || keyIsDown(83) || keysHeld["ArrowDown"] || keysHeld["KeyS"] || keysHeld["s"]) moveY += 1;
  return { x: moveX, y: moveY };
}

function isCollidingOutdoor(px, py) {
  const halfW = 16;
  const footH = 16;
  for (let b of buildings) {
    let cb = b.colBox;
    if (
      px + halfW > cb.x &&
      px - halfW < cb.x + cb.w &&
      py + footH > cb.y &&
      py - 6 < cb.y + cb.h
    ) {
      return true;
    }
  }
  return false;
}

function checkOutdoorWaterHazard() {
  let footX = player.x;
  let footY = player.y + 18;

  let onPier = (footX >= 1030 && footX <= 1074 && footY >= 1220 && footY <= 1330);
  if (onPier) return;

  let inWestLake = (footX > 924 && footX < 1216 && footY > 1254 && footY < 1516);
  let inEastPond = (footX > 2054 && footX < 2336 && footY > 1244 && footY < 1436);

  if (inWestLake || inEastPond) {
    if (invulnTimer === 0) {
      hp = max(1, hp - 1);
      invulnTimer = 55;
      waterSplashTimer = 70;
      AudioEngine.hurt();
    }
    if (inWestLake) {
      let dTop = abs(footY - 1254), dBot = abs(1516 - footY);
      let dLeft = abs(footX - 924), dRight = abs(1216 - footX);
      let m = min(dTop, dBot, dLeft, dRight);
      if (m === dTop) player.y = 1225;
      else if (m === dBot) player.y = 1525;
      else if (m === dLeft) player.x = 895;
      else player.x = 1235;
    } else if (inEastPond) {
      let dTop = abs(footY - 1244), dBot = abs(1436 - footY);
      let dLeft = abs(footX - 2054), dRight = abs(2336 - footX);
      let m = min(dTop, dBot, dLeft, dRight);
      if (m === dTop) player.y = 1215;
      else if (m === dBot) player.y = 1445;
      else if (m === dLeft) player.x = 2025;
      else player.x = 2355;
    }
  }
}

function updateOutdoorBGM() {
  for (let b of buildings) {
    if (
      player.x >= b.territoryX && player.x <= b.territoryX + b.territoryW &&
      player.y >= b.territoryY && player.y <= b.territoryY + b.territoryH
    ) {
      AudioEngine.setTrack(b.track);
      return;
    }
  }
  AudioEngine.setTrack("lolita");
}

function updatePlaying() {
  if (invulnTimer > 0) invulnTimer--;
  if (waterSplashTimer > 0) waterSplashTimer--;
  if (portalAnimTimer > 0) portalAnimTimer--;

  updateOutdoorBGM();

  let currentSpeed = player.baseSpeed;
  if (speedBoostTimer > 0) {
    currentSpeed *= 1.5;
    speedBoostTimer--;
  }

  let inputVec = getMoveInputVector();
  player.isMoving = (inputVec.x !== 0 || inputVec.y !== 0);

  if (player.isMoving) {
    cam.freePanMode = false;
    let cosA = cos(-cam.angle);
    let sinA = sin(-cam.angle);
    let worldDX = inputVec.x * cosA - inputVec.y * sinA;
    let worldDY = inputVec.x * sinA + inputVec.y * cosA;
    let mag = Math.hypot(worldDX, worldDY) || 1;
    let stepX = (worldDX / mag) * currentSpeed;
    let stepY = (worldDY / mag) * currentSpeed;

    let nextX = constrain(player.x + stepX, 70, WORLD_W - 70);
    if (!isCollidingOutdoor(nextX, player.y)) player.x = nextX;

    let nextY = constrain(player.y + stepY, 70, WORLD_H - 70);
    if (!isCollidingOutdoor(player.x, nextY)) player.y = nextY;

    if (inputVec.x < 0) player.facing = -1;
    if (inputVec.x > 0) player.facing = 1;

    player.walkCycle += 0.32;
    stepSoundTimer++;
    if (stepSoundTimer % 16 === 0) AudioEngine.step();
  } else {
    player.walkCycle = 0;
  }

  checkOutdoorWaterHazard();

  for (let wc of worldCoins) {
    if (!wc.taken && dist(player.x, player.y, wc.x, wc.y) < 38) {
      wc.taken = true;
      coins += 15;
      score += 30;
      AudioEngine.collect();
    }
  }

  if (keyIsDown(219) || keysHeld["BracketLeft"]) cam.targetAngle -= 0.025;
  if (keyIsDown(221) || keysHeld["BracketRight"]) cam.targetAngle += 0.025;

  if (!cam.freePanMode) {
    cam.targetX = player.x;
    cam.targetY = player.y;
  }
  cam.x = lerp(cam.x, cam.targetX, 0.14);
  cam.y = lerp(cam.y, cam.targetY, 0.14);
  cam.zoom = lerp(cam.zoom, cam.targetZoom, 0.12);
  cam.angle = lerp(cam.angle, cam.targetAngle, 0.14);

  petPos.x = lerp(petPos.x, player.x - 46 * player.facing, 0.09);
  petPos.y = lerp(petPos.y, player.y + 12, 0.09);

  let collectedCount = relics.filter(r => r.collected).length;
  if (collectedCount === relics.length && !portalUnlocked) {
    portalUnlocked = true;
    portalAnimTimer = 180;
    AudioEngine.heal();
  }

  for (let wp of worldPetals) {
    wp.y += wp.speedY;
    wp.x += sin(wp.angle) * 0.7 + wp.speedX;
    wp.angle += 0.025;
    if (wp.y > WORLD_H) { wp.y = 0; wp.x = random(WORLD_W); }
    if (wp.x < 0) wp.x = WORLD_W;
    if (wp.x > WORLD_W) wp.x = 0;
  }
}

function drawNonTerritoryWorldDetails() {
  noStroke();

  const bgTile = 96;
  fill(255, 255, 255, 18);
  for (let gx = 0; gx < WORLD_W; gx += bgTile) {
    for (let gy = 0; gy < WORLD_H; gy += bgTile) {
      if ((floor(gx / bgTile) + floor(gy / bgTile)) % 2 === 0) {
        rect(gx, gy, bgTile, bgTile);
      }
    }
  }

  // 西南大湖泊 (x: 920~1220, y: 1250~1520)
  fill("#f4e1d2"); rect(912, 1242, 316, 286);
  fill("#4ea8de"); rect(920, 1250, 300, 270);
  fill("#90e0ef"); rect(936, 1266, 268, 238);
  fill("#8c5832"); rect(1030, 1220, 44, 110);
  fill("#b07d4f"); rect(1034, 1220, 36, 106);
  let duckX = 1120 + sin(frameCount * 0.03) * 24;
  fill("#ffd166"); rect(duckX, 1380, 16, 12); rect(duckX + 10, 1372, 8, 8);
  fill("#ff8500"); rect(duckX + 18, 1375, 4, 4);

  // 東北側清澈小池塘 (x: 2050~2340, y: 1240~1440)
  fill("#f4e1d2"); rect(2042, 1232, 306, 216);
  fill("#4ea8de"); rect(2050, 1240, 290, 200);
  fill("#90e0ef"); rect(2066, 1256, 258, 168);
  fill("#52b788"); rect(2130, 1310, 24, 20); rect(2230, 1350, 24, 20);
  fill("#ff8fab"); rect(2138, 1314, 8, 8);

  // 道路鑲邊石磚
  fill("#adb5bd");
  rect(540, 1114, 2200, 6); rect(540, 1192, 2200, 6);
  rect(1558, 420, 6, 1700); rect(1636, 420, 6, 1700);
  rect(534, 470, 6, 1120); rect(604, 470, 6, 1120);
  rect(2704, 540, 6, 1050); rect(2774, 540, 6, 1050);

  // 主幹道石板鋪面
  fill("#e9ecef");
  rect(540, 1120, 2200, 72);
  rect(1564, 420, 72, 1700);
  rect(540, 470, 64, 1120);
  rect(1220, 420, 810, 56);
  rect(2710, 540, 64, 1050);
  rect(2030, 1120, 680, 56);

  fill("#dee2e6");
  for (let rx = 560; rx < 2720; rx += 48) rect(rx, 1152, 24, 8);
  for (let ry = 440; ry < 2100; ry += 48) rect(1596, ry, 8, 24);

  // 野外野餐區與休息長椅
  fill("#ff758f"); rect(1820, 950, 110, 84);
  fill("#ffffff");
  for (let px = 1820; px < 1930; px += 22) {
    for (let py = 950; py < 1034; py += 21) {
      if ((floor(px / 22) + floor(py / 21)) % 2 === 0) rect(px, py, 11, 10);
    }
  }
  fill("#8c5832"); rect(1862, 976, 26, 20);
  fill("#ffd166"); rect(1842, 996, 12, 12);
  fill("#ff4d6d"); rect(1896, 984, 12, 12);

  fill("#8c5832"); rect(1450, 1085, 8, 28);
  fill("#f4e1d2"); rect(1434, 1072, 42, 16);
  fill("#2c1e26"); rect(1440, 1078, 30, 4);

  fill("#8c5832"); rect(1160, 1086, 64, 18); rect(1980, 1086, 64, 18);
  fill("#5c3a21"); rect(1160, 1078, 64, 8); rect(1980, 1078, 64, 8);

  // 西側牧場白色木柵欄與悠閒小羊群
  fill("#ffffff");
  rect(280, 950, 300, 6); rect(280, 1065, 300, 6);
  for (let fx = 280; fx <= 580; fx += 50) {
    rect(fx, 944, 8, 24);
    rect(fx, 1058, 8, 24);
  }
  for (let sh of sheepList) {
    let sx = sh.baseX + sin(frameCount * 0.02 + sh.phase) * 18;
    let sy = sh.baseY + cos(frameCount * 0.015 + sh.phase) * 6;
    fill("#2c1e26"); rect(sx - 12, sy - 10, 28, 20);
    fill("#ffffff"); rect(sx - 10, sy - 8, 24, 16);
    fill("#2c1e26"); rect(sx + 10, sy - 6, 10, 10);
    rect(sx - 8, sy + 8, 4, 6); rect(sx + 4, sy + 8, 4, 6);
  }

  const greenTreePal = { O: "#2c1e26", G: "#52b788", L: "#95d5b2", D: "#2d6a4f", T: "#8c5832" };
  const sakuraTreePal = { O: "#2c1e26", G: "#ff8fab", L: "#ffc2d1", D: "#e04868", T: "#6f4e37" };
  for (let tr of outdoorTrees) {
    drawPixelGrid(PIXEL_ROUND_TREE, tr.pink ? sakuraTreePal : greenTreePal, tr.x, tr.y, 4.5);
  }

  for (let lp of streetLamps) {
    fill("#2c1e26"); rect(lp.x - 3, lp.y - 36, 6, 36);
    fill("#4a4e69"); rect(lp.x - 8, lp.y - 44, 16, 10);
    if (timePhase === "NIGHT" || timePhase === "DUSK") {
      fill(255, 223, 107, 65);
      ellipse(lp.x, lp.y - 38, 76, 76);
      fill("#ffd166");
    } else {
      fill("#fff3b0");
    }
    rect(lp.x - 5, lp.y - 42, 10, 8);
  }

  let coinBob = sin(frameCount * 0.1) * 4;
  for (let wc of worldCoins) {
    if (wc.taken) continue;
    fill("#2c1e26"); rect(wc.x - 9, wc.y - 11 + coinBob, 18, 22);
    fill("#ffd166"); rect(wc.x - 7, wc.y - 9 + coinBob, 14, 18);
    fill("#ffffff"); rect(wc.x - 3, wc.y - 5 + coinBob, 4, 10);
  }
}

function drawCleanTownTerritories() {
  noStroke();
  const tileSize = 48;

  for (let b of buildings) {
    for (let tx = b.territoryX; tx < b.territoryX + b.territoryW; tx += tileSize) {
      for (let ty = b.territoryY; ty < b.territoryY + b.territoryH; ty += tileSize) {
        let isEven = ((floor(tx / tileSize) + floor(ty / tileSize)) % 2 === 0);
        fill(isEven ? b.grassA : b.grassB);
        rect(tx, ty, min(tileSize, b.territoryX + b.territoryW - tx), min(tileSize, b.territoryY + b.territoryH - ty));
      }
    }

    let wx = b.territoryX, wy = b.territoryY, ww = b.territoryW, wh = b.territoryH;
    let gateCenter = b.door.x;
    let gateHalf = 95;

    fill("#ffffff");
    rect(wx, wy, ww, 14);
    rect(wx, wy, 14, wh);
    rect(wx + ww - 14, wy, 14, wh);
    rect(wx, wy + wh - 14, max(0, (gateCenter - gateHalf) - wx), 14);
    rect(gateCenter + gateHalf, wy + wh - 14, max(0, (wx + ww) - (gateCenter + gateHalf)), 14);

    fill("#ced4da");
    rect(wx, wy + 10, ww, 4);
    rect(wx, wy + wh - 4, max(0, (gateCenter - gateHalf) - wx), 4);
    rect(gateCenter + gateHalf, wy + wh - 4, max(0, (wx + ww) - (gateCenter + gateHalf)), 4);

    fill("#ffffff");
    rect(gateCenter - gateHalf - 16, wy + wh - 32, 24, 34);
    rect(gateCenter + gateHalf - 8, wy + wh - 32, 24, 34);
    fill(b.roofColor);
    rect(gateCenter - gateHalf - 18, wy + wh - 38, 28, 8);
    rect(gateCenter + gateHalf - 10, wy + wh - 38, 28, 8);

    const treePal = { O: "#2c1e26", G: "#52b788", L: "#95d5b2", D: "#2d6a4f", T: "#8c5832" };
    drawPixelGrid(PIXEL_ROUND_TREE, treePal, wx + 44, wy + 70, 4);
    drawPixelGrid(PIXEL_ROUND_TREE, treePal, wx + ww - 44, wy + 70, 4);
  }
}

// 繪製八大領地內部超豐富的專屬主題建築物與互動小景
function drawTerritoryEntranceDecor() {
  noStroke();

  // =========================================================================
  // 1. 粉紅蘿莉塔領地 (x: 1300~2020, y: 1300~1820) — 草莓甜點庭園樂園
  // =========================================================================
  // 雙層草莓奶油噴泉池 (左側)
  fill("#ffffff"); rect(1355, 1600, 110, 66);
  fill("#90e0ef"); rect(1363, 1608, 94, 50);
  fill("#ff8fab"); rect(1390, 1618, 40, 26);
  fill("#ffffff"); rect(1402, 1608, 16, 12);
  fill("#ff4d6d"); rect(1406, 1600, 8, 8); // 頂端紅草莓

  // 粉白遮陽傘下午茶雅座 (左上方)
  fill("#ffffff"); rect(1360, 1440, 56, 36);
  fill("#ff758f"); rect(1372, 1448, 12, 10); // 草莓蛋糕
  fill("#ffd166"); rect(1392, 1450, 10, 10); // 金色茶壺
  fill("#8c5832"); rect(1386, 1405, 4, 42);
  fill("#ff4d6d"); rect(1352, 1390, 72, 16);
  fill("#ffffff"); rect(1364, 1390, 12, 16); rect(1388, 1390, 12, 16);

  // 愛心造型修剪灌木叢 (左門前)
  fill("#52b788"); rect(1515, 1665, 36, 26); rect(1523, 1659, 20, 6);
  fill("#ff758f"); rect(1521, 1671, 6, 6); rect(1539, 1671, 6, 6);

  // 跳躍小白兔
  let bunnyHop = abs(sin(frameCount * 0.1)) * 6;
  fill("#ffffff"); rect(1485, 1620 - bunnyHop, 14, 12); rect(1487, 1612 - bunnyHop, 4, 8); rect(1493, 1612 - bunnyHop, 4, 8);

  // 馬卡龍甜點露天小攤車 + 三色氣球束 (右側)
  fill("#8c5832"); rect(1850, 1610, 112, 48);
  fill("#ff758f"); rect(1844, 1592, 124, 18);
  fill("#ffffff"); rect(1858, 1592, 16, 18); rect(1890, 1592, 16, 18); rect(1922, 1592, 16, 18);
  fill("#ffd166"); rect(1866, 1622, 14, 10); fill("#a8e6cf"); rect(1892, 1622, 14, 10); fill("#ff8fab"); rect(1918, 1622, 14, 10);
  // 氣球束
  let balBob = sin(frameCount * 0.06) * 4;
  stroke("#ffffff"); strokeWeight(2);
  line(1968, 1610, 1962, 1555 + balBob); line(1968, 1610, 1978, 1560 + balBob);
  noStroke();
  fill("#ff4d6d"); rect(1954, 1542 + balBob, 16, 18);
  fill("#ffd166"); rect(1972, 1548 + balBob, 16, 18);

  // =========================================================================
  // 2. 公主領地 (x: 200~880, y: 220~800) — 皇家漢白玉宮廷花園
  // =========================================================================
  // 漢白玉噴泉池
  fill("#ffffff"); rect(275, 595, 96, 58);
  fill("#90e0ef"); rect(283, 603, 80, 42);
  fill("#ffffff"); rect(315, 585, 16, 30);
  fill("#ffd166"); rect(319, 577, 8, 8);

  // 皇家紅地毯與金色玫瑰拱門 (通往宮殿門口)
  fill("#e04868"); rect(516, 510, 48, 160);
  fill("#ffd166"); rect(512, 510, 4, 160); rect(564, 510, 4, 160);
  // 玫瑰花拱門
  fill("#ffffff"); rect(496, 595, 12, 48); rect(572, 595, 12, 48);
  fill("#ff8fab"); rect(492, 583, 96, 14);
  fill("#ff4d6d"); rect(510, 585, 10, 10); rect(535, 585, 10, 10); rect(560, 585, 10, 10);

  // 金色皇家禮儀雕像與白玉長椅 (右側)
  fill("#ffffff"); rect(715, 590, 28, 54); fill("#ffd166"); rect(719, 574, 20, 16);
  fill("#ffffff"); rect(765, 620, 74, 22); fill("#ffd166"); rect(765, 612, 74, 8);

  // =========================================================================
  // 3. 騎士領地 (x: 200~880, y: 1350~1940) — 騎士團校閱與演武訓練場
  // =========================================================================
  // 護城小水渠
  fill("#4ea8de"); rect(250, 1745, 160, 34); rect(670, 1745, 160, 34);

  // 演武木人樁與紅白箭靶草垛 (左側)
  fill("#8c5832"); rect(305, 1640, 18, 52); rect(290, 1656, 48, 12);
  fill("#ffd166"); rect(365, 1650, 34, 38);
  fill("#e04868"); rect(373, 1658, 18, 18);
  fill("#ffffff"); rect(378, 1663, 8, 8);

  // 騎士團藍金雙旗幟架 + 兵器架 (右側)
  fill("#2c1e26"); rect(685, 1595, 6, 65); rect(795, 1595, 6, 65);
  fill("#3b6ea5"); rect(691, 1598, 28, 20); rect(801, 1598, 28, 20);
  fill("#ffd166"); rect(698, 1604, 12, 8); rect(808, 1604, 12, 8);
  // 兵器架 (長劍與銀盾)
  fill("#8c5832"); rect(728, 1655, 56, 36);
  fill("#e5e9f0"); rect(736, 1645, 6, 42); rect(750, 1645, 6, 42);
  fill("#88c0d0"); rect(764, 1658, 16, 22);

  // =========================================================================
  // 4. 魔法師領地 (x: 930~1510, y: 180~740) — 星象觀測與魔導陣
  // =========================================================================
  // 旋轉星象魔法陣
  stroke("#7b2cbf"); strokeWeight(3); noFill();
  ellipse(1220, 580, 124, 60);
  stroke("#ffd166"); strokeWeight(2);
  ellipse(1220, 580, 76, 36);
  noStroke();

  // 左側紫水晶魔力礦簇
  fill("#7b2cbf"); rect(1000, 550, 18, 42); rect(1022, 564, 14, 28); rect(984, 568, 14, 24);
  fill("#e0aaff"); rect(1004, 554, 6, 18); rect(1025, 568, 4, 12);

  // 右側黃銅星空天文儀與懸浮魔導書
  fill("#8c5832"); rect(1385, 575, 32, 24);
  stroke("#ffd166"); strokeWeight(3); noFill();
  ellipse(1401, 555, 38, 38);
  line(1382, 555, 1420, 555);
  noStroke();
  let bookY = sin(frameCount * 0.07) * 6;
  fill("#7b5294"); rect(1105, 535 + bookY, 24, 18); fill("#ffd166"); rect(1109, 539 + bookY, 16, 10);

  // =========================================================================
  // 5. 治療師領地 (x: 1730~2330, y: 180~740) — 聖光藥草溫室庭園
  // =========================================================================
  // 聖光十字水池 (左側)
  fill("#ffffff"); rect(1795, 540, 82, 56);
  fill("#90e0ef"); rect(1803, 548, 66, 40);
  fill("#ffd166"); rect(1832, 554, 8, 28); rect(1822, 564, 28, 8);

  // 四格木框治癒藥草花圃 (左下方)
  fill("#8c5832"); rect(1790, 615, 96, 54);
  fill("#5c3a21"); rect(1796, 621, 84, 42);
  fill("#52b788"); rect(1804, 627, 14, 12); rect(1828, 627, 14, 12); rect(1852, 627, 14, 12);
  fill("#ff8fab"); rect(1808, 623, 6, 6);
  fill("#ffd166"); rect(1832, 623, 6, 6);
  fill("#90e0ef"); rect(1856, 623, 6, 6);

  // 純白祈禱長椅與聖光燭台 (右側)
  fill("#ffffff"); rect(2150, 560, 86, 24); fill("#ffd166"); rect(2150, 552, 86, 8);
  fill("#ffffff"); rect(2180, 605, 26, 46); fill("#ffd166"); rect(2184, 597, 18, 8);

  // =========================================================================
  // 6. 弓箭手領地 (x: 2410~3070, y: 260~930) — 精靈射箭場與林間營地
  // =========================================================================
  // 三座同心圓精靈射箭靶 (右側)
  for (let i = 0; i < 3; i++) {
    let tx = 2910 + i * 44;
    let ty = 640 + i * 36;
    fill("#8c5832"); rect(tx + 12, ty + 28, 8, 16);
    fill("#ffffff"); rect(tx, ty, 32, 32);
    fill("#e04868"); rect(tx + 6, ty + 6, 20, 20);
    fill("#ffd166"); rect(tx + 12, ty + 12, 8, 8);
  }

  // 左側林間原木營火堆與森之紅白蘑菇聚落
  fill("#8c5832"); rect(2510, 650, 44, 14);
  let fireFlicker = (floor(frameCount / 6) % 2 === 0) ? 16 : 12;
  fill("#ff8500"); rect(2520, 650 - fireFlicker, 24, fireFlicker);
  fill("#ffd166"); rect(2526, 650 - fireFlicker + 4, 12, fireFlicker - 4);

  // 可愛紅白大蘑菇
  fill("#e04868"); rect(2505, 745, 28, 16); fill("#ffffff"); rect(2512, 761, 14, 14);
  fill("#ffffff"); rect(2510, 749, 6, 6); rect(2522, 751, 6, 6);
  fill("#ff8fab"); rect(2545, 760, 20, 12); fill("#ffffff"); rect(2550, 772, 10, 10);

  // =========================================================================
  // 7. 藥劑師領地 (x: 2410~3070, y: 1330~1980) — 露天魔法鍊金工坊
  // =========================================================================
  // 左側五彩玻璃試管實驗長桌 + 蒸餾器
  fill("#5c3a21"); rect(2480, 1680, 110, 64);
  fill("#ff70a6"); rect(2492, 1692, 12, 18);
  fill("#90e0ef"); rect(2514, 1692, 12, 18);
  fill("#a8e6cf"); rect(2536, 1692, 12, 18);
  fill("#ffd166"); rect(2558, 1692, 14, 18);
  // 魔藥木桶陣
  fill("#8c5832"); rect(2485, 1775, 34, 42); rect(2530, 1775, 34, 42);
  fill("#74c69d"); rect(2491, 1771, 22, 6);
  fill("#ff70a6"); rect(2536, 1771, 22, 6);

  // 右側巨大冒泡鍊金大釜
  fill("#2b2d42"); rect(2870, 1715, 74, 52);
  fill("#8c5832"); rect(2880, 1767, 54, 10);
  fill("#74c69d"); rect(2878, 1707, 58, 12);
  let bubbleY1 = (frameCount * 1.6) % 44;
  let bubbleY2 = ((frameCount + 20) * 1.4) % 44;
  fill("#ff70a6"); rect(2890, 1702 - bubbleY1, 10, 10);
  fill("#ffd166"); rect(2916, 1702 - bubbleY2, 8, 8);

  // =========================================================================
  // 8. 盜賊領地 (x: 1250~1990, y: 1890~2360) — 暗影公會寶藏庫
  // =========================================================================
  // 門口紫火骷髏火盆
  fill("#2c1e26"); rect(1480, 2170, 16, 20); rect(1744, 2170, 16, 20);
  fill("#9d4edd"); rect(1482, 2158, 12, 12); rect(1746, 2158, 12, 12);

  // 左側滿溢金幣的黃金寶山與雙寶箱
  fill("#ffd166"); rect(1330, 2210, 74, 34); rect(1346, 2194, 42, 16);
  fill("#ffffff"); rect(1354, 2202, 8, 8); rect(1382, 2218, 8, 8);
  drawPixelGrid(SPRITE_CHEST, { O: "#2c1e26", T: "#8c5832", Y: "#ffd166" }, 1435, 2245, 4);

  // 右側紅絨布贓物展示台與公會通緝佈告欄
  fill("#8c5832"); rect(1820, 2195, 92, 46);
  fill("#e04868"); rect(1826, 2201, 80, 34);
  fill("#ffd166"); rect(1842, 2210, 16, 14); // 黃金聖杯
  fill("#90e0ef"); rect(1876, 2212, 14, 12); // 藍鑽石
  // 佈告欄
  fill("#8c5832"); rect(1840, 2110, 64, 48);
  fill("#f4e1d2"); rect(1848, 2118, 20, 24); rect(1876, 2118, 20, 24);
}

function drawFairyTaleTerritorySign(b) {
  let sx = b.signPos.x;
  let sy = b.signPos.y;
  let w = 236;
  let h = 38;

  noStroke();
  fill("#e04868");
  rect(sx - w / 2 - 18, sy - 12, 22, 24);
  rect(sx + w / 2 - 4, sy - 12, 22, 24);
  fill("#ff8fab");
  rect(sx - w / 2 - 14, sy - 8, 14, 16);
  rect(sx + w / 2, sy - 8, 14, 16);

  fill("#2c1e26");
  rect(sx - w / 2, sy - h / 2, w, h);
  stroke("#ffd166");
  strokeWeight(3);
  noFill();
  rect(sx - w / 2, sy - h / 2, w, h);
  stroke("#ff8fab");
  strokeWeight(1);
  rect(sx - w / 2 + 4, sy - h / 2 + 4, w - 8, h - 8);
  noStroke();

  fill("#ffd166");
  rect(sx - 6, sy - h / 2 - 6, 12, 6);
  fill("#ff758f");
  rect(sx - w / 2 + 12, sy - 4, 8, 8);
  rect(sx + w / 2 - 20, sy - 4, 8, 8);

  fill("#fff5f7");
  textAlign(CENTER, CENTER);
  textSize(14);
  text(`✦ ${b.name} ✦`, sx, sy + 1);
}

function drawPlayingScreen() {
  const skyColors = {
    MORNING: "#80ed99",
    NOON:    "#72df8b",
    DUSK:    "#b5838d",
    NIGHT:   "#2b2d42"
  };
  background(portalUnlocked ? "#592e53" : skyColors[timePhase]);

  push();
  translate(width / 2, height / 2);
  scale(cam.zoom);
  rotate(cam.angle);
  translate(-cam.x, -cam.y);

  noStroke();

  drawCleanTownTerritories();
  drawNonTerritoryWorldDetails();
  drawCentralPlaza();

  for (let f of flowers) {
    fill(f.color);
    rect(f.x, f.y, 4, 4);
    rect(f.x + 4, f.y + 4, 4, 4);
  }

  drawTerritoryEntranceDecor();
  drawAllBuildingsComplete();

  for (let npc of npcs) {
    let sched = npc.outdoorSchedule[timePhase];
    drawPixelGrid(npc.sprite, npc.palette, sched.x, sched.y + 34, P, 1);

    textAlign(CENTER, CENTER);
    textSize(11);
    fill("#2c1e26");
    rect(sched.x - 56, sched.y - 62, 112, 20);
    fill(npc.solved ? "#a3be8c" : "#ffd166");
    text(npc.solved ? "✔ 聖物已託付" : npc.role, sched.x, sched.y - 52);

    fill("#2c1e26");
    rect(sched.x - 42, sched.y + 38, 84, 18);
    fill("#ffffff");
    text(npc.name, sched.x, sched.y + 47);

    if (dist(player.x, player.y, sched.x, sched.y) < 75) {
      fill("#ff4d6d");
      rect(sched.x - 62, sched.y - 88, 124, 22);
      fill("#ffffff");
      text("按 [E] 聊天打聽", sched.x, sched.y - 77);
    }
  }

  if (player.pet !== "none") {
    let petBounce = player.isMoving ? floor(abs(sin(player.walkCycle)) * 2) * P : 0;
    drawPetById(player.pet, petPos.x, petPos.y + 24 - petBounce, P, player.facing);
  }

  let walkOffset = player.isMoving ? floor(abs(sin(player.walkCycle)) * 2) * P : 0;
  if (invulnTimer === 0 || floor(invulnTimer / 4) % 2 === 0) {
    drawPlayerAvatar(player.x, player.y + 36 - walkOffset, P, player.facing, player.isMoving);
  }

  if (waterSplashTimer > 0) {
    fill("#2c1e26");
    rect(player.x - 84, player.y - 96, 168, 22);
    fill("#ff758f");
    textAlign(CENTER, CENTER);
    textSize(12);
    text("💦 掉進深水區 -1 HP！", player.x, player.y - 85);
  }

  fill("#2c1e26");
  let tagW = max(64, playerName.length * 14 + 16);
  rect(player.x - tagW / 2, player.y - 68 - walkOffset, tagW, 18);
  fill("#ffc2d1");
  textAlign(CENTER, CENTER);
  textSize(11);
  text(playerName, player.x, player.y - 59 - walkOffset);

  for (let b of buildings) {
    drawFairyTaleTerritorySign(b);
  }

  if (timePhase === "MORNING" || timePhase === "NOON") {
    for (let bf of butterflies) {
      bf.x += cos(frameCount * 0.05 + bf.phase) * 1.2;
      bf.y += sin(frameCount * 0.08 + bf.phase) * 1.0;
      fill(bf.color);
      let wingW = (floor(frameCount / 6) % 2 === 0) ? 8 : 4;
      rect(bf.x - wingW, bf.y, wingW, 6);
      rect(bf.x + 2, bf.y, wingW, 6);
    }
  } else if (timePhase === "NIGHT") {
    for (let ff of fireflies) {
      let glow = sin(frameCount * 0.08 + ff.phase) * 100 + 155;
      fill(255, 240, 120, glow);
      rect(ff.x + sin(frameCount * 0.03 + ff.phase) * 12, ff.y + cos(frameCount * 0.03 + ff.phase) * 12, 6, 6);
    }
  }

  fill(portalUnlocked ? "#ff758f" : "#ffc2d1");
  for (let wp of worldPetals) {
    rect(floor(wp.x / 4) * 4, floor(wp.y / 4) * 4, wp.size, wp.size);
  }

  pop();

  if (timePhase === "DUSK") {
    fill(255, 140, 100, 35);
    rect(0, 0, width, height);
  } else if (timePhase === "NIGHT") {
    fill(18, 22, 48, 75);
    rect(0, 0, width, height);
  }

  drawHUD();
  drawMinimap();

  if (portalAnimTimer > 0) {
    fill(224, 72, 104, sin(portalAnimTimer * 0.2) * 80 + 80);
    rect(0, 0, width, height);
    fill("#2c1e26");
    rect(width / 2 - 240, height * 0.22, 480, 76);
    stroke("#ffd166"); strokeWeight(4); noFill();
    rect(width / 2 - 240, height * 0.22, 480, 76); noStroke();
    fill("#ffd166"); textAlign(CENTER, CENTER); textSize(18);
    text("✨ 全部 8 件職業聖物已集齊！ ✨", width / 2, height * 0.22 + 24);
    fill("#ffffff"); textSize(14);
    text("地圖中央已開啟【薔薇女王 Rosalia】的神秘傳送門！", width / 2, height * 0.22 + 52);
  }
}

function drawAllBuildingsComplete() {
  const winGlow = (timePhase === "NIGHT" || timePhase === "DUSK") ? "#ffd166" : "#8ecae6";

  drawPixelGrid(BUILDING_PAGODA_CASTLE, { O: "#2c1e26", Y: "#ffd166", R: "#ff758f", W: "#ffffff", B: winGlow, D: "#6f4e37" }, 1660, 1500, 8);
  drawPixelGrid(BUILDING_PAGODA_CASTLE, { O: "#2c1e26", Y: "#ffd166", R: "#ff8fab", W: "#fff3b0", B: winGlow, D: "#8c5832" }, 540, 470, 8);
  drawPixelGrid(BUILDING_TOWN_HOUSE,     { O: "#2c1e26", Y: "#e5e9f0", R: "#3b6ea5", W: "#f8f9fa", B: winGlow, D: "#2e3440" }, 540, 1590, 8);
  drawPixelGrid(BUILDING_MAGIC_TOWER,    { O: "#2c1e26", Y: "#ffd166", P: "#7b5294", W: "#e0aaff", D: "#241e30" }, 1220, 420, 8);
  drawPixelGrid(BUILDING_TOWN_HOUSE,     { O: "#2c1e26", Y: "#ffffff", R: "#ffd166", W: "#ffffff", B: winGlow, D: "#8c5832" }, 2030, 420, 8);
  drawPixelGrid(BUILDING_TOWN_HOUSE,     { O: "#2c1e26", Y: "#a3be8c", R: "#2d6a4f", W: "#f4e1d2", B: winGlow, D: "#5c3a21" }, 2740, 540, 8);
  drawPixelGrid(BUILDING_TOWN_HOUSE,     { O: "#2c1e26", Y: "#90e0ef", R: "#ff70a6", W: "#f8f9fa", B: winGlow, D: "#2b2d42" }, 2740, 1580, 8);
  drawPixelGrid(BUILDING_PAGODA_CASTLE, { O: "#2c1e26", Y: "#ffd166", R: "#5a3d7a", W: "#e5e9f0", B: winGlow, D: "#241734" }, 1620, 2110, 8);

  for (let b of buildings) {
    fill("#ffd166");
    rect(b.door.x - 16, b.door.y - 4, 32, 8);
    if (dist(player.x, player.y, b.door.x, b.door.y) < 75) {
      fill("#2c1e26");
      rect(b.door.x - 86, b.door.y - 44, 172, 26);
      stroke("#ffd166"); strokeWeight(2); noFill();
      rect(b.door.x - 86, b.door.y - 44, 172, 26); noStroke();
      fill("#ffd166");
      textAlign(CENTER, CENTER);
      textSize(12);
      text(`按下 E 進入${b.buildingName}`, b.door.x, b.door.y - 31);
    }
  }
}

function drawCentralPlaza() {
  fill("#ffffff");
  rect(1480, 1020, 240, 220);
  stroke("#ffd166"); strokeWeight(4); noFill();
  rect(1488, 1028, 224, 204); noStroke();

  if (portalUnlocked) {
    let pulse = sin(frameCount * 0.15) * 12;
    fill("#ff4d6d");
    rect(1560 - pulse / 2, 1070 - pulse / 2, 80 + pulse, 100 + pulse);
    fill("#241e30"); rect(1572, 1082, 56, 76);
    fill("#ff758f"); rect(1584, 1094, 32, 52);

    fill("#2c1e26"); rect(1510, 1036, 180, 24);
    fill("#ffd166"); textAlign(CENTER, CENTER); textSize(12);
    text("🔥 按 [E] 挑戰薔薇女王！", 1600, 1048);
  } else {
    let count = relics.filter(r => r.collected).length;
    fill("#2e273d"); rect(1510, 1080, 180, 60);
    fill("#fae6ec"); textAlign(CENTER, CENTER); textSize(12);
    text(`封印傳送門\n已收集聖物: ${count} / ${relics.length}`, 1600, 1110);
  }
}

// === 11. 建築物獨立室內探索系統 ===
function enterBuilding(b) {
  AudioEngine.door();
  activeBuilding = b;
  returnOutdoorPos = { x: player.x, y: player.y };
  indoorPlayer = { x: 400, y: 450 };
  gameState = "INDOOR";
  AudioEngine.setTrack(b.track);
}

function exitBuilding() {
  AudioEngine.door();
  player.x = returnOutdoorPos.x;
  player.y = returnOutdoorPos.y;
  cam.x = player.x;
  cam.y = player.y;
  activeBuilding = null;
  gameState = "PLAYING";
}

function updateIndoor() {
  let spd = 4.6;
  let inputVec = getMoveInputVector();
  player.isMoving = (inputVec.x !== 0 || inputVec.y !== 0);

  if (player.isMoving) {
    let mag = Math.hypot(inputVec.x, inputVec.y) || 1;
    let nx = indoorPlayer.x + (inputVec.x / mag) * spd;
    let ny = indoorPlayer.y + (inputVec.y / mag) * spd;

    nx = constrain(nx, 140, 660);
    ny = constrain(ny, 185, 480);

    if (!(nx > 325 && nx < 475 && ny > 250 && ny < 310)) {
      indoorPlayer.x = nx;
      indoorPlayer.y = ny;
    }

    if (inputVec.x < 0) player.facing = -1;
    if (inputVec.x > 0) player.facing = 1;
    player.walkCycle += 0.32;
    stepSoundTimer++;
    if (stepSoundTimer % 16 === 0) AudioEngine.step();
  } else {
    player.walkCycle = 0;
  }
}

function drawIndoorScreen() {
  background("#16131c");
  const b = activeBuilding;
  const th = b.indoorTheme;
  const npc = npcs.find(n => n.id === b.npcId);
  const relic = relics.find(r => r.id === npc.relicId);

  push();
  translate(width / 2 - 400, height / 2 - 300);
  noStroke();

  fill(th.wall); rect(100, 80, 600, 100);
  fill(th.floor); rect(100, 180, 600, 340);

  fill(th.carpet); rect(240, 220, 320, 260);
  stroke(th.accent); strokeWeight(4); noFill();
  rect(248, 228, 304, 244); noStroke();

  fill("#5c3a21"); rect(120, 110, 90, 75); rect(590, 110, 90, 75);
  fill(th.accent);
  rect(130, 125, 70, 8); rect(130, 148, 70, 8);
  rect(600, 125, 70, 8); rect(600, 148, 70, 8);

  fill("#ffd166"); rect(270, 105, 56, 56); rect(474, 105, 56, 56);
  let flame = (floor(frameCount / 8) % 2 === 0) ? 8 : 6;
  fill("#e5e9f0"); rect(230, 145, 10, 30); rect(560, 145, 10, 30);
  fill("#ff758f"); rect(231, 145 - flame, 8, flame); rect(561, 145 - flame, 8, flame);

  fill("#6f4e37"); rect(340, 260, 120, 44);
  fill(th.accent); rect(348, 266, 104, 12);

  if (!b.chest.opened) {
    drawPixelGrid(SPRITE_CHEST, { O: "#2c1e26", T: "#8c5832", Y: "#ffd166" }, b.chest.x, b.chest.y + 20, 4);
    if (dist(indoorPlayer.x, indoorPlayer.y, b.chest.x, b.chest.y) < 65) {
      fill("#2c1e26"); rect(b.chest.x - 75, b.chest.y - 42, 150, 22);
      fill("#ffd166"); textAlign(CENTER, CENTER); textSize(11);
      text(`按 [E] 開啟${b.chest.label}`, b.chest.x, b.chest.y - 31);
    }
  }

  drawPixelGrid(npc.sprite, npc.palette, npc.indoorX, npc.indoorY + 34, P, 1);
  fill("#2c1e26"); rect(npc.indoorX - 58, npc.indoorY - 62, 116, 20);
  fill("#ffd166"); textAlign(CENTER, CENTER); textSize(11);
  text(`${npc.name} (${npc.role})`, npc.indoorX, npc.indoorY - 52);

  if (!relic.collected) {
    let floatY = sin(frameCount * 0.08) * 5;
    fill(relic.color); rect(400 - 10, 250 + floatY, 20, 20);
    fill("#ffffff"); rect(400 - 4, 256 + floatY, 8, 8);
  }

  if (dist(indoorPlayer.x, indoorPlayer.y, npc.indoorX, npc.indoorY + 50) < 95) {
    fill("#ff4d6d"); rect(npc.indoorX - 72, npc.indoorY - 88, 144, 22);
    fill("#ffffff"); textAlign(CENTER, CENTER); textSize(11);
    text(npc.solved ? "按 [E] 聆聽角色故事" : "按 [E] 接受聖物委託", npc.indoorX, npc.indoorY - 77);
  }

  let walkOffset = player.isMoving ? floor(abs(sin(player.walkCycle)) * 2) * P : 0;
  drawPlayerAvatar(indoorPlayer.x, indoorPlayer.y + 34 - walkOffset, P, player.facing, player.isMoving);

  fill("#ffd166"); rect(350, 488, 100, 28);
  fill("#2c1e26"); textAlign(CENTER, CENTER); textSize(11);
  text("EXIT 出口", 400, 502);

  if (indoorPlayer.y > 445 && abs(indoorPlayer.x - 400) < 70) {
    fill("#2c1e26"); rect(310, 430, 180, 26);
    stroke("#ffd166"); strokeWeight(2); noFill();
    rect(310, 430, 180, 26); noStroke();
    fill("#ffd166"); textAlign(CENTER, CENTER); textSize(12);
    text("按下 E 離開建築", 400, 443);
  }

  fill("#2c1e26"); rect(240, 44, 320, 32);
  stroke(th.accent); strokeWeight(3); noFill();
  rect(240, 44, 320, 32); noStroke();
  fill("#ffffff"); textAlign(CENTER, CENTER); textSize(15);
  text(`🏠 ${b.buildingName} — 室內場景`, 400, 60);

  pop();
  drawHUD();
}

function drawRelicUnlockBanner(relic) {
  if (!relic) return;
  let boxW = 460, boxH = 120;
  let bx = width / 2 - boxW / 2, by = height * 0.18;
  fill(28, 24, 36, 240);
  rect(bx, by, boxW, boxH);
  stroke("#ffd166"); strokeWeight(4); noFill();
  rect(bx, by, boxW, boxH); noStroke();

  fill(relic.color);
  rect(bx + 36, by + 36, 48, 48);
  fill("#ffffff");
  rect(bx + 48, by + 48, 24, 24);

  textAlign(LEFT, TOP);
  fill("#ffd166"); textSize(16);
  text(`✨ 獲得專屬聖物：【${relic.name}】！`, bx + 104, by + 20);
  fill("#fae6ec"); textSize(12);
  text(relic.desc, bx + 104, by + 48, boxW - 120);
  fill("#a3be8c"); textSize(11);
  text("※ 已永久登錄至 [B] 聖物收藏圖鑑！", bx + 104, by + 88);
}

// === 12. 統一主角與寵物繪製 ===
function drawPlayerAvatar(centerX, bottomY, scaleUnit, facing, isWalking = false) {
  const walkFrame = isWalking && floor(frameCount / 7) % 2 === 1;
  if (player.outfit === "lolita") {
    const sprite = walkFrame ? BEAD_LOLITA_WALK : BEAD_LOLITA_IDLE;
    const pal = {
      O: "#3d2616", H: "#ffca3a", L: "#fff3b0", S: "#ffe8d6",
      E: "#3d2616", B: "#ff9ebb", W: "#ffffff", R: "#ff4d6d",
      C: "#ff758f", A: "#ffc2d1", K: "#582f0e"
    };
    drawPixelGrid(sprite, pal, centerX, bottomY, scaleUnit, facing);
  } else if (player.outfit === "princess") {
    const pal = {
      O: "#1d263b", H: "#adb5bd", L: "#f8f9fa", S: "#ffe8d6",
      E: "#1d263b", B: "#ff9ebb", W: "#ffffff", R: "#3a86ff",
      C: "#2b2d42", A: "#ffffff", K: "#1d263b"
    };
    drawPixelGrid(BEAD_PRINCESS, pal, centerX, bottomY, scaleUnit, facing);
  } else if (player.outfit === "healer") {
    const pal = {
      O: "#3d2616", H: "#9c6644", L: "#ddb892", S: "#ffe8d6",
      E: "#3d2616", B: "#ff9ebb", W: "#ffffff", Y: "#ffd166",
      R: "#ff9f1c", C: "#fff3b0", A: "#ffd166", K: "#582f0e"
    };
    drawPixelGrid(BEAD_HEALER, pal, centerX, bottomY, scaleUnit, facing);
  } else if (player.outfit === "mage") {
    const pal = {
      O: "#241734", H: "#7b2cbf", L: "#c77dff", S: "#ffe8d6",
      E: "#241734", B: "#ff9ebb", W: "#ffffff", R: "#e04868",
      Y: "#ffd166", C: "#ff4d6d", A: "#ffccd5", K: "#4a1c40"
    };
    drawPixelGrid(BEAD_MAGE, pal, centerX, bottomY, scaleUnit, facing);
  }

  const headTopY = bottomY - 19 * scaleUnit;
  if (player.hat === "crown") drawPixelGrid(SPRITE_HAT_CROWN, { O: "#2c1e26", Y: "#ffd166" }, centerX, headTopY, scaleUnit, facing);
  else if (player.hat === "foxMask") drawPixelGrid(SPRITE_HAT_FOX, { O: "#2c1e26", W: "#ffffff", R: "#d94141" }, centerX, headTopY + 5 * scaleUnit, scaleUnit, facing);
  else if (player.hat === "witchHat") drawPixelGrid(SPRITE_HAT_WITCH, { O: "#2c1e26", P: "#7b5294", Y: "#ffd166" }, centerX, headTopY + 3 * scaleUnit, scaleUnit, facing);
}

function drawPetById(petId, centerX, bottomY, scaleUnit, facing) {
  if (petId === "shiba") drawPixelGrid(SPRITE_SHIBA, { O: "#d98a3c", E: "#1c1824", W: "#ffffff", C: "#fff5e4", N: "#1c1824" }, centerX, bottomY, scaleUnit, facing);
  else if (petId === "cat") drawPixelGrid(SPRITE_CAT, { W: "#f8f9fa", P: "#f4b8c8", E: "#1c1824", Y: "#ffdf6b", B: "#f28b9c", R: "#d94141" }, centerX, bottomY, scaleUnit, facing);
  else if (petId === "fairy") drawPixelGrid(SPRITE_FAIRY, { C: "#a8e6cf", Y: "#ffdf6b", E: "#1c1824", W: "#ffffff" }, centerX, bottomY - 12, scaleUnit, facing);
}

// === 13. 頂部狀態列 (HUD) ===
function drawHUD() {
  fill("#1c1824");
  noStroke();
  rect(0, 0, width, 58);
  fill("#f4b8c8");
  rect(0, 54, width, 4);

  textAlign(LEFT, CENTER);
  textSize(14);
  fill("#ff758f");
  let hearts = "";
  for (let i = 0; i < maxHp; i++) hearts += i < hp ? "♥" : "♡";
  text(`HP:${hearts}`, 14, 18);

  let relicCount = relics.filter(r => r.collected).length;
  fill("#fae6ec");
  textSize(13);
  text(`●金幣:${coins}  ✨聖物:${relicCount}/${relics.length}  ${getFormattedTime()}`, 135, 18);

  fill("#d8b4c0");
  textSize(11);
  text("移動:方向鍵/WASD | 進出建築/對話:[E] | [T]推進時間 | [V]遠近景 | [R]重置鏡頭", 14, 40);

  let volPct = Math.round(AudioEngine.volume * 100);
  fill("#3b334d"); rect(width - 445, 10, 26, 32);
  fill("#ffffff"); textAlign(CENTER, CENTER); textSize(13); text("-", width - 432, 26);

  fill("#2e273d"); rect(width - 417, 10, 50, 32);
  fill("#a8e6cf"); textSize(11); text(`${volPct}%`, width - 392, 26);

  fill("#3b334d"); rect(width - 365, 10, 26, 32);
  fill("#ffffff"); textSize(13); text("+", width - 352, 26);

  fill("#3b334d"); rect(width - 332, 10, 74, 32);
  fill("#ffd166"); textSize(11);
  text(AudioEngine.bgmEnabled ? "🎵音樂開" : "🔇音樂關", width - 295, 26);

  fill("#3b334d"); rect(width - 250, 10, 76, 32);
  fill("#a8e6cf"); textSize(11);
  text(cam.viewPreset === "CLOSE" ? "🔭遠景[V]" : "🔍近景[V]", width - 212, 26);

  fill("#c44d69"); rect(width - 166, 10, 152, 32);
  fill("#ffffff"); textSize(12);
  text("📖 圖鑑與轉蛋 [B]", width - 90, 26);
}

function drawMinimap() {
  let mapW = 160, mapH = 120;
  let mapX = width - mapW - 14, mapY = height - mapH - 14;
  fill(28, 24, 36, 215); rect(mapX, mapY, mapW, mapH);
  stroke("#f4b8c8"); strokeWeight(2); noFill();
  rect(mapX, mapY, mapW, mapH); noStroke();

  for (let b of buildings) {
    fill("#ffd166");
    rect(mapX + (b.door.x / WORLD_W) * mapW - 2, mapY + (b.door.y / WORLD_H) * mapH - 2, 5, 5);
  }
  fill(portalUnlocked ? "#ff758f" : "#88c0d0");
  rect(mapX + (1600 / WORLD_W) * mapW - 3, mapY + (1120 / WORLD_H) * mapH - 3, 6, 6);

  fill("#ffffff");
  rect(mapX + (player.x / WORLD_W) * mapW - 3, mapY + (player.y / WORLD_H) * mapH - 3, 6, 6);
}

// === 14. Boss 戰前滿血恢復機制與薔薇女王 Rosalia 系統 ===
function triggerBossEntryHeal() {
  AudioEngine.heal();
  hp = maxHp;
  invulnTimer = 0;
  healAnimTimer = 150;
  gameState = "BOSS_HEAL";
}

function updateBossHeal() {
  healAnimTimer--;
  if (healAnimTimer <= 0) startBossFight();
}

function drawBossHealScreen() {
  background("#2e182d");
  noStroke();

  let pulse = sin(frameCount * 0.15) * 30;
  fill(255, 117, 143, 60);
  rect(width / 2 - 220 - pulse, height / 2 - 180 - pulse, 440 + pulse * 2, 360 + pulse * 2);
  fill(255, 194, 209, 90);
  rect(width / 2 - 140, height / 2 - 120, 280, 240);

  for (let i = 0; i < 8; i++) {
    let hx = width / 2 - 140 + i * 40;
    let hy = height / 2 + 60 - ((frameCount * 3 + i * 25) % 180);
    fill("#ff758f");
    textAlign(CENTER, CENTER);
    textSize(22);
    text("♥", hx, hy);
  }

  drawPlayerAvatar(width / 2, height / 2 + 52, 5, 1, false);

  textAlign(CENTER, CENTER);
  fill("#ffd166");
  textSize(24);
  text("準備好了嗎？冒險者！", width / 2, height * 0.22);

  fill("#ff8fab");
  textSize(20);
  text("✨ 生命值已完全恢復！(HP 5/5) ✨", width / 2, height * 0.30);

  drawHUD();
}

function startBossFight() {
  gameState = "BOSS_FIGHT";
  AudioEngine.setTrack("boss");
  hp = maxHp;
  invulnTimer = 0;

  player.x = width / 2;
  player.y = height * 0.72;
  player.z = 0;
  player.vz = 0;

  boss.x = width / 2;
  boss.y = height * 0.30;
  boss.phase = 1;
  boss.phaseTimer = 0;
  boss.vulnerable = false;
  boss.lasers = [];
  boss.vines = [];
  boss.safeZones = [];
  boss.gemOrder = shuffle([0, 1, 2, 3]);
  boss.gemStep = 0;

  const colors = [
    { name: "紅寶石", hex: "#e04868" },
    { name: "藍水晶", hex: "#5e81ac" },
    { name: "翡翠綠", hex: "#a3be8c" },
    { name: "黃金光", hex: "#ffd166" }
  ];
  boss.pillars = colors.map((c, idx) => ({
    id: idx, name: c.name, color: c.hex,
    x: width * (0.2 + idx * 0.2), y: height * 0.62, activated: false
  }));
}

function updateBossFight() {
  if (invulnTimer > 0) invulnTimer--;
  boss.phaseTimer++;

  let spd = 5.2;
  let inputVec = getMoveInputVector();
  player.isMoving = (inputVec.x !== 0 || inputVec.y !== 0);
  if (player.isMoving) {
    let mag = Math.hypot(inputVec.x, inputVec.y) || 1;
    player.x += (inputVec.x / mag) * spd;
    player.y += (inputVec.y / mag) * spd;
    if (inputVec.x < 0) player.facing = -1;
    if (inputVec.x > 0) player.facing = 1;
    player.walkCycle += 0.32;
  }

  if (player.z > 0 || player.vz > 0) {
    player.z += player.vz;
    player.vz -= 0.7;
    if (player.z <= 0) { player.z = 0; player.vz = 0; }
  }

  player.x = constrain(player.x, 60, width - 60);
  player.y = constrain(player.y, height * 0.42, height - 60);

  if (boss.phase === 1) {
    if (boss.phaseTimer % 95 === 1) {
      let side = random(["LEFT", "RIGHT"]);
      let targetY = constrain(player.y + random(-40, 40), height * 0.45, height - 70);
      boss.lasers.push({ side, y: targetY, state: "warn", timer: 55 });
    }
    for (let i = boss.lasers.length - 1; i >= 0; i--) {
      let l = boss.lasers[i];
      l.timer--;
      if (l.timer <= 0 && l.state === "warn") {
        l.state = "fire"; l.timer = 28; AudioEngine.laser();
      } else if (l.timer <= 0 && l.state === "fire") {
        boss.lasers.splice(i, 1); continue;
      }
      if (l.state === "fire") {
        let hitX = l.side === "LEFT" ? (player.x < width * 0.55) : (player.x > width * 0.45);
        if (hitX && abs(player.y - l.y) < 34) bossTakePlayerDamage();
      }
    }
    if (boss.phaseTimer > 720) {
      boss.phase = 2; boss.phaseTimer = 0; boss.lasers = []; AudioEngine.heal();
    }
  } else if (boss.phase === 2) {
    if (boss.phaseTimer % 120 === 1) {
      let safeX = random(width * 0.2, width * 0.8);
      let safeY = random(height * 0.52, height * 0.82);
      boss.safeZones = [{ x: safeX, y: safeY, r: 58 }];
      boss.vines = [{ state: "warn", timer: 65, safeX, safeY, r: 58 }];
    }
    for (let i = boss.vines.length - 1; i >= 0; i--) {
      let v = boss.vines[i];
      v.timer--;
      if (v.timer <= 0 && v.state === "warn") {
        v.state = "active"; v.timer = 35; AudioEngine.laser();
      } else if (v.timer <= 0 && v.state === "active") {
        boss.vines.splice(i, 1); boss.safeZones = []; continue;
      }
      if (v.state === "active") {
        let inSafe = dist(player.x, player.y, v.safeX, v.safeY) < v.r;
        let isJumpingHigh = player.z > 18;
        if (!inSafe && !isJumpingHigh) bossTakePlayerDamage();
      }
    }
    if (boss.phaseTimer > 720) {
      boss.phase = 3; boss.phaseTimer = 0; boss.vines = []; boss.safeZones = []; AudioEngine.heal();
    }
  } else if (boss.phase === 3 && !boss.vulnerable) {
    for (let p of boss.pillars) {
      if (!p.activated && dist(player.x, player.y, p.x, p.y) < 44) {
        if (p.id === boss.gemOrder[boss.gemStep]) {
          p.activated = true; boss.gemStep++; AudioEngine.collect();
          if (boss.gemStep >= 4) { boss.vulnerable = true; AudioEngine.heal(); }
        } else {
          boss.gemStep = 0; boss.pillars.forEach(pl => pl.activated = false); AudioEngine.hurt();
        }
      }
    }
  }
}

function bossTakePlayerDamage() {
  if (invulnTimer > 0) return;
  hp -= 1;
  invulnTimer = 60;
  AudioEngine.hurt();
  if (hp <= 0) {
    hp = 0;
    gameState = "GAMEOVER";
  }
}

function drawBossFightScreen() {
  background("#241426");
  noStroke();

  fill("#381d3b"); rect(40, height * 0.42, width - 80, height * 0.52);
  stroke("#e04868"); strokeWeight(4); noFill();
  rect(40, height * 0.42, width - 80, height * 0.52); noStroke();

  for (let l of boss.lasers) {
    let startX = l.side === "LEFT" ? 40 : width * 0.45;
    let beamW = width * 0.52 - 40;
    if (l.state === "warn") {
      fill(224, 72, 104, 80); rect(startX, l.y - 28, beamW, 56);
      fill("#ffd166"); textAlign(CENTER, CENTER); textSize(13);
      text("⚠ 薔薇光波警示！快往反方向閃避！", startX + beamW / 2, l.y);
    } else {
      fill("#ff758f"); rect(startX, l.y - 28, beamW, 56);
      fill("#ffffff"); rect(startX, l.y - 10, beamW, 20);
    }
  }

  for (let v of boss.vines) {
    if (v.state === "warn") {
      fill(224, 72, 104, 70); rect(44, height * 0.43, width - 88, height * 0.50);
    } else {
      fill("#8c2d45"); rect(44, height * 0.43, width - 88, height * 0.50);
      fill("#ff758f");
      for (let vx = 60; vx < width - 70; vx += 48) {
        for (let vy = height * 0.46; vy < height * 0.90; vy += 48) {
          if (dist(vx, vy, v.safeX, v.safeY) > v.r) rect(vx, vy, 16, 16);
        }
      }
    }
    fill("#a3be8c"); rect(v.safeX - v.r, v.safeY - v.r, v.r * 2, v.r * 2);
    fill("#1c1824"); textAlign(CENTER, CENTER); textSize(12);
    text("安全區域\n或按[SPACE]跳躍", v.safeX, v.safeY);
  }

  if (boss.phase === 3) {
    for (let p of boss.pillars) {
      fill(p.activated ? "#ffffff" : p.color);
      rect(p.x - 24, p.y - 24, 48, 48);
      fill("#1c1824"); textAlign(CENTER, CENTER); textSize(12);
      text(p.activated ? "✔已解除" : p.name, p.x, p.y + 36);
    }
  }

  let bossFloat = sin(frameCount * 0.06) * 8;
  const rosaliaPalette = {
    P: "#f7c6d4", R: "#c92a42", Y: "#ffd166", S: "#fff0e5",
    H: "#eceff4", E: "#e04868", B: "#ff8fa3", K: "#2b1622",
    G: "#e6b89c", W: "#ffffff"
  };
  drawPixelGrid(SPRITE_ROSALIA, rosaliaPalette, boss.x, boss.y + 70 + bossFloat, 5, 1);

  if (boss.phase === 3 && !boss.vulnerable) {
    stroke("#ffd166"); strokeWeight(4); noFill();
    rect(boss.x - 95, boss.y - 95 + bossFloat, 190, 180); noStroke();
    boss.pillars.forEach((p, idx) => {
      if (!p.activated) {
        fill(p.color);
        rect(boss.x - 68 + idx * 40, boss.y - 118 + bossFloat, 16, 16);
      }
    });
  }

  let walkOffset = player.isMoving ? floor(abs(sin(player.walkCycle)) * 2) * P : 0;
  fill(0, 0, 0, 100); rect(player.x - 20, player.y + 30, 40, 10);
  if (invulnTimer === 0 || floor(invulnTimer / 4) % 2 === 0) {
    drawPlayerAvatar(player.x, player.y + 36 - walkOffset - player.z, P, player.facing, player.isMoving);
  }
  if (invulnTimer > 30) {
    fill("#ff4d6d"); textAlign(CENTER, CENTER); textSize(14);
    text("💔 受到攻擊 -1 HP!", player.x, player.y - 80);
  }

  drawHUD();

  fill("#1c1824"); rect(width / 2 - 280, 64, 560, 52);
  stroke("#e04868"); strokeWeight(3); noFill();
  rect(width / 2 - 280, 64, 560, 52); noStroke();
  textAlign(CENTER, CENTER); fill("#ff758f"); textSize(14);
  text(`♛ 薔薇女王 Rosalia — 第 ${boss.phase} 階段 ♛`, width / 2, 78);
  fill("#ffd166"); textSize(12);
  if (boss.phase === 1) text("觀察紅色警示區，左右移動閃避薔薇光波！", width / 2, 100);
  else if (boss.phase === 2) text("躲進綠色安全區域，或按 [SPACE] 跳躍避開玫瑰藤蔓！", width / 2, 100);
  else if (boss.phase === 3 && !boss.vulnerable) {
    let orderNames = boss.gemOrder.map(id => boss.pillars[id].name).join(" → ");
    text(`依序踩亮四色機關解除結界：【 ${orderNames} 】`, width / 2, 100);
  } else if (boss.vulnerable) {
    fill("#a3be8c");
    text("✨ 女王結界已解除！快按 [F] 鍵釋放八聖物星光淨化！ ✨", width / 2, 100);
  }
}

function drawGameOverScreen() {
  background("#1c1118");
  noStroke();
  textAlign(CENTER, CENTER);

  fill("#ff4d6d");
  textSize(min(width * 0.06, 44));
  text("OH NO! 再試一次吧！", width / 2, height * 0.34);

  fill("#fae6ec");
  textSize(16);
  text("愛心已經全部消耗完畢了，重新調整節奏再挑戰薔薇女王吧！", width / 2, height * 0.44);

  let btnW = 240, btnH = 54;
  let btnX = width / 2 - btnW / 2, btnY = height * 0.56;
  let hover = mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH;

  fill(hover ? "#ff758f" : "#e04868");
  rect(btnX, btnY, btnW, btnH);
  stroke("#ffffff"); strokeWeight(3); noFill();
  rect(btnX, btnY, btnW, btnH); noStroke();

  fill("#ffffff"); textSize(18);
  text("↻ 重新挑戰 Boss 戰", width / 2, btnY + btnH / 2);
}

// === 15. 夢幻勝利結局 ===
function updateEnding() {
  endingTimer++;
  if (endingTimer % 4 === 0) {
    confetti.push({
      x: random(width), y: -10, size: random([6, 10]),
      color: random(["#ff758f", "#ffd166", "#a8e6cf", "#b48ead", "#ffffff"]),
      vy: random(2, 4.5), vx: random(-1.5, 1.5)
    });
  }
  for (let i = confetti.length - 1; i >= 0; i--) {
    let c = confetti[i];
    c.x += c.vx; c.y += c.vy;
    if (c.y > height) confetti.splice(i, 1);
  }
}

function drawEndingScreen() {
  background("#ffeef2");
  noStroke();
  fill("#fff5f7"); rect(0, height * 0.25, width, height * 0.35);
  fill("#c7e8ca"); rect(0, height * 0.60, width, height * 0.40);

  for (let c of confetti) {
    fill(c.color);
    rect(floor(c.x / 4) * 4, floor(c.y / 4) * 4, c.size, c.size);
  }

  textAlign(CENTER, CENTER);
  fill("#e04868"); textSize(min(width * 0.065, 46));
  text("CONGRATULATIONS!", width / 2, height * 0.14);

  fill("#5c3a21"); textSize(min(width * 0.032, 20));
  text("你已經完成了這場奇幻冒險！", width / 2, height * 0.22);

  let danceBounce = abs(sin(endingTimer * 0.14)) * 14;
  const purifiedRosalia = {
    P: "#ffffff", R: "#ff8fa3", Y: "#ffd166", S: "#fff0e5",
    H: "#ffffff", E: "#ff758f", B: "#ffb3c1", K: "#f7c6d4",
    G: "#ffd166", W: "#ffffff"
  };
  drawPixelGrid(SPRITE_ROSALIA, purifiedRosalia, width * 0.5, height * 0.56 - danceBounce, 4, 1);

  drawPlayerAvatar(width * 0.5 - 95, height * 0.65 - abs(sin(endingTimer * 0.16 + 1)) * 12, 4, 1, true);
  npcs.forEach((npc, idx) => {
    let offset = (idx < 4) ? (-175 - idx * 66) : (105 + (idx - 4) * 66);
    let px = width * 0.5 + offset;
    if (px > 40 && px < width - 40) {
      let b = abs(sin(endingTimer * 0.15 + idx)) * 12;
      drawPixelGrid(npc.sprite, npc.palette, px, height * 0.65 - b, 3.5, 1);
    }
  });

  let btnW = 230, btnH = 50;
  let btn1X = width / 2 - btnW - 16, btnY = height * 0.78;
  let btn2X = width / 2 + 16;

  let hover1 = mouseX > btn1X && mouseX < btn1X + btnW && mouseY > btnY && mouseY < btnY + btnH;
  fill(hover1 ? "#ff758f" : "#e04868"); rect(btn1X, btnY, btnW, btnH);
  stroke("#ffffff"); strokeWeight(3); noFill(); rect(btn1X, btnY, btnW, btnH); noStroke();
  fill("#ffffff"); textSize(16); text("再玩一次 PLAY AGAIN", btn1X + btnW / 2, btnY + btnH / 2);

  let hover2 = mouseX > btn2X && mouseX < btn2X + btnW && mouseY > btnY && mouseY < btnY + btnH;
  fill(hover2 ? "#6e5c78" : "#4a3b52"); rect(btn2X, btnY, btnW, btnH);
  stroke("#ffffff"); strokeWeight(3); noFill(); rect(btn2X, btnY, btnW, btnH); noStroke();
  fill("#ffffff"); textSize(16); text("返回主選單 MAIN MENU", btn2X + btnW / 2, btnY + btnH / 2);
}

// === 16. 對話故事與教育委託視窗、聖物收藏圖鑑與轉蛋衣櫃 ===
function drawQuizModal() {
  fill(0, 0, 0, 175); rect(0, 0, width, height);

  let boxW = min(width * 0.88, 560), boxH = 380;
  let boxX = width / 2 - boxW / 2, boxY = height / 2 - boxH / 2;

  fill("#fcf6f0"); rect(boxX, boxY, boxW, boxH);
  stroke("#5c3a21"); strokeWeight(4); noFill(); rect(boxX, boxY, boxW, boxH); noStroke();

  fill("#3d2c2e"); textAlign(LEFT, TOP); textSize(16);
  text(`${activeNPC.name}（${activeNPC.role}）：`, boxX + 24, boxY + 18, boxW - 48);

  fill("#f0e2d5"); rect(boxX + 24, boxY + 46, boxW - 48, 56);
  fill("#5c3a21"); textSize(12);
  text(`【角色故事】${activeNPC.story}`, boxX + 32, boxY + 52, boxW - 64);

  if (activeNPC.solved) {
    fill("#2d6a4f"); textSize(14);
    text("✔ 你已經完成委託並獲得了專屬聖物！祝你在櫻花村冒險順利！", boxX + 24, boxY + 125, boxW - 48);
    fill("#c44d69"); rect(boxX + boxW / 2 - 80, boxY + 280, 160, 42);
    fill("#ffffff"); textAlign(CENTER, CENTER); textSize(14);
    text("關閉對話 [ESC]", boxX + boxW / 2, boxY + 301);
    return;
  }

  fill("#1c1824"); textSize(14);
  text(activeNPC.question, boxX + 24, boxY + 114, boxW - 48);

  for (let i = 0; i < activeNPC.options.length; i++) {
    let optY = boxY + 178 + i * 52;
    let isHover = mouseX > boxX + 24 && mouseX < boxX + boxW - 24 && mouseY > optY && mouseY < optY + 40;
    fill(isHover ? "#d9c2ad" : "#e8d8c8"); rect(boxX + 24, optY, boxW - 48, 40);
    fill("#1c1824"); textAlign(LEFT, CENTER); textSize(14);
    text(activeNPC.options[i], boxX + 36, optY + 20, boxW - 72);
  }
}

function drawWardrobeModal() {
  fill(0, 0, 0, 175); rect(0, 0, width, height);

  let boxW = min(width * 0.92, 680), boxH = 450;
  let boxX = width / 2 - boxW / 2, boxY = height / 2 - boxH / 2;

  fill("#1c1824"); rect(boxX, boxY, boxW, boxH);
  stroke("#f4b8c8"); strokeWeight(4); noFill(); rect(boxX, boxY, boxW, boxH); noStroke();

  fill(shopTab === "GACHA" ? "#c44d69" : "#3b334d"); rect(boxX + 20, boxY + 18, 130, 36);
  fill(shopTab === "CLOSET" ? "#c44d69" : "#3b334d"); rect(boxX + 158, boxY + 18, 150, 36);
  fill(shopTab === "RELICS" ? "#c44d69" : "#3b334d"); rect(boxX + 316, boxY + 18, 170, 36);

  fill("#ffffff"); textAlign(CENTER, CENTER); textSize(12);
  text("⛩ 神社轉蛋", boxX + 85, boxY + 36);
  text(`🎒 衣櫃 (${inventory.length})`, boxX + 233, boxY + 36);
  let rCount = relics.filter(r => r.collected).length;
  text(`✨ 聖物圖鑑 (${rCount}/8)`, boxX + 401, boxY + 36);

  fill("#5c4d73"); rect(boxX + boxW - 56, boxY + 18, 36, 36);
  fill("#ffffff"); text("✕", boxX + boxW - 38, boxY + 36);

  let stageX = boxX + 20, stageY = boxY + 72, stageW = 180, stageH = 350;
  fill("#2e273d"); rect(stageX, stageY, stageW, stageH);

  fill("#ffd166"); textAlign(CENTER, TOP); textSize(13);
  text("✨ 當前拼豆娃娃預覽 ✨", stageX + stageW / 2, stageY + 14);

  fill("#80ed99"); rect(stageX + 24, stageY + 215, stageW - 48, 24);
  drawPlayerAvatar(stageX + stageW / 2 + 16, stageY + 225, 5, 1, false);
  if (player.pet !== "none") drawPetById(player.pet, stageX + 46, stageY + 225, 4, 1);

  fill("#fae6ec"); textAlign(LEFT, TOP); textSize(12);
  let curOutfit = inventory.find(i => i.id === player.outfit)?.name || "金粉長捲髮蝴蝶結裝";
  let curHat = inventory.find(i => i.id === player.hat)?.name || "專屬蝴蝶結髮飾";
  let curPet = inventory.find(i => i.id === player.pet)?.name || "無跟隨寵物";

  text(`造型：${curOutfit}`, stageX + 12, stageY + 252, stageW - 24);
  text(`頭飾：${curHat}`, stageX + 12, stageY + 280, stageW - 24);
  text(`寵物：${curPet}`, stageX + 12, stageY + 308, stageW - 24);

  let rightX = stageX + stageW + 18;
  let rightW = boxW - stageW - 58;

  if (shopTab === "GACHA") {
    fill("#fae6ec"); textAlign(CENTER, TOP); textSize(18);
    text("和風偶像造型・夥伴轉蛋", rightX + rightW / 2, stageY + 16);
    fill("#ffd166"); textSize(13);
    text(systemMsg, rightX + 10, stageY + 58, rightW - 20);

    fill("#c44d69"); rect(rightX + rightW / 2 - 100, stageY + 125, 200, 48);
    fill("#ffffff"); textAlign(CENTER, CENTER); textSize(15);
    text("抽一次 (50 金幣)", rightX + rightW / 2, stageY + 149);

    fill("#d8b4c0"); textAlign(LEFT, TOP); textSize(12);
    text("獎池內容：\n• 造型：銀白雙馬尾女僕裝、焦糖團子聖光裝、紫羅蘭星辰長捲髮\n• 頭飾：純金小皇冠、祭典白狐面具、星星魔法帽\n• 寵物：跟班小柴犬、幸運招財貓、櫻花光精靈\n• 道具：生命回復藥水、加速三色糰子", rightX + 8, stageY + 200, rightW - 16);
  } else if (shopTab === "CLOSET") {
    textAlign(LEFT, TOP); textSize(12); fill("#d8b4c0");
    text("點擊物品可即時在左側預覽穿戴或使用道具：", rightX, stageY + 4, rightW);
    for (let i = 0; i < inventory.length; i++) {
      let item = inventory[i];
      let itemY = stageY + 28 + i * 38;
      if (itemY > stageY + stageH - 36) break;
      let isEquipped = (item.type === "hat" && player.hat === item.id) || (item.type === "outfit" && player.outfit === item.id) || (item.type === "pet" && player.pet === item.id);
      fill(isEquipped ? "#4b6e58" : "#2e273d"); rect(rightX, itemY, rightW, 32);
      fill("#ffffff"); textAlign(LEFT, CENTER); textSize(12); text(item.name, rightX + 10, itemY + 16, rightW - 95);
      let statusTag = item.type === "item" ? "[使用]" : (isEquipped ? "[穿戴中]" : "[試穿]");
      textAlign(RIGHT, CENTER); fill(isEquipped ? "#a3be8c" : "#ffd166"); text(statusTag, rightX + rightW - 10, itemY + 16);
    }
  } else if (shopTab === "RELICS") {
    textAlign(LEFT, TOP); textSize(12); fill("#ffd166");
    text("進入 8 棟職業建築完成 NPC 委託，即可收集全部聖物：", rightX, stageY + 4, rightW);
    for (let i = 0; i < relics.length; i++) {
      let r = relics[i];
      let ry = stageY + 28 + i * 39;
      fill(r.collected ? "#354f52" : "#2e273d");
      rect(rightX, ry, rightW, 33);
      fill(r.collected ? r.color : "#555");
      rect(rightX + 8, ry + 8, 16, 16);
      fill(r.collected ? "#ffffff" : "#888");
      textAlign(LEFT, CENTER); textSize(12);
      text(r.collected ? `${r.name}（${r.owner}）` : `？？？ （尚未發現 - ${r.owner}）`, rightX + 32, ry + 16, rightW - 40);
    }
  }
}

// === 17. 滑鼠、滾輪與鍵盤事件整合 ===
function mouseWheel(event) {
  if (gameState === "PLAYING") {
    cam.targetZoom -= event.delta * 0.001;
    cam.targetZoom = constrain(cam.targetZoom, 0.35, 2.2);
    return false;
  }
}

function mousePressed() {
  AudioEngine.init();
  window.focus();

  if (gameState !== "TITLE" && mouseY < 56) {
    if (mouseX > width - 445 && mouseX < width - 419) {
      AudioEngine.volume = max(0, AudioEngine.volume - 0.1); return;
    }
    if (mouseX > width - 365 && mouseX < width - 339) {
      AudioEngine.volume = min(1, AudioEngine.volume + 0.1); return;
    }
    if (mouseX > width - 332 && mouseX < width - 258) {
      AudioEngine.bgmEnabled = !AudioEngine.bgmEnabled; return;
    }
    if (mouseX > width - 250 && mouseX < width - 174 && gameState === "PLAYING") {
      toggleCameraPreset(); return;
    }
    if (mouseX > width - 166 && mouseX < width - 14 && (gameState === "PLAYING" || gameState === "INDOOR")) {
      AudioEngine.click(); shopTab = "RELICS"; gameState = "WARDROBE"; return;
    }
  }

  if (gameState === "TITLE") {
    let btnW = 240, btnH = 52;
    let btnX = width / 2 - btnW / 2, btnY = height * 0.76;
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
      let typed = nameInput.value().trim();
      playerName = typed.length > 0 ? typed : "小櫻";
      nameInput.elt.blur();
      nameInput.hide();
      window.focus();
      AudioEngine.collect();
      AudioEngine.setTrack("lolita");
      gameState = "PLAYING";
    }
  } else if (gameState === "PLAYING") {
    cam.isDragging = true;
    cam.freePanMode = true;
    cam.dragStartX = mouseX;
    cam.dragStartY = mouseY;
    cam.camStartX = cam.targetX;
    cam.camStartY = cam.targetY;
  } else if (gameState === "QUIZ" && activeNPC) {
    let boxW = min(width * 0.88, 560), boxH = 380;
    let boxX = width / 2 - boxW / 2, boxY = height / 2 - boxH / 2;

    if (activeNPC.solved) {
      activeNPC = null;
      gameState = activeBuilding ? "INDOOR" : "PLAYING";
      return;
    }

    for (let i = 0; i < activeNPC.options.length; i++) {
      let optY = boxY + 178 + i * 52;
      if (mouseX > boxX + 24 && mouseX < boxX + boxW - 24 && mouseY > optY && mouseY < optY + 40) {
        if (i === activeNPC.answer) {
          AudioEngine.collect();
          coins += activeNPC.reward;
          score += 150;
          activeNPC.solved = true;
          let targetRelic = relics.find(r => r.id === activeNPC.relicId);
          if (targetRelic && !targetRelic.collected) {
            targetRelic.collected = true;
            relicUnlockPopup = { active: true, timer: 210, relic: targetRelic };
          }
        } else {
          hp = max(1, hp - 1);
          AudioEngine.hurt();
        }
        activeNPC = null;
        gameState = activeBuilding ? "INDOOR" : "PLAYING";
      }
    }
  } else if (gameState === "WARDROBE") {
    let boxW = min(width * 0.92, 680), boxH = 450;
    let boxX = width / 2 - boxW / 2, boxY = height / 2 - boxH / 2;
    let stageX = boxX + 20, stageY = boxY + 72, stageW = 180;
    let rightX = stageX + stageW + 18;
    let rightW = boxW - stageW - 58;

    if (mouseY > boxY + 18 && mouseY < boxY + 54) {
      if (mouseX > boxX + 20 && mouseX < boxX + 150) { AudioEngine.click(); shopTab = "GACHA"; }
      if (mouseX > boxX + 158 && mouseX < boxX + 308) { AudioEngine.click(); shopTab = "CLOSET"; }
      if (mouseX > boxX + 316 && mouseX < boxX + 486) { AudioEngine.click(); shopTab = "RELICS"; }
      if (mouseX > boxX + boxW - 56 && mouseX < boxX + boxW - 20) {
        AudioEngine.click();
        gameState = activeBuilding ? "INDOOR" : "PLAYING";
      }
    }

    if (shopTab === "GACHA") {
      let btnX = rightX + rightW / 2 - 100, btnY = stageY + 125;
      if (mouseX > btnX && mouseX < btnX + 200 && mouseY > btnY && mouseY < btnY + 48) {
        if (coins >= 50) {
          AudioEngine.gacha();
          coins -= 50;
          let prize = random(gachaPool);
          let exists = inventory.some(item => item.id === prize.id && item.type !== "item");
          if (!exists) inventory.push({ ...prize });
          systemMsg = `抽中了【${prize.name}】！已於左側即時試穿預覽！`;
          if (prize.type === "hat") player.hat = prize.id;
          if (prize.type === "outfit") player.outfit = prize.id;
          if (prize.type === "pet") player.pet = prize.id;
        } else {
          AudioEngine.hurt();
          systemMsg = "金幣不足 50 枚！快進入建築協助村民賺取金幣吧！";
        }
      }
    } else if (shopTab === "CLOSET") {
      for (let i = 0; i < inventory.length; i++) {
        let itemY = stageY + 28 + i * 38;
        if (mouseX > rightX && mouseX < rightX + rightW && mouseY > itemY && mouseY < itemY + 32) {
          let chosen = inventory[i];
          if (chosen.type === "hat") { AudioEngine.click(); player.hat = chosen.id; }
          if (chosen.type === "outfit") { AudioEngine.click(); player.outfit = chosen.id; }
          if (chosen.type === "pet") { AudioEngine.click(); player.pet = chosen.id; }
          if (chosen.type === "item") {
            if (chosen.id === "potion") { AudioEngine.collect(); hp = min(maxHp, hp + 2); }
            if (chosen.id === "dango") { AudioEngine.collect(); speedBoostTimer = 900; }
            inventory.splice(i, 1);
          }
          break;
        }
      }
    }
  } else if (gameState === "GAMEOVER") {
    let btnW = 240, btnH = 54;
    let btnX = width / 2 - btnW / 2, btnY = height * 0.56;
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
      triggerBossEntryHeal();
    }
  } else if (gameState === "ENDING") {
    let btnW = 230, btnH = 50;
    let btn1X = width / 2 - btnW - 16, btnY = height * 0.78;
    let btn2X = width / 2 + 16;
    if (mouseX > btn1X && mouseX < btn1X + btnW && mouseY > btnY && mouseY < btnY + btnH) {
      AudioEngine.collect();
      transition.active = true; transition.alpha = 0; transition.targetState = "PLAYING";
    } else if (mouseX > btn2X && mouseX < btn2X + btnW && mouseY > btnY && mouseY < btnY + btnH) {
      AudioEngine.click();
      transition.active = true; transition.alpha = 0; transition.targetState = "TITLE";
    }
  }
}

function mouseDragged() {
  if (gameState === "PLAYING" && cam.isDragging) {
    let dx = (mouseX - cam.dragStartX) / cam.zoom;
    let dy = (mouseY - cam.dragStartY) / cam.zoom;
    let cosA = cos(-cam.angle);
    let sinA = sin(-cam.angle);
    cam.targetX = constrain(cam.camStartX - (dx * cosA - dy * sinA), 0, WORLD_W);
    cam.targetY = constrain(cam.camStartY - (dx * sinA + dy * cosA), 0, WORLD_H);
  }
}

function mouseReleased() {
  cam.isDragging = false;
}

function toggleCameraPreset() {
  AudioEngine.click();
  if (cam.viewPreset === "CLOSE") {
    cam.viewPreset = "WORLD"; cam.targetZoom = 0.45;
  } else {
    cam.viewPreset = "CLOSE"; cam.targetZoom = 1.4;
  }
}

function keyPressed() {
  AudioEngine.init();
  if (gameState === "PLAYING") {
    if (key === 'e' || key === 'E') {
      if (portalUnlocked && dist(player.x, player.y, 1600, 1120) < 100) {
        triggerBossEntryHeal();
        return;
      }
      for (let b of buildings) {
        if (dist(player.x, player.y, b.door.x, b.door.y) < 75) {
          enterBuilding(b);
          return;
        }
      }
      for (let npc of npcs) {
        let sched = npc.outdoorSchedule[timePhase];
        if (dist(player.x, player.y, sched.x, sched.y) < 75) {
          AudioEngine.talk();
          systemMsg = `${npc.name}：「${sched.chat}」`;
          gameState = "WARDROBE";
          shopTab = "RELICS";
          return;
        }
      }
    } else if (key === 't' || key === 'T') {
      AudioEngine.click();
      gameMinutes = (gameMinutes + 240) % (24 * 60);
    } else if (key === 'b' || key === 'B') {
      AudioEngine.click();
      gameState = "WARDROBE";
    } else if (key === 'v' || key === 'V') {
      toggleCameraPreset();
    } else if (key === 'r' || key === 'R') {
      AudioEngine.click();
      cam.freePanMode = false; cam.targetZoom = 1.0; cam.targetAngle = 0;
    }
  } else if (gameState === "INDOOR") {
    if (key === 'e' || key === 'E') {
      if (indoorPlayer.y > 445 && abs(indoorPlayer.x - 400) < 70) {
        exitBuilding();
        return;
      }
      if (!activeBuilding.chest.opened && dist(indoorPlayer.x, indoorPlayer.y, activeBuilding.chest.x, activeBuilding.chest.y) < 65) {
        activeBuilding.chest.opened = true;
        coins += activeBuilding.chest.rewardCoins;
        AudioEngine.collect();
        return;
      }
      let npc = npcs.find(n => n.id === activeBuilding.npcId);
      if (npc && dist(indoorPlayer.x, indoorPlayer.y, npc.indoorX, npc.indoorY + 50) < 95) {
        AudioEngine.talk();
        activeNPC = npc;
        gameState = "QUIZ";
        return;
      }
    } else if (key === 't' || key === 'T') {
      AudioEngine.click();
      gameMinutes = (gameMinutes + 240) % (24 * 60);
    } else if (key === 'b' || key === 'B') {
      AudioEngine.click();
      gameState = "WARDROBE";
    }
  } else if (gameState === "BOSS_FIGHT") {
    if (key === ' ' && player.z === 0) {
      player.vz = 13; AudioEngine.jump();
    } else if ((key === 'f' || key === 'F') && boss.vulnerable) {
      AudioEngine.victory();
      endingTimer = 0; confetti = [];
      gameState = "ENDING";
    }
  } else if (keyCode === ESCAPE && (gameState === "WARDROBE" || gameState === "QUIZ")) {
    AudioEngine.click();
    gameState = activeBuilding ? "INDOOR" : "PLAYING";
  }
}