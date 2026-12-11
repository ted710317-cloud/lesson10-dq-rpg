/**
 * 田園詩勇者傳｜SFC《勇者鬥惡龍》風格 2D RPG 主引擎
 * 檔案：d:\padlet\lesson10_dq_rpg\game.js
 *
 * 依賴全域資料：
 *   - window.DQ_POEM_RPG_DATA (rpg_data.js)
 *   - window.PIXEL_ART         (pixel_art.js)
 *
 * Firebase RTDB 路徑：
 *   /lingyi_607/lesson10_dq_rpg/rooms/{roomCode}/players/{playerId}
 *   /lingyi_607/lesson10_dq_rpg/rooms/{roomCode}/control
 */
(function () {
  'use strict';

  /* ---------- Firebase 與常數 ---------- */
  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyA-5cxuRMNKRftvKcJ7MB2EpQa2A6K0NxU',
    authDomain: 'lingyi-607.firebaseapp.com',
    databaseURL: 'https://lingyi-607-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'lingyi-607',
    storageBucket: 'lingyi-607.firebasestorage.app',
    messagingSenderId: '834382942899',
    appId: '1:834382942899:web:5b4b2192c1875ee995d6c6',
    measurementId: 'G-00K9V4RPP0'
  };

  const RTDB_BASE = 'lingyi_607/lesson10_dq_rpg/rooms';
  const LOCAL_SAVE_KEY = 'lesson10_dq_rpg_save_v1';
  const LOCAL_CLIENT_ID_KEY = 'lesson10_dq_rpg_client_id_v1';
  const LOCAL_ROOM_PREFIX = 'lesson10_dq_rpg_room_v1_';

  const MAP_W = 42;
  const MAP_H = 26;
  const SRC_TILE = 16;
  const DRAW_TILE = 80; // 5x HD-2D 畫布縮放（1280x800，16 x 10 格特寫視野，地圖銳利、角色人物與 NPC 放大清晰呈現）
  const CANVAS_W = 1280;
  const CANVAS_H = 800;
  const STEP_DURATION_MS = 165;
  const GRASS_ENCOUNTER_STEPS = 12;

  // 地磚代號對照表
  const T = {
    GRASS: '.',
    TALL_GRASS: ',',
    TREE: 'T',
    MOUNTAIN: 'M',
    PATH: 'p',
    WATER: '~',
    BRIDGE: '=',
    FIELD: 'F',
    THRESHING: 'H',
    WALL: 'W',
    ROOF: 'R',
    DOOR: 'D',
    WINDOW: 'X',
    FLOWER: '*',
    STELE: 'S',
    CITY_WALL: 'C',
    CITY_GATE: 'G',
    PLAZA: 'Z',
    THATCH_ROOF: 'U',
    SWALLOW_EAVE: 'E',
    CHESS_TABLE: 'K',
    LOTUS_WATER: 'L'
  };

  const TILE_KEY_MAP = {
    '.': 'grass',
    ',': 'tall_grass',
    'T': 'tree',
    'M': 'mountain',
    'p': 'path',
    '~': 'water',
    '=': 'bridge',
    'F': 'field',
    'H': 'threshing',
    'W': 'wall',
    'R': 'roof',
    'D': 'door',
    'X': 'window_xuan',
    '*': 'flower_chrys',
    'S': 'stele',
    'C': 'city_wall',
    'G': 'city_gate',
    'Z': 'plaza',
    'U': 'thatch_roof',
    'E': 'swallow_eave',
    'K': 'chess_table',
    'L': 'lotus_water'
  };

  const SOLID_TILES = new Set(['T', 'M', '~', 'W', 'R', 'X', 'S', 'C', 'U', 'E', 'K', 'L']);

  /* ---------- 16-bit Web Audio 復古合成音效 ＋ 《故人莊・青花詩韻》中國風五聲 BGM ---------- */
  const LOCAL_BGM_PREF_KEY = 'lesson10_dq_rpg_bgm_v1';

  // G 大調／E 小調中國傳統五聲音階（宮商角徵羽：G A B D E）
  const PENT_HZ = {
    B2: 123.47, C3: 130.81, D3: 146.83, E3: 164.81,
    G3: 196.00, A3: 220.00, B3: 246.94, C4: 261.63,
    D4: 293.66, E4: 329.63, G4: 392.00, A4: 440.00,
    B4: 493.88, D5: 587.33, E5: 659.25, G5: 783.99
  };

  // 經典江南古風和弦進行（I - V - vi - iii - IV - I - IV - V，每小節 8 個八分音符）
  const BGM_CHORDS = [
    ['G3', 'D4', 'G4', 'B4'], // Bar 1: G (I)
    ['D3', 'A3', 'D4', 'A4'], // Bar 2: D (V)
    ['E3', 'B3', 'E4', 'G4'], // Bar 3: Em (vi)
    ['B2', 'B3', 'D4', 'A4'], // Bar 4: Bm7 (iii)
    ['C3', 'G3', 'C4', 'E4'], // Bar 5: C (IV)
    ['G3', 'D4', 'G4', 'B4'], // Bar 6: G (I)
    ['C3', 'G3', 'E4', 'G4'], // Bar 7: C (IV)
    ['D3', 'A3', 'D4', 'A4']  // Bar 8: D (V)
  ];

  // 原創 16 小節《故人莊・青花詩韻》主旋律（128 步，每小節 8 步，細膩抒情五聲音階）
  const BGM_MELODY = [
    // 1-4 小節：初入田園，細雨翠竹
    'B4', 'D5', 'E5', 'D5', 'B4', 'A4', 'G4', null,
    'A4', 'B4', 'D5', null, 'A4', 'G4', 'E4', null,
    'E4', 'G4', 'A4', 'B4', 'D5', 'B4', 'A4', 'G4',
    'A4', null, null, null, 'B4', 'A4', 'G4', 'E4',
    // 5-8 小節：遠山斜影，清溪微風
    'G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'E5', 'D5',
    'B4', 'D5', 'B4', 'A4', 'G4', null, null, null,
    'E4', 'G4', 'A4', 'G4', 'E4', 'G4', 'A4', 'B4',
    'A4', null, null, null, 'D5', 'B4', 'A4', null,
    // 9-12 小節：副歌揚起，開軒把酒
    'D5', 'E5', 'G5', null, 'E5', 'D5', 'B4', 'D5',
    'A4', 'B4', 'D5', 'E5', 'D5', null, null, null,
    'E5', 'G5', 'E5', 'D5', 'B4', 'D5', 'E5', 'B4',
    'A4', 'B4', 'A4', 'G4', 'E4', null, null, null,
    // 13-16 小節：桑麻重陽，餘韻綿長
    'G4', 'A4', 'B4', 'D5', 'E5', 'D5', 'B4', 'A4',
    'G4', 'A4', 'B4', 'D5', 'B4', null, null, null,
    'E4', 'G4', 'A4', 'B4', 'D5', 'B4', 'A4', 'G4',
    'A4', 'B4', 'A4', null, 'G4', null, null, null
  ];

  const AudioEngine = {
    ctx: null,
    muted: false,
    bgmEnabled: true,
    bgmMode: 'explore', // 'explore' | 'battle'
    bgmPlaying: false,
    bgmDucked: false,
    bgmGain: null,
    bgmTimer: null,
    bgmStep: 0,
    nextNoteTime: 0,

    ensureCtx: function () {
      if (this.muted) return null;
      if (!this.ctx) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        try {
          this.ctx = new Ctor();
        } catch (_err) {
          return null;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      if (this.ctx && !this.bgmGain) {
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.setValueAtTime(this.bgmDucked ? 0.04 : 0.18, this.ctx.currentTime);
        this.bgmGain.connect(this.ctx.destination);
      }
      return this.ctx;
    },

    setBgmDucked: function (duck) {
      this.bgmDucked = !!duck;
      if (!this.ctx || !this.bgmGain) return;
      try {
        const now = this.ctx.currentTime;
        const target = this.bgmDucked ? 0.04 : 0.18; // 朗讀時壓低至約 22%
        this.bgmGain.gain.cancelScheduledValues(now);
        this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, now);
        this.bgmGain.gain.linearRampToValueAtTime(target, now + 0.18);
      } catch (_err) {}
    },

    // 古箏／琵琶撥弦主旋律合成（快起音＋自然泛音＋低通柔化衰減）
    playPluck: function (ctx, freq, time, duration, volume, isPipa) {
      if (!ctx || !this.bgmGain || !freq) return;
      try {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc1.type = isPipa ? 'sawtooth' : 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(freq, time);
        osc2.frequency.setValueAtTime(freq * 2, time);

        const g2 = ctx.createGain();
        g2.gain.setValueAtTime(isPipa ? 0.18 : 0.24, time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(isPipa ? 2800 : 2200, time);
        filter.frequency.exponentialRampToValueAtTime(isPipa ? 900 : 680, time + duration * 0.65);

        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(volume, time + 0.006); // 5-6ms 快起音
        gain.gain.exponentialRampToValueAtTime(0.0008, time + duration);

        osc1.connect(filter);
        osc2.connect(g2);
        g2.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);

        osc1.start(time);
        osc2.start(time);
        osc1.stop(time + duration + 0.03);
        osc2.stop(time + duration + 0.03);
      } catch (_err) {}
    },

    // 古琴分解和弦／極輕柔竹笛長音襯底
    playPadVoice: function (ctx, freq, time, duration, volume, isFlute) {
      if (!ctx || !this.bgmGain || !freq) return;
      try {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = isFlute ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(isFlute ? 1350 : 880, time);

        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(volume, time + (isFlute ? 0.14 : 0.012));
        gain.gain.exponentialRampToValueAtTime(0.0006, time + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);

        osc.start(time);
        osc.stop(time + duration + 0.04);
      } catch (_err) {}
    },

    scheduleBgmStep: function (stepIdx, time) {
      const ctx = this.ctx;
      if (!ctx || !this.bgmEnabled || this.muted) return;
      const isBattle = this.bgmMode === 'battle';
      const barIdx = Math.floor(stepIdx / 8) % 8;
      const beatStep = stepIdx % 8;
      const chord = BGM_CHORDS[barIdx];

      // 1. 主旋律（古箏／戰鬥時切換為明快琵琶）
      const melKey = BGM_MELODY[stepIdx % BGM_MELODY.length];
      if (melKey && PENT_HZ[melKey]) {
        const melDur = isBattle ? 0.42 : 1.05;
        const melVol = isBattle ? 0.24 : 0.26;
        this.playPluck(ctx, PENT_HZ[melKey], time, melDur, melVol, isBattle);
      }

      // 2. 古琴分解和弦伴奏（每 2 步一顆分解音；戰鬥時加雙倍節奏脈動）
      if (beatStep % 2 === 0) {
        const arpNote = chord[(beatStep / 2) % chord.length];
        this.playPadVoice(ctx, PENT_HZ[arpNote], time, isBattle ? 0.35 : 0.72, isBattle ? 0.14 : 0.12, false);
      } else if (isBattle && (beatStep === 3 || beatStep === 7)) {
        // 戰鬥琵琶切分律動
        this.playPluck(ctx, PENT_HZ[chord[1]], time, 0.2, 0.08, true);
      }

      // 3. 探索模式極輕柔竹笛長音襯底（每小節第 1 拍）
      if (!isBattle && beatStep === 0) {
        const fluteNote = chord[3] || chord[2];
        this.playPadVoice(ctx, PENT_HZ[fluteNote] * 2, time, 2.2, 0.045, true);
      }
    },

    startBgm: function (mode) {
      if (mode) this.bgmMode = mode;
      if (!this.bgmEnabled || this.muted) return;
      const ctx = this.ensureCtx();
      if (!ctx) return;

      if (this.bgmPlaying) return;
      this.bgmPlaying = true;
      this.nextNoteTime = ctx.currentTime + 0.06;

      const self = this;
      this.bgmTimer = setInterval(function () {
        if (!self.bgmPlaying || !self.bgmEnabled || self.muted || document.hidden) return;
        const c = self.ctx;
        if (!c || c.state !== 'running') return;
        if (self.nextNoteTime < c.currentTime - 0.15) {
          self.nextNoteTime = c.currentTime + 0.04;
        }
        const stepSec = self.bgmMode === 'battle' ? 0.285 : 0.357; // 戰鬥 ~105 BPM，探索 ~84 BPM
        while (self.nextNoteTime < c.currentTime + 0.22) {
          self.scheduleBgmStep(self.bgmStep, self.nextNoteTime);
          self.nextNoteTime += stepSec;
          self.bgmStep = (self.bgmStep + 1) % BGM_MELODY.length;
        }
      }, 90);
    },

    stopBgm: function () {
      this.bgmPlaying = false;
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    },

    setBgmMode: function (mode) {
      if (this.bgmMode === mode) return;
      this.bgmMode = mode;
      if (this.bgmEnabled && !this.muted && !this.bgmPlaying) {
        this.startBgm(mode);
      }
    },

    tone: function (freq, duration, type, volume, delay) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      try {
        const start = ctx.currentTime + (delay || 0);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || 'square';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(volume || 0.06, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
      } catch (_err) {}
    },

    playCursor: function () {
      this.tone(660, 0.045, 'square', 0.04, 0);
    },

    playDialog: function () {
      this.tone(520, 0.03, 'triangle', 0.035, 0);
    },

    playStep: function () {
      this.tone(170, 0.035, 'triangle', 0.02, 0);
    },

    playClue: function () {
      this.tone(523.25, 0.09, 'square', 0.055, 0);
      this.tone(659.25, 0.09, 'square', 0.055, 0.09);
      this.tone(783.99, 0.09, 'square', 0.055, 0.18);
      this.tone(1046.5, 0.22, 'square', 0.06, 0.27);
    },

    playEncounter: function () {
      const notes = [330, 294, 330, 392, 440, 523];
      const self = this;
      notes.forEach(function (n, idx) {
        self.tone(n, 0.06, 'sawtooth', 0.05, idx * 0.05);
      });
    },

    playHit: function () {
      this.tone(440, 0.06, 'square', 0.06, 0);
      this.tone(660, 0.08, 'square', 0.06, 0.05);
      this.tone(880, 0.14, 'square', 0.06, 0.11);
    },

    playHeroAttack: function (tier) {
      // t = 0s：衝刺破風起手音
      this.tone(240, 0.08, 'triangle', 0.055, 0);
      this.tone(360, 0.09, 'triangle', 0.055, 0.07);
      // t = 0.48s：對齊 CSS 衝刺命中時刻播放打擊命中／暴擊升調音
      const impactDelay = 0.48;
      if (tier === 'crit') {
        this.tone(523.25, 0.06, 'square', 0.07, impactDelay);
        this.tone(659.25, 0.06, 'square', 0.07, impactDelay + 0.05);
        this.tone(783.99, 0.08, 'square', 0.07, impactDelay + 0.10);
        this.tone(1046.5, 0.18, 'triangle', 0.08, impactDelay + 0.16);
      } else if (tier === 'fast') {
        this.tone(440, 0.06, 'square', 0.065, impactDelay);
        this.tone(659.25, 0.08, 'square', 0.065, impactDelay + 0.05);
        this.tone(880, 0.14, 'triangle', 0.07, impactDelay + 0.11);
      } else {
        this.tone(440, 0.06, 'square', 0.06, impactDelay);
        this.tone(660, 0.08, 'square', 0.06, impactDelay + 0.05);
        this.tone(880, 0.14, 'square', 0.06, impactDelay + 0.11);
      }
    },

    playWrong: function () {
      this.tone(210, 0.12, 'sawtooth', 0.06, 0);
      this.tone(155, 0.22, 'sawtooth', 0.06, 0.12);
    },

    playHeal: function () {
      this.tone(523, 0.08, 'triangle', 0.06, 0);
      this.tone(659, 0.08, 'triangle', 0.06, 0.08);
      this.tone(784, 0.18, 'triangle', 0.06, 0.16);
    },

    playVictory: function () {
      const seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const durs = [0.1, 0.1, 0.1, 0.2, 0.1, 0.32];
      let t = 0;
      const self = this;
      seq.forEach(function (f, i) {
        self.tone(f, durs[i], 'square', 0.06, t);
        t += durs[i] + 0.02;
      });
    },

    playClearFanfare: function () {
      const seq = [523.25, 523.25, 523.25, 659.25, 783.99, 659.25, 783.99, 1046.5];
      const durs = [0.1, 0.1, 0.1, 0.14, 0.14, 0.12, 0.14, 0.45];
      let t = 0;
      const self = this;
      seq.forEach(function (f, i) {
        self.tone(f, durs[i], 'square', 0.065, t);
        t += durs[i] + 0.03;
      });
    }
  };

  /* ---------- 遊戲狀態 ---------- */
  const state = {
    data: null,
    art: null,
    sprites: { tiles: {}, meng: {}, dufu: {}, zhen: {}, npcs: {}, monsters: {} },
    hd: { heroPortraits: {}, heroSprites: {}, npcPortraits: {}, npcSprites: {}, monsterPortraits: {}, monsterSprites: {}, fallbackPortraitUrls: {} },

    // 玩家身分與教室連線
    clientId: '',
    roomCode: '607',
    seatOrGroup: '第 1 組',
    playerName: '',
    heroId: 'poet', // 'poet' (孟浩然/杜甫) | 'zhen' (朕老師勇者版)
    started: false,
    status: 'exploring', // 'exploring' | 'cleared'
    startedAt: 0,
    elapsedSec: 0,
    clearedAt: null,
    lastSyncSec: -10,
    chapter: 1,
    stage1ElapsedSec: 0,
    stage2ElapsedSec: 0,

    // 地圖與主角位置
    mapW: MAP_W,
    mapH: MAP_H,
    map: [],
    zones: [],
    interactables: [],
    mapMonsters: [],
    px: 6,
    py: 19,
    dir: 'down',
    stepFrame: 0,
    moving: null, // { fromX, fromY, toX, toY, startMs, durationMs }
    heldDir: null,
    analogActive: false,
    analogPointerId: null,
    analogMagnitude: 0,
    analogSecondaryDir: null,
    grassSteps: 0,

    // 勇者數值與收集進度
    hp: 100,
    maxHp: 100,
    mp: 30,
    maxMp: 30,
    items: { jishu_riceball: 2, bamboo_pouch: 2, wenxin_brush: 0 },
    cluesFound: {},       // { clue_1: true, ... }
    stelesRead: {},       // { stele_gu_poem: true, ... }
    monstersDefeated: {}, // { slime: true, ... }
    answeredQIds: {},     // { slime_q1: true, ... }
    askedQIds: {},        // { slime_q1: true, ... } 已出過題目，避免重複抽題
    wrongQIds: {},        // { slime_q1: true, ... } 曾答錯題目（供詩靈圖鑑標記）
    summonPartnerId: 'self', // 'self' (主角親自上陣) | 'zhen' | monsterId
    codexOpenId: null,
    lastZoneId: null,
    lastZoneVerseKey: null,
    wrongCount: 0,

    // UI 覆蓋層狀態
    dialog: null,  // { speaker, lines, index, typingDone, typingFinishedAt }
    dialogSpeed: 'slow', // 'slow' (65ms) | 'normal' (42ms) | 'fast' (20ms)
    isSpeaking: false,
    battle: null,  // 戰鬥物件
    modalType: null, // null | 'notebook' | 'teacher' | 'qr' | 'victory'
    notebookTab: 'poem', // 'poem' | 'clues' | 'readings'

    // 同步與排行榜
    isTeacherMode: false,
    resetConfirmOpen: false,
    roomBaselineSynced: false,
    availableRooms: [],
    roomsLoading: false,
    remotePlayers: {},
    roomControl: { resetVersion: 0, updatedAt: 0 },
    localResetVersion: 0,
    rtdb: null,
    rtdbRoomRef: null,
    broadcastChannel: null
  };

  /* ---------- 工具函式 ---------- */
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActiveHeroName() {
    if (state.heroId === 'zhen') return '朕老師';
    return state.chapter === 2 ? '杜甫' : '孟浩然';
  }

  function syncHeroPickerUI() {
    const cards = document.querySelectorAll('[data-hero-choice]');
    cards.forEach(function (btn) {
      const choice = btn.getAttribute('data-hero-choice');
      const selected = choice === state.heroId;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', selected ? 'true' : 'false');
    });
  }

  function getActiveHeroKey() {
    if (state.heroId === 'zhen') return 'zhen';
    return state.chapter === 2 ? 'dufu' : 'meng';
  }

  function getActiveHeroPortraitSrc() {
    const k = getActiveHeroKey();
    if (k === 'zhen') return './assets/hero-zhen-portrait.png';
    return k === 'dufu' ? './assets/hero-dufu-portrait.png' : './assets/hero-meng-portrait.png';
  }

  function renderHeroPickerPreviews() {
    const poetImg = document.getElementById('heroPreviewPoetImg');
    if (poetImg) {
      const targetSrc = state.chapter === 2 ? './assets/hero-dufu-portrait.png' : './assets/hero-meng-portrait.png';
      if (poetImg.getAttribute('src') !== targetSrc) {
        poetImg.setAttribute('src', targetSrc);
      }
      poetImg.alt = state.chapter === 2 ? '唐代詩人杜甫勇者立繪' : '唐代詩人孟浩然勇者立繪';
    }
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec || 0)));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return String(m).padStart(2, '0') + ':' + String(rem).padStart(2, '0');
  }

  function sanitizeRoomCode(raw) {
    const cleaned = String(raw || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
    return cleaned || (state.data && state.data.meta && state.data.meta.recommendedRoomCode) || '607';
  }

  function formatAncientHtml(rawText) {
    let html = escapeHtml(rawText || '');
    // 高亮「字（注音）」或「字 ㄒㄧㄚˊ」
    html = html.replace(/([斜還過具黍圃軒就場柴郭合家麻花重])（([^）]+)）/g, function (_, ch, zy) {
      return '<span class="ancient-ruby">' + ch + ' <span class="zhuyin-tag">' + zy + '</span></span>';
    });
    html = html.replace(/斜\s*(ㄒㄧㄚˊ)/g, '<span class="ancient-ruby">斜 <span class="zhuyin-tag">$1</span></span>');
    html = html.replace(/還\s*(ㄏㄞˊ)/g, '<span class="ancient-ruby">還 <span class="zhuyin-tag">$1</span></span>');
    return html;
  }

  function showToast(msg) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 260);
    }, 3000);
  }

  function getOrCreateClientId() {
    try {
      let id = localStorage.getItem(LOCAL_CLIENT_ID_KEY);
      if (!id) {
        id = 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
        localStorage.setItem(LOCAL_CLIENT_ID_KEY, id);
      }
      return id;
    } catch (_err) {
      return 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
    }
  }

  function computeScore() {
    const isCh2 = state.chapter === 2;
    const clueWeight = isCh2 ? 10 : 5;
    const clueCount = Object.keys(state.cluesFound).filter(function (k) { return !!state.cluesFound[k]; }).length;
    let monsterPts = 0;
    (state.data ? state.data.monsters : []).forEach(function (m) {
      if (state.monstersDefeated[m.id]) {
        monsterPts += m.isBoss ? (isCh2 ? 30 : 20) : (isCh2 ? 15 : 10);
      }
    });
    return Math.min(100, clueCount * clueWeight + monsterPts);
  }

  /* ---------- 點陣精靈快取 ---------- */
  function matrixToCanvas(matrix, palette) {
    const h = matrix.length;
    const w = matrix[0] ? matrix[0].length : 16;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    for (let y = 0; y < h; y += 1) {
      const row = matrix[y];
      for (let x = 0; x < w; x += 1) {
        const ch = row[x];
        if (!ch || ch === '.' || ch === ' ') continue;
        const color = palette[ch];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    return c;
  }

  function epxScale2xOnce(srcCanvas) {
    if (!srcCanvas || !srcCanvas.width || !srcCanvas.height) return srcCanvas;
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const sCtx = srcCanvas.getContext('2d');
    const srcData = sCtx.getImageData(0, 0, w, h).data;
    const out = document.createElement('canvas');
    out.width = w * 2;
    out.height = h * 2;
    const oCtx = out.getContext('2d');
    const dstImg = oCtx.createImageData(w * 2, h * 2);
    const dst = dstImg.data;

    function getIdx(x, y) {
      const cx = Math.max(0, Math.min(w - 1, x));
      const cy = Math.max(0, Math.min(h - 1, y));
      return (cy * w + cx) * 4;
    }

    function sameColor(i1, i2) {
      return srcData[i1] === srcData[i2] &&
        srcData[i1 + 1] === srcData[i2 + 1] &&
        srcData[i1 + 2] === srcData[i2 + 2] &&
        srcData[i1 + 3] === srcData[i2 + 3];
    }

    function setDst(dx, dy, srcIdx) {
      const di = (dy * (w * 2) + dx) * 4;
      dst[di] = srcData[srcIdx];
      dst[di + 1] = srcData[srcIdx + 1];
      dst[di + 2] = srcData[srcIdx + 2];
      dst[di + 3] = srcData[srcIdx + 3];
    }

    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const P = getIdx(x, y);
        const A = getIdx(x, y - 1);
        const B = getIdx(x + 1, y);
        const C = getIdx(x - 1, y);
        const D = getIdx(x, y + 1);
        let p1 = P;
        let p2 = P;
        let p3 = P;
        let p4 = P;
        if (!sameColor(C, B) && !sameColor(A, D)) {
          if (sameColor(C, A)) p1 = A;
          if (sameColor(A, B)) p2 = B;
          if (sameColor(D, C)) p3 = C;
          if (sameColor(B, D)) p4 = D;
        }
        setDst(x * 2, y * 2, p1);
        setDst(x * 2 + 1, y * 2, p2);
        setDst(x * 2, y * 2 + 1, p3);
        setDst(x * 2 + 1, y * 2 + 1, p4);
      }
    }
    oCtx.putImageData(dstImg, 0, 0);
    return out;
  }

  function epxUpscaleCanvas(srcCanvas, passes) {
    let cur = srcCanvas;
    const count = Math.max(1, passes || 2);
    for (let i = 0; i < count; i += 1) {
      cur = epxScale2xOnce(cur);
    }
    return cur;
  }

  function preloadSingleHdImage(src, onLoaded) {
    const img = new Image();
    img.onload = function () {
      if (typeof onLoaded === 'function') onLoaded(img);
    };
    img.src = src;
  }

  function preloadHdAssets() {
    // 僅載入 assets/ 目錄中已部署的高解析角色與精靈資產，避免無效請求產生 404
    const heroKeys = ['meng', 'dufu', 'zhen'];
    const dirs = ['down', 'up', 'left', 'right'];
    heroKeys.forEach(function (hk) {
      state.hd.heroSprites[hk] = state.hd.heroSprites[hk] || {};
      preloadSingleHdImage('./assets/hero-' + hk + '-portrait.png', function (img) {
        state.hd.heroPortraits[hk] = img;
        if (state.dialog) updateDialogPortrait();
      });
      dirs.forEach(function (dir) {
        preloadSingleHdImage('./assets/sprites/hero-' + hk + '-' + dir + '.png', function (img) {
          state.hd.heroSprites[hk][dir] = img;
        });
      });
    });

    const hdNpcFiles = {
      npc_herdboy: 'npc-herdboy.png',
      npc_farmer: 'npc-farmer.png',
      npc_wife: 'npc-wife.png',
      npc_guard: 'npc-guard.png',
      npc_friend: 'npc-friend.png',
      npc_child: 'npc-child.png',
      npc_supplier: 'npc-supplier.png'
    };
    Object.keys(hdNpcFiles).forEach(function (k) {
      const fname = hdNpcFiles[k];
      preloadSingleHdImage('./assets/' + fname, function (img) {
        state.hd.npcPortraits[k] = img;
        if (state.dialog) updateDialogPortrait();
      });
      preloadSingleHdImage('./assets/sprites/' + fname, function (img) {
        state.hd.npcSprites[k] = img;
      });
    });

    const hdMonsterFiles = {
      slime: 'monster-slime.png',
      bat: 'monster-bat.png',
      farm_spirit: 'monster-farm-spirit.png',
      twin_golem: 'monster-twin-golem.png',
      boss_chrysanthemum: 'monster-boss-chrysanthemum.png',
      jiang_slime: 'monster-jiang-slime.png',
      yan_ou_golem: 'monster-yan-ou-golem.png',
      boss_jiangcun: 'monster-boss-jiangcun.png'
    };
    Object.keys(hdMonsterFiles).forEach(function (k) {
      const fname = hdMonsterFiles[k];
      preloadSingleHdImage('./assets/' + fname, function (img) {
        state.hd.monsterPortraits[k] = img;
        if (state.phase === 'battle') renderBattleOverlay();
        if (state.phase === 'modal' && state.modalType === 'notebook' && state.notebookTab === 'codex') renderModal();
      });
      preloadSingleHdImage('./assets/sprites/' + fname, function (img) {
        state.hd.monsterSprites[k] = img;
      });
    });
  }

  function buildPixelCache() {
    const pa = state.art;
    if (!pa) return;
    const pal = pa.palette || {};
    // 地圖與背景地磚保持純淨 16x16 原汁原味像素畫風
    Object.keys(pa.tiles || {}).forEach(function (k) {
      state.sprites.tiles[k] = matrixToCanvas(pa.tiles[k], pal);
    });
    const meng = (pa.sprites && pa.sprites.meng) || {};
    ['down', 'up', 'left', 'right'].forEach(function (dir) {
      state.sprites.meng[dir] = (meng[dir] || []).map(function (mat) {
        return epxUpscaleCanvas(matrixToCanvas(mat, pal), 2);
      });
    });
    state.sprites.dufu = {};
    const dufu = (pa.sprites && pa.sprites.dufu) || {};
    ['down', 'up', 'left', 'right'].forEach(function (dir) {
      state.sprites.dufu[dir] = (dufu[dir] || []).map(function (mat) {
        return epxUpscaleCanvas(matrixToCanvas(mat, pal), 2);
      });
    });
    state.sprites.zhen = {};
    const zhen = (pa.sprites && pa.sprites.zhen) || {};
    ['down', 'up', 'left', 'right'].forEach(function (dir) {
      state.sprites.zhen[dir] = (zhen[dir] || []).map(function (mat) {
        return epxUpscaleCanvas(matrixToCanvas(mat, pal), 2);
      });
    });
    renderHeroPickerPreviews();
    ['npc_guard', 'npc_herdboy', 'npc_farmer', 'npc_friend', 'npc_wife', 'npc_child', 'npc_supplier'].forEach(function (k) {
      if (pa.sprites && pa.sprites[k]) {
        const hq = epxUpscaleCanvas(matrixToCanvas(pa.sprites[k], pal), 3);
        state.sprites.npcs[k] = hq;
        try { state.hd.fallbackPortraitUrls[k] = hq.toDataURL('image/png'); } catch (_e) {}
      }
    });
    Object.keys(pa.monsters || {}).forEach(function (k) {
      const passes = (k === 'boss_chrysanthemum' || k === 'boss_jiangcun') ? 2 : 3;
      state.sprites.monsters[k] = epxUpscaleCanvas(matrixToCanvas(pa.monsters[k], pal), passes);
    });
  }

  /* ---------- 36×26 四大連貫區域地圖建構 ---------- */
  function buildChapter2Map() {
    const w = 28;
    const h = 18;
    state.mapW = w;
    state.mapH = h;
    const grid = [];
    for (let y = 0; y < h; y += 1) {
      grid.push(new Array(w).fill(T.GRASS));
    }

    function fillRect(x0, y0, x1, y1, tile) {
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          if (y >= 0 && y < h && x >= 0 && x < w) grid[y][x] = tile;
        }
      }
    }

    // 1. 外圍邊界：北側群山、四周翠樹
    for (let x = 0; x < w; x += 1) {
      grid[0][x] = T.MOUNTAIN;
      grid[h - 1][x] = T.TREE;
    }
    for (let y = 0; y < h; y += 1) {
      grid[y][0] = T.TREE;
      grid[y][w - 1] = T.TREE;
    }

    // 2. 清江一曲抱村流（x=11 縱向江水 ＋ y=8 橫向曲水 ＋ 荷花水波，僅留兩座單格木橋）
    fillRect(11, 1, 11, h - 2, T.WATER);
    grid[4][11] = T.LOTUS_WATER;
    grid[9][11] = T.LOTUS_WATER;
    grid[14][11] = T.LOTUS_WATER;
    grid[11][11] = T.BRIDGE; // 第一座渡口木橋 (11,11)

    fillRect(14, 8, 26, 8, T.WATER);
    grid[8][15] = T.LOTUS_WATER;
    grid[8][19] = T.LOTUS_WATER;
    grid[8][25] = T.LOTUS_WATER;
    grid[8][23] = T.BRIDGE; // 第二座燕鷗小橋 (23,8)

    fillRect(14, 9, 14, h - 2, T.LOTUS_WATER); // 封死 x=12..13 直接東進庭院

    // 3. 區 1（西南草堂前 x=1..10, y=1..16，起點 (4,10)）
    fillRect(2, 7, 6, 7, T.THATCH_ROOF);
    fillRect(2, 8, 6, 8, T.WALL);
    grid[8][4] = T.DOOR;
    grid[8][5] = T.SWALLOW_EAVE;
    fillRect(2, 9, 9, 12, T.PATH);
    fillRect(7, 11, 10, 11, T.PATH);
    fillRect(6, 12, 8, 13, T.PATH);
    grid[13][7] = T.STELE; // 浣花溪渡口石碑
    grid[10][10] = T.TREE; // 封死第一座橋口南北，確保 (10,11) 為單格出口
    grid[12][10] = T.TREE;

    // 4. 區 2（北岸・燕鷗水畔 x=12..26, y=1..7）
    fillRect(12, 5, 13, 11, T.PATH); // 過第一橋北上走廊
    fillRect(12, 5, 23, 5, T.PATH);  // 燕鷗溪畔大道
    fillRect(15, 2, 18, 2, T.THATCH_ROOF);
    fillRect(15, 3, 18, 3, T.WALL);
    grid[3][16] = T.SWALLOW_EAVE; // 屋簷燕巢
    grid[4][16] = T.PATH;
    fillRect(23, 5, 23, 7, T.PATH);
    grid[7][22] = T.TREE; // 封死第二座橋口左右，確保 (23,7) 為單格出口
    grid[7][24] = T.TREE;

    // 5. 區 3（東南・棋局釣鉤庭院 ➔ 送糧渡口 ➔ 團聚涼亭 x=15..26, y=9..16）
    fillRect(16, 9, 23, 10, T.PATH);
    fillRect(16, 11, 22, 14, T.PATH);
    grid[11][18] = T.CHESS_TABLE; // 老妻畫紙棋局石桌
    // 終點團聚涼亭（x=24..26, y=13..15，僅留單格入口 (23,14)）
    fillRect(23, 12, 26, 12, T.TREE);
    grid[13][23] = T.TREE;
    grid[15][23] = T.TREE;
    grid[16][23] = T.TREE;
    fillRect(24, 13, 25, 13, T.THATCH_ROOF);
    fillRect(24, 14, 25, 14, T.PLAZA);
    grid[14][23] = T.PATH;

    // 第二大關 2 座國學常識石碑（不擋路）
    grid[3][13] = T.STELE;
    grid[13][20] = T.STELE;

    state.map = grid;

    state.interactables = [
      {
        id: 'j_stele_rhyme',
        steleId: 'j_stele_rhyme',
        x: 13,
        y: 3,
        spriteKey: null,
        zone: '堂上燕・水中鷗水畔',
        name: '七言律詩首句入韻碑'
      },
      {
        id: 'j_stele_compare',
        steleId: 'j_stele_compare',
        x: 20,
        y: 13,
        spriteKey: null,
        zone: '江村送糧渡口',
        name: '盛唐雙律詩風對照碑'
      },
      {
        id: 'j_clue_1_stele',
        clueId: 'j_clue_1',
        x: 7,
        y: 13,
        spriteKey: null,
        zone: '浣花溪渡口',
        name: '浣花溪渡口石碑'
      },
      {
        id: 'j_clue_2_eave',
        clueId: 'j_clue_2',
        x: 16,
        y: 3,
        spriteKey: null,
        zone: '屋簷與清江水畔',
        name: '屋簷燕巢與溪畔白鷗'
      },
      {
        id: 'j_clue_3_wife',
        clueId: 'j_clue_3',
        x: 18,
        y: 12,
        spriteKey: 'npc_wife',
        zone: '草堂前庭院',
        name: '老妻畫紙棋局'
      },
      {
        id: 'j_flavor_child',
        clueId: null,
        x: 16,
        y: 13,
        spriteKey: 'npc_child',
        zone: '草堂溪畔',
        name: '稚子敲針作釣鉤',
        flavorLines: [
          '稚子專心地用小石子敲彎縫衣針：「爹！我把細針敲成釣鉤了，等會兒去清江邊釣魚加菜！」',
          '「『稚（ㄓˋ）子敲針作釣鉤』——寫出清貧中一家人自得其樂的天倫之樂喔！」'
        ]
      },
      {
        id: 'j_clue_4_supplier',
        clueId: 'j_clue_4',
        x: 21,
        y: 13,
        spriteKey: 'npc_supplier',
        zone: '江村送糧渡口',
        name: '送祿米老友'
      },
      {
        id: 'ending_reunion',
        clueId: null,
        isFriend: true,
        x: 25,
        y: 14,
        spriteKey: 'npc_friend',
        zone: '浣花溪草堂涼亭',
        name: '江村家人與老友'
      }
    ];

    state.mapMonsters = [
      { monsterId: 'jiang_slime', x: 10, y: 11 },
      { monsterId: 'yan_ou_golem', x: 23, y: 7 },
      { monsterId: 'boss_jiangcun', x: 23, y: 14 }
    ];
  }

  function buildWorldMap() {
    if (state.chapter === 2) {
      buildChapter2Map();
      return;
    }
    state.mapW = MAP_W;
    state.mapH = MAP_H;
    const grid = [];
    for (let y = 0; y < MAP_H; y += 1) {
      const row = new Array(MAP_W).fill(T.GRASS);
      grid.push(row);
    }

    function fillRect(x0, y0, x1, y1, tile) {
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          if (y >= 0 && y < MAP_H && x >= 0 && x < MAP_W) grid[y][x] = tile;
        }
      }
    }

    // 1. 外圍邊界：樹木與北側高山
    for (let x = 0; x < MAP_W; x += 1) {
      grid[0][x] = T.MOUNTAIN;
      grid[MAP_H - 1][x] = T.TREE;
    }
    for (let y = 0; y < MAP_H; y += 1) {
      grid[y][0] = T.TREE;
      grid[y][MAP_W - 1] = T.TREE;
    }
    fillRect(1, 1, 20, 2, T.MOUNTAIN);
    fillRect(22, 1, 23, 3, T.MOUNTAIN); // 封閉北橋北端，強迫過橋後只能向南走
    fillRect(25, 1, 40, 1, T.MOUNTAIN);

    // 2. 中央南北向清溪水路（x=21），僅在 y=5 設唯一「青山木橋」（封死南橋捷徑）
    fillRect(21, 1, 21, MAP_H - 2, T.WATER);
    grid[5][21] = T.BRIDGE;

    // 3. 第一站（西南）：11×11 正方形襄陽城（x=1..11, y=14..24），正中央 (6,19) 出發，東門 (11,19) 唯一出口
    fillRect(1, 14, 11, 24, T.CITY_WALL);
    fillRect(2, 15, 10, 23, T.PLAZA);
    fillRect(6, 16, 6, 22, T.PATH);
    fillRect(3, 19, 10, 19, T.PATH);
    fillRect(5, 18, 7, 20, T.PLAZA);
    fillRect(2, 15, 4, 15, T.ROOF);
    fillRect(2, 16, 4, 16, T.WALL);
    grid[16][3] = T.DOOR;
    grid[19][11] = T.CITY_GATE;

    // 第一站城東郊：王維《鹿柴》詩碑、史萊姆草叢與北上官道（y=13 樹林隔離僅留單格 (15,13) 給 slime 把守）
    fillRect(13, 14, 20, 18, T.TALL_GRASS);
    fillRect(12, 19, 18, 19, T.PATH);
    fillRect(15, 13, 15, 19, T.PATH); // 唯一北上進入第二站單格出口
    fillRect(17, 19, 19, 21, T.PATH);
    grid[21][19] = T.STELE; // 王維《鹿柴》詩碑
    fillRect(1, 13, 14, 13, T.TREE);
    fillRect(16, 13, 20, 13, T.TREE);

    // 4. 第二站（西北 x=1..20, y=1..12）：綠樹村邊合 ➔ 青山郭外斜 ➔ 單格橋頭 (20,5) 過青山木橋 (21,5)
    fillRect(2, 4, 5, 12, T.TREE);
    fillRect(10, 9, 12, 11, T.TREE);
    fillRect(7, 5, 18, 9, T.TALL_GRASS);
    fillRect(15, 7, 15, 12, T.PATH); // 承接第一站單格北上路線
    fillRect(13, 10, 15, 10, T.PATH); // 往西探訪村邊千年古樹
    grid[10][12] = T.TREE; // 村邊千年古樹
    fillRect(8, 7, 15, 7, T.PATH);
    fillRect(8, 5, 9, 7, T.PATH);
    fillRect(8, 5, 20, 5, T.PATH); // 青山山腰大道直達單格橋口 (20,5) -> 青山木橋 (21,5)
    grid[4][20] = T.MOUNTAIN; // 封死橋口北側，確保 (20,5) 為唯一單格橋頭
    grid[6][20] = T.MOUNTAIN; // 封死橋口南側
    grid[4][7] = T.MOUNTAIN;
    grid[4][8] = T.MOUNTAIN;
    grid[4][9] = T.STELE; // 城郭石碑

    // 5. 東岸防跳關隔離屏障（x=24 縱向山脈 y=1..12 ＋ y=12 橫向山溪屏障，僅 x=38 設「重陽花橋」）
    fillRect(24, 1, 24, 12, T.MOUNTAIN);
    fillRect(25, 12, 36, 12, T.MOUNTAIN);
    grid[12][37] = T.WATER;
    grid[12][38] = T.BRIDGE; // 唯一通往第四站「重陽花橋」
    grid[12][39] = T.WATER;
    grid[12][40] = T.TREE;

    // 第三站（東南 x=22..40, y=13..24）：過橋南下 ➔ 開軒木屋 ➔ 場圃與桑麻田 ➔ 單格缺口 (35,17) ➔ 單格花橋口 (38,13)
    fillRect(22, 5, 23, 17, T.PATH); // 青山木橋東端強制南下走廊
    fillRect(22, 17, 38, 17, T.PATH); // 農莊橫貫大道
    // 農莊開軒木屋（開軒面朝南方場圃）
    fillRect(26, 14, 31, 15, T.ROOF);
    fillRect(26, 16, 31, 16, T.WALL);
    grid[16][27] = T.WINDOW; // 開軒木窗
    grid[16][29] = T.DOOR;
    // 場圃與桑麻田（木屋南側，止於 x=34）
    fillRect(25, 19, 29, 22, T.THRESHING); // 曬穀場圃
    fillRect(31, 19, 34, 22, T.FIELD);     // 桑麻田
    fillRect(30, 17, 30, 22, T.PATH);
    fillRect(31, 18, 34, 18, T.PATH);
    // 第三站中段南北向樹林屏障（x=35, y=13..24 全封，僅留單格缺口 (35,17) 給 farm_spirit 把守）
    fillRect(35, 13, 35, 24, T.TREE);
    grid[17][35] = T.PATH;
    // 通往重陽花橋之單格北轉通道（x=38, y=13..16，由 twin_golem 把守 (38,13)）
    fillRect(37, 13, 37, 16, T.MOUNTAIN);
    fillRect(39, 13, 39, 16, T.TREE);
    fillRect(38, 13, 38, 17, T.PATH);

    // 6. 第四站（東北 x=25..40, y=1..11）：重陽菊花田與故人莊（最後一站）
    fillRect(26, 4, 38, 10, T.FLOWER); // 金黃菊花叢
    fillRect(38, 7, 38, 11, T.PATH);   // 重陽花橋北上入口
    fillRect(29, 7, 38, 7, T.PATH);    // 菊花大道往西走向故人莊
    fillRect(35, 8, 38, 9, T.PATH);
    grid[9][35] = T.STELE; // 重陽日曆木牌
    // 故人莊主宅正門與前庭院樹林單格通道（僅 (29,6) -> (29,5) -> (29,4)，由 boss_chrysanthemum 把守 (29,6)）
    fillRect(27, 2, 31, 2, T.ROOF);
    fillRect(27, 3, 31, 3, T.WALL);
    grid[3][29] = T.DOOR;
    grid[3][28] = T.WINDOW;
    grid[3][30] = T.WINDOW;
    fillRect(27, 4, 27, 6, T.TREE);
    fillRect(31, 4, 31, 6, T.TREE);
    fillRect(28, 5, 28, 6, T.TREE);
    fillRect(30, 5, 30, 6, T.TREE);
    fillRect(29, 4, 29, 7, T.PATH);

    // 第一大關 4 座國學常識石碑（不擋路）
    grid[21][4] = T.STELE;
    grid[10][16] = T.STELE;
    grid[15][33] = T.STELE;
    grid[5][36] = T.STELE;

    state.map = grid;

    // 互動線索物件與 NPC 定義（嚴格依 1 ➔ 2 ➔ 3 ➔ 4 詩句順序排列）
    state.interactables = [
      {
        id: 'stele_gu_poem',
        steleId: 'stele_gu_poem',
        x: 4,
        y: 21,
        spriteKey: null,
        zone: '襄陽城中央廣場',
        name: '近體詩《絕句 vs 律詩》碑'
      },
      {
        id: 'stele_guyin',
        steleId: 'stele_guyin',
        x: 16,
        y: 10,
        spriteKey: null,
        zone: '村邊綠樹林',
        name: '葉韻古音「斜 ㄒㄧㄚˊ」碑'
      },
      {
        id: 'stele_duizhang',
        steleId: 'stele_duizhang',
        x: 33,
        y: 15,
        spriteKey: null,
        zone: '農莊開軒木屋',
        name: '律詩對仗四字訣碑'
      },
      {
        id: 'stele_jiedai',
        steleId: 'stele_jiedai',
        x: 36,
        y: 5,
        spriteKey: null,
        zone: '重陽菊花田',
        name: '詩歌修辭「借代」石碑'
      },
      {
        id: 'clue_1_npc',
        clueId: 'clue_1',
        x: 10,
        y: 18,
        spriteKey: 'npc_guard',
        zone: '襄陽城東門',
        name: '襄陽城門守衛'
      },
      {
        id: 'clue_4_stele',
        clueId: 'clue_4',
        x: 19,
        y: 21,
        spriteKey: null,
        zone: '襄陽東郊詩碑林',
        name: '王維《鹿柴》詩碑'
      },
      {
        id: 'clue_2_tree',
        clueId: 'clue_2',
        x: 12,
        y: 10,
        spriteKey: null, // 地圖上的古樹磚
        zone: '村邊綠樹林',
        name: '村邊千年古樹'
      },
      {
        id: 'clue_3_herdboy',
        clueId: 'clue_3',
        x: 10,
        y: 4,
        spriteKey: 'npc_herdboy',
        zone: '青山郭外斜',
        name: '城郭石碑與牧童'
      },
      {
        id: 'clue_5_window',
        clueId: 'clue_5',
        x: 27,
        y: 16,
        spriteKey: null,
        zone: '農莊開軒木屋',
        name: '木屋開軒窗景'
      },
      {
        id: 'clue_6_farmer',
        clueId: 'clue_6',
        x: 33,
        y: 19,
        spriteKey: 'npc_farmer',
        zone: '場圃與桑麻田',
        name: '老農夫與桑麻田埂'
      },
      {
        id: 'clue_7_calendar',
        clueId: 'clue_7',
        x: 35,
        y: 9,
        spriteKey: null,
        zone: '重陽菊花田',
        name: '木屋牆上重陽日曆'
      },
      {
        id: 'clue_8_flower',
        clueId: 'clue_8',
        x: 32,
        y: 6,
        spriteKey: null,
        zone: '重陽菊花田',
        name: '金色菊花叢與約定木牌'
      },
      {
        id: 'ending_friend',
        clueId: null,
        isFriend: true,
        x: 29,
        y: 4,
        spriteKey: 'npc_friend',
        zone: '故人莊正門',
        name: '老友（故人）'
      }
    ];

    // 5 隻守關怪物（全數嚴格堵在前往下一關的唯一單格出口，不打敗絕無法前進）
    state.mapMonsters = [
      { monsterId: 'slime', x: 15, y: 13 },
      { monsterId: 'bat', x: 20, y: 5 },
      { monsterId: 'farm_spirit', x: 35, y: 17 },
      { monsterId: 'twin_golem', x: 38, y: 13 },
      { monsterId: 'boss_chrysanthemum', x: 29, y: 6 }
    ];
  }

  function getZoneInfo(x, y) {
    if (state.chapter === 2) {
      if (x <= 10) return { id: 'jc_zone1', name: '1. 浣花溪草堂前・清江抱村', monsterId: null };
      if (y <= 7 || (x <= 13 && y <= 11)) return { id: 'jc_zone2', name: '2. 堂上燕・水中鷗水畔', monsterId: null };
      if (x >= 24 && y >= 13) return { id: 'jc_zone4', name: '4. 江村團聚涼亭', monsterId: null };
      return { id: 'jc_zone3', name: '3. 棋局釣鉤・故人供祿米', monsterId: null };
    }
    if (x >= 1 && x <= 11 && y >= 14 && y <= 24) {
      return { id: 'city', name: '1. 襄陽城中央廣場', monsterId: null };
    }
    if (x <= 20 && y >= 13) return { id: 'zone1', name: '1. 襄陽東郊・詩碑林', monsterId: 'slime' };
    if (x <= 20 && y < 13) return { id: 'zone2', name: '2. 綠樹村邊・青山郭外斜', monsterId: 'bat' };
    if ((x >= 21 && x <= 23 && y <= 12) || (x >= 21 && y >= 13)) {
      return { id: 'zone3', name: '3. 開軒面場圃・把酒話桑麻', monsterId: 'farm_spirit' };
    }
    return { id: 'zone4', name: '4. 重陽菊花田・故人莊', monsterId: 'boss_chrysanthemum' };
  }

  function isTileWalkable(x, y) {
    if (x < 0 || x >= state.mapW || y < 0 || y >= state.mapH) return false;
    const ch = state.map[y][x];
    if (SOLID_TILES.has(ch)) return false;

    const npcBlocking = state.interactables.some(function (it) {
      return it.spriteKey && it.x === x && it.y === y;
    });
    if (npcBlocking) return false;

    const monBlocking = state.mapMonsters.some(function (mm) {
      return !state.monstersDefeated[mm.monsterId] && mm.x === x && mm.y === y;
    });
    if (monBlocking) return false;

    return true;
  }

  function findNearbyTarget() {
    const offsets = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    const fd = offsets[state.dir] || [0, 0];
    const checkList = [
      [state.px + fd[0], state.py + fd[1]],
      [state.px, state.py],
      [state.px, state.py - 1],
      [state.px, state.py + 1],
      [state.px - 1, state.py],
      [state.px + 1, state.py]
    ];

    for (let i = 0; i < checkList.length; i += 1) {
      const cx = checkList[i][0];
      const cy = checkList[i][1];
      const mon = state.mapMonsters.find(function (mm) {
        return !state.monstersDefeated[mm.monsterId] && mm.x === cx && mm.y === cy;
      });
      if (mon) return { type: 'monster', target: mon };

      const inter = state.interactables.find(function (it) {
        return it.x === cx && it.y === cy;
      });
      if (inter) return { type: 'interactable', target: inter };
    }
    return null;
  }

  /* ---------- 遊戲畫面繪製（640×400 Pixel Canvas） ---------- */
  function drawScene(nowMs) {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas || !state.map.length) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // 計算主角插值視覺座標
    let visX = state.px;
    let visY = state.py;
    if (state.moving) {
      const dur = state.moving.durationMs || STEP_DURATION_MS;
      const elapsed = nowMs - state.moving.startMs;
      const t = Math.min(1, elapsed / dur);
      visX = state.moving.fromX + (state.moving.toX - state.moving.fromX) * t;
      visY = state.moving.fromY + (state.moving.toY - state.moving.fromY) * t;
      if (t >= 1) {
        const overshoot = Math.min(dur * 0.4, Math.max(0, elapsed - dur));
        finishStep(nowMs, overshoot);
        if (state.moving) {
          const nextDur = state.moving.durationMs || STEP_DURATION_MS;
          const nextT = Math.min(1, Math.max(0, (nowMs - state.moving.startMs) / nextDur));
          visX = state.moving.fromX + (state.moving.toX - state.moving.fromX) * nextT;
          visY = state.moving.fromY + (state.moving.toY - state.moving.fromY) * nextT;
        } else {
          visX = state.px;
          visY = state.py;
        }
      }
    }

    const viewTilesW = CANVAS_W / DRAW_TILE; // 20
    const viewTilesH = CANVAS_H / DRAW_TILE; // 12.5
    let camX = visX - viewTilesW / 2 + 0.5;
    let camY = visY - viewTilesH / 2 + 0.5;
    camX = Math.max(0, Math.min(Math.max(0, state.mapW - viewTilesW), camX));
    camY = Math.max(0, Math.min(Math.max(0, state.mapH - viewTilesH), camY));

    ctx.fillStyle = '#141923';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const startCol = Math.floor(camX);
    const endCol = Math.min(state.mapW - 1, Math.ceil(camX + viewTilesW));
    const startRow = Math.floor(camY);
    const endRow = Math.min(state.mapH - 1, Math.ceil(camY + viewTilesH));
    const sparklePhase = Math.floor(nowMs / 420) % 2 === 0;

    // 1. 繪製地磚
    for (let y = startRow; y <= endRow; y += 1) {
      for (let x = startCol; x <= endCol; x += 1) {
        const ch = state.map[y][x];
        const key = TILE_KEY_MAP[ch] || 'grass';
        const sx = Math.round((x - camX) * DRAW_TILE);
        const sy = Math.round((y - camY) * DRAW_TILE);

        // 先畫草地底（若是非滿格透明物件如古樹、石碑、棋桌）
        if (state.sprites.tiles.grass && (ch === T.TREE || ch === T.STELE || ch === T.FLOWER || ch === T.CHESS_TABLE)) {
          ctx.drawImage(state.sprites.tiles.grass, sx, sy, DRAW_TILE, DRAW_TILE);
        }
        const tileImg = state.sprites.tiles[key];
        if (tileImg) {
          ctx.drawImage(tileImg, sx, sy, DRAW_TILE, DRAW_TILE);
        }
      }
    }

    // 2. 繪製閃光線索與高清 NPC
    function drawEntityWithShadow(img, dx, dy, dw, dh, shadowYOffset, shadowRx, tiltRad) {
      ctx.save();
      ctx.fillStyle = 'rgba(8, 12, 20, 0.34)';
      ctx.beginPath();
      ctx.ellipse(dx + dw / 2, shadowYOffset, shadowRx, Math.max(5, Math.round(shadowRx * 0.36)), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (tiltRad) {
        ctx.translate(dx + dw / 2, dy + dh);
        ctx.rotate(tiltRad);
        ctx.drawImage(img, -dw / 2, -dh, dw, dh);
      } else {
        ctx.drawImage(img, dx, dy, dw, dh);
      }
      ctx.restore();
      ctx.imageSmoothingEnabled = false;
    }

    state.interactables.forEach(function (it) {
      const sx = Math.round((it.x - camX) * DRAW_TILE);
      const sy = Math.round((it.y - camY) * DRAW_TILE);
      if (sx < -DRAW_TILE * 2 || sx > CANVAS_W + DRAW_TILE || sy < -DRAW_TILE * 2 || sy > CANVAS_H + DRAW_TILE) return;

      const npcImg = it.spriteKey && (state.hd.npcSprites[it.spriteKey] || state.sprites.npcs[it.spriteKey]);
      if (npcImg) {
        const isHdNpc = !!(it.spriteKey && state.hd.npcSprites[it.spriteKey]);
        const drawSize = isHdNpc ? Math.round(DRAW_TILE * 1.72) : Math.round(DRAW_TILE * 1.38);
        const nx = Math.round(sx + (DRAW_TILE - drawSize) / 2);
        const ny = Math.round(sy + (DRAW_TILE - drawSize) + (isHdNpc ? 4 : 0));
        drawEntityWithShadow(npcImg, nx, ny, drawSize, drawSize, sy + DRAW_TILE - 3, Math.round(DRAW_TILE * 0.39), 0);
      }

      // 尚未收集的線索、未讀國學石碑或破關後的老友顯示閃光提示
      const finalBossId = state.chapter === 2 ? 'boss_jiangcun' : 'boss_chrysanthemum';
      const needSparkle = (it.clueId && !state.cluesFound[it.clueId]) ||
        (it.steleId && !state.stelesRead[it.steleId]) ||
        (it.isFriend && state.monstersDefeated[finalBossId] && state.status !== 'cleared');
      if (needSparkle && state.sprites.tiles.sparkle) {
        const bobY = sparklePhase ? -6 : 0;
        ctx.drawImage(state.sprites.tiles.sparkle, sx, sy + bobY, DRAW_TILE, DRAW_TILE);
      }
    });

    // 3. 繪製地圖守關／巡邏怪物
    state.mapMonsters.forEach(function (mm) {
      if (state.monstersDefeated[mm.monsterId]) return;
      const sx = Math.round((mm.x - camX) * DRAW_TILE);
      const sy = Math.round((mm.y - camY) * DRAW_TILE);
      if (sx < -DRAW_TILE * 2 || sx > CANVAS_W || sy < -DRAW_TILE * 2 || sy > CANVAS_H) return;

      const mImg = state.hd.monsterSprites[mm.monsterId] || state.sprites.monsters[mm.monsterId];
      if (mImg) {
        const isBossSprite = mm.monsterId === 'boss_chrysanthemum' || mm.monsterId === 'boss_jiangcun';
        const drawSize = isBossSprite ? Math.round(DRAW_TILE * 1.88) : Math.round(DRAW_TILE * 1.56);
        const offset = (DRAW_TILE - drawSize) / 2;
        const bob = sparklePhase ? 0 : -4;
        drawEntityWithShadow(mImg, Math.round(sx + offset), Math.round(sy + offset + bob), drawSize, drawSize, sy + DRAW_TILE - 3, Math.round(drawSize * 0.34), 0);
        if (getMissingMonsterClues(mm.monsterId).length > 0) {
          ctx.save();
          ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🔒', sx + DRAW_TILE - 12, sy + 14 + bob);
          ctx.restore();
        }
      }
    });

    // 4. 繪製主角（高清 Nano Banana 四向精靈圖優先：朕老師／孟浩然／杜甫）
    const activeHeroKey = getActiveHeroKey();
    const hdHeroDirImg = state.hd.heroSprites[activeHeroKey] && state.hd.heroSprites[activeHeroKey][state.dir];
    if (hdHeroDirImg) {
      const drawSize = Math.round(DRAW_TILE * 1.78);
      const walkBob = state.moving ? (state.stepFrame % 2 === 1 ? -6 : 0) : 0;
      const walkTilt = state.moving ? (state.stepFrame % 2 === 1 ? 0.045 : -0.045) : 0;
      const hx = Math.round((visX - camX) * DRAW_TILE + (DRAW_TILE - drawSize) / 2);
      const hy = Math.round((visY - camY) * DRAW_TILE + (DRAW_TILE - drawSize) + 4 + walkBob);
      const groundY = Math.round((visY - camY) * DRAW_TILE + DRAW_TILE - 3);
      drawEntityWithShadow(hdHeroDirImg, hx, hy, drawSize, drawSize, groundY, Math.round(DRAW_TILE * 0.4), walkTilt);
    } else {
      const useZhenHero = state.heroId === 'zhen' && state.sprites.zhen && state.sprites.zhen.down && state.sprites.zhen.down.length;
      const heroSpriteSet = useZhenHero
        ? state.sprites.zhen
        : ((state.chapter === 2 && state.sprites.dufu && state.sprites.dufu.down && state.sprites.dufu.down.length)
          ? state.sprites.dufu
          : state.sprites.meng);
      const heroFrames = heroSpriteSet[state.dir] || heroSpriteSet.down || [];
      const heroImg = heroFrames[state.stepFrame % Math.max(1, heroFrames.length)];
      if (heroImg) {
        const drawSize = useZhenHero ? Math.round(DRAW_TILE * 1.18) : DRAW_TILE;
        const hx = Math.round((visX - camX) * DRAW_TILE + (DRAW_TILE - drawSize) / 2);
        const hy = Math.round((visY - camY) * DRAW_TILE + (DRAW_TILE - drawSize));
        drawEntityWithShadow(heroImg, hx, hy, drawSize, drawSize, Math.round((visY - camY) * DRAW_TILE + DRAW_TILE - 4), Math.round(DRAW_TILE * 0.28), 0);
      }
    }

    // 5. 地標詩句路牌（放大字體並高對比呈現，幫助學生邊探索邊熟記詩句）
    const landmarks = state.chapter === 2
      ? [
          { x: 4, y: 7, text: '1. 清江一曲抱村流', isVerse: true },
          { x: 6, y: 12, text: '長夏江村事事幽', isVerse: true },
          { x: 16, y: 2, text: '2. 自去自來堂上燕', isVerse: true },
          { x: 20, y: 6, text: '相親相近水中鷗', isVerse: true },
          { x: 18, y: 11, text: '3. 老妻畫紙為棋局', isVerse: true },
          { x: 16, y: 14, text: '稚子敲針作釣鉤', isVerse: true },
          { x: 21, y: 12, text: '4. 但有故人供祿米', isVerse: true },
          { x: 25, y: 13, text: '微軀此外更何求', isVerse: true }
        ]
      : [
          { x: 6, y: 14, text: '1. 襄陽城', isVerse: false },
          { x: 12.1, y: 18, text: '東城門 ➔', isVerse: false },
          { x: 12, y: 9, text: '2. 綠樹村邊合', isVerse: true },
          { x: 14, y: 4, text: '青山郭外斜 ➔', isVerse: true },
          { x: 21, y: 4, text: '青山木橋', isVerse: false },
          { x: 29, y: 14, text: '3. 開軒面場圃', isVerse: true },
          { x: 32, y: 23, text: '把酒話桑麻', isVerse: true },
          { x: 37, y: 12, text: '重陽花橋 ⬆', isVerse: false },
          { x: 35, y: 8, text: '4. 待到重陽日', isVerse: true },
          { x: 32, y: 5, text: '還來就菊花', isVerse: true },
          { x: 29, y: 2, text: '故人莊', isVerse: true }
        ];
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    landmarks.forEach(function (lm) {
      const fontSize = lm.isVerse ? 38 : 34;
      ctx.font = '900 ' + fontSize + 'px "Noto Serif TC", "Noto Sans TC", sans-serif';
      const lx = Math.round((lm.x - camX) * DRAW_TILE + DRAW_TILE / 2);
      const ly = Math.round((lm.y - camY) * DRAW_TILE);
      const textW = ctx.measureText(lm.text).width;
      const boxW = Math.ceil(textW + 44);
      const boxH = lm.isVerse ? 60 : 54;
      if (lx < 0 || lx > CANVAS_W || ly < 0 || ly > CANVAS_H + 24) return;

      const boxX = Math.max(8, Math.min(CANVAS_W - boxW - 8, Math.round(lx - boxW / 2)));
      const boxY = Math.max(8, Math.min(CANVAS_H - boxH - 8, Math.round(ly - boxH + 8)));

      ctx.fillStyle = 'rgba(11, 14, 20, 0.90)';
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeStyle = lm.isVerse ? '#F6D265' : '#D99B26';
      ctx.lineWidth = lm.isVerse ? 4.4 : 3.6;
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
      ctx.shadowBlur = 6;
      ctx.fillStyle = lm.isVerse ? '#FFF8DB' : '#F6D265';
      ctx.fillText(lm.text, boxX + boxW / 2, boxY + boxH / 2 + 2);
      ctx.shadowBlur = 0;
    });
    ctx.restore();

    // 6. 局部微粒子氛圍（無陣列配置，純數學座標繪製）
    const curZ = getZoneInfo(state.px, state.py);
    ctx.save();
    for (let i = 0; i < 6; i += 1) {
      const seed = i * 107;
      const px = ((nowMs * (0.025 + i * 0.004) + seed * 3) % (CANVAS_W + 20)) - 10;
      const py = ((nowMs * (0.018 + i * 0.003) + seed * 5 + Math.sin(nowMs * 0.002 + i) * 18) % (CANVAS_H + 20)) - 10;
      if (curZ.id === 'zone4') {
        ctx.fillStyle = 'rgba(245, 198, 59, 0.55)';
        ctx.fillRect(Math.round(px), Math.round(py), 5, 4);
      } else if (curZ.id === 'jc_zone1' || curZ.id === 'jc_zone2') {
        ctx.fillStyle = 'rgba(130, 224, 214, 0.45)';
        ctx.fillRect(Math.round(px), Math.round(py), 6, 3);
      } else {
        ctx.fillStyle = 'rgba(128, 214, 150, 0.42)';
        ctx.fillRect(Math.round(px), Math.round(py), 5, 3);
      }
    }
    ctx.restore();
  }

  /* ---------- 移動與地圖互動 ---------- */
  function getAnalogStepDuration(mag) {
    const DEADZONE = 0.25;
    const t = Math.min(1, Math.max(0, (mag - DEADZONE) / (1 - DEADZONE)));
    const eased = t * t; // 平方平滑曲線：前半段細膩微調，推滿才加速
    return Math.round(310 - eased * 125); // 微調慢走 310ms/格，推到底快跑 185ms/格
  }

  function startStep(dir, customDurationMs, startOverrideMs) {
    if (!state.started || state.moving || state.dialog || state.battle || state.modalType) return;
    const deltas = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    const d = deltas[dir];
    if (!d) return;

    let targetDir = dir;
    let nx = state.px + d[0];
    let ny = state.py + d[1];

    // 若撞到地圖上的未擊敗怪物，直接觸發戰鬥！
    const hitMonster = state.mapMonsters.find(function (mm) {
      return !state.monstersDefeated[mm.monsterId] && mm.x === nx && mm.y === ny;
    });
    if (hitMonster) {
      state.dir = targetDir;
      startBattle(hitMonster.monsterId);
      return;
    }

    // 斜向滑牆（Wall-Sliding）：主方向遇牆壁/樹木時，若類比搖桿有次軸分量，嘗試順牆緣滑步
    if (!isTileWalkable(nx, ny)) {
      const secDir = state.analogActive ? state.analogSecondaryDir : null;
      const sd = secDir && deltas[secDir];
      if (sd && secDir !== dir) {
        const sx = state.px + sd[0];
        const sy = state.py + sd[1];
        const secHasMonster = state.mapMonsters.some(function (mm) {
          return !state.monstersDefeated[mm.monsterId] && mm.x === sx && mm.y === sy;
        });
        if (!secHasMonster && isTileWalkable(sx, sy)) {
          targetDir = secDir;
          nx = sx;
          ny = sy;
        } else {
          state.dir = targetDir;
          return;
        }
      } else {
        state.dir = targetDir;
        return;
      }
    }

    state.dir = targetDir;
    AudioEngine.playStep();
    state.stepFrame = (state.stepFrame + 1) % 2;
    state.moving = {
      fromX: state.px,
      fromY: state.py,
      toX: nx,
      toY: ny,
      startMs: startOverrideMs || performance.now(),
      durationMs: customDurationMs || STEP_DURATION_MS
    };
  }

  let zoneVerseTimer = null;

  function clearZoneVerseBanner() {
    if (zoneVerseTimer) {
      clearTimeout(zoneVerseTimer);
      zoneVerseTimer = null;
    }
    state.lastZoneId = null;
    state.lastZoneVerseKey = null;
    const banner = document.getElementById('zoneVerseToast');
    if (banner) banner.classList.remove('is-visible', 'is-center', 'is-docked');
  }

  function showZoneVerseBanner(z) {
    if (!z) return;
    state.lastZoneId = z.id;
    const map = state.chapter === 2
      ? {
          jc_zone1: { couplet: '📜 首聯', line: '清江一曲抱村流，長夏江村事事幽' },
          jc_zone2: { couplet: '📜 頷聯', line: '自去自來堂上燕，相親相近水中鷗' },
          jc_zone3: { couplet: '📜 頸聯', line: '老妻畫紙為棋局，稚子敲針作釣鉤' },
          jc_zone4: { couplet: '📜 尾聯', line: '但有故人供祿米，微軀此外更何求' }
        }
      : {
          city: { couplet: '📜 首聯', line: '故人具雞黍，邀我至田家' },
          zone1: { couplet: '📜 首聯', line: '故人具雞黍，邀我至田家' },
          zone2: { couplet: '📜 頷聯', line: '綠樹村邊合，青山郭外斜（ㄒㄧㄚˊ）' },
          zone3: { couplet: '📜 頸聯', line: '開軒面場圃，把酒話桑麻' },
          zone4: { couplet: '📜 尾聯', line: '待到重陽日，還來就菊花' }
        };
    const info = map[z.id];
    if (!info) return;
    const verseKey = state.chapter + ':' + info.couplet + ':' + info.line;
    const viewport = document.querySelector('.game-viewport');
    if (!viewport) return;
    let banner = document.getElementById('zoneVerseToast');
    if (banner && state.lastZoneVerseKey === verseKey && banner.classList.contains('is-visible')) {
      return;
    }
    state.lastZoneVerseKey = verseKey;
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'zoneVerseToast';
      banner.className = 'zone-verse-toast';
      viewport.appendChild(banner);
    }
    banner.innerHTML = '<span class="zone-verse-couplet">' + escapeHtml(info.couplet) + '</span>' +
      '<span class="zone-verse-line">' + escapeHtml(info.line) + '</span>';
    banner.classList.remove('is-visible', 'is-center', 'is-docked');
    void banner.offsetWidth;
    banner.classList.add('is-visible', 'is-center');
    if (zoneVerseTimer) clearTimeout(zoneVerseTimer);
    zoneVerseTimer = setTimeout(function () {
      zoneVerseTimer = null;
      if (banner && banner.classList.contains('is-visible')) {
        banner.classList.remove('is-center');
        banner.classList.add('is-docked');
      }
    }, 1800);
  }

  function finishStep(nowMs, overshoot) {
    if (!state.moving) return;
    state.px = state.moving.toX;
    state.py = state.moving.toY;
    state.moving = null;
    updateHud();

    // 草叢暗雷遇敵（僅在該區對應怪物尚未擊敗時觸發，避免拖慢 20 分鐘節奏）
    const tile = state.map[state.py][state.px];
    const z = getZoneInfo(state.px, state.py);
    showZoneVerseBanner(z);
    if (tile === T.TALL_GRASS && z.monsterId && !state.monstersDefeated[z.monsterId]) {
      state.grassSteps += 1;
      if (state.grassSteps >= GRASS_ENCOUNTER_STEPS) {
        state.grassSteps = 0;
        startBattle(z.monsterId);
        return;
      }
    }

    // 無縫串接下一步：避免每跨一格就停頓 1 幀（16ms）
    if (state.started && state.heldDir && !state.dialog && !state.battle && !state.modalType) {
      const nextDur = state.analogActive ? getAnalogStepDuration(state.analogMagnitude) : STEP_DURATION_MS;
      const nextStart = (nowMs || performance.now()) - (overshoot || 0);
      startStep(state.heldDir, nextDur, nextStart);
    }
  }

  function handleActionA() {
    if (state.modalType) return;
    if (state.battle) return;
    if (state.dialog) {
      advanceDialog();
      return;
    }
    if (!state.started) return;

    const found = findNearbyTarget();
    if (!found) {
      showToast('附近沒有可調查的對象，試著走向閃光點、人物或怪物！');
      return;
    }
    if (found.type === 'monster') {
      startBattle(found.target.monsterId);
      return;
    }
    if (found.type === 'interactable') {
      interactWithObject(found.target);
    }
  }

  function interactWithObject(inter) {
    if (inter.flavorLines) {
      openDialog(inter.name, inter.flavorLines, null, inter.spriteKey || null);
      return;
    }
    if (inter.isFriend) {
      const bossId = state.chapter === 2 ? 'boss_jiangcun' : 'boss_chrysanthemum';
      if (!state.monstersDefeated[bossId]) {
        openDialog(inter.name, [
          state.chapter === 2
            ? '家人與老友：「杜甫兄快來！不過涼亭入口還被『知足心魔』擋著，先把習作線索看熟並擊敗牠吧！」'
            : '老友：「孟兄終於來啦！不過前面還有一隻『重陽菊花精』擋在路中央，先把菊花坡的線索收集完，再詠詩趕走牠吧！」'
        ], null, inter.spriteKey || 'npc_friend');
        return;
      }
      triggerGameClear();
      return;
    }

    if (inter.steleId) {
      const stele = (state.data.knowledgeSteles || []).find(function (s) { return s.id === inter.steleId; });
      if (!stele) return;
      const alreadyRead = !!state.stelesRead[stele.id];
      const lines = (stele.dialogues || []).slice();
      if (!alreadyRead) {
        lines.push('🖌️ 【獲得道具】讀懂國學石碑，獲得「文心筆鋒 (+15 攻)」×1！');
      }
      openDialog(stele.title || inter.name, lines, function () {
        if (!alreadyRead) {
          state.stelesRead[stele.id] = true;
          state.items.wenxin_brush = (state.items.wenxin_brush || 0) + 1;
          AudioEngine.playClue();
          showToast('🖌️ 讀懂國學石碑！獲得「文心筆鋒 (+15 攻)」×1！');
          saveAndSyncPlayer();
          updateHud();
        }
      }, null);
      return;
    }

    const clue = (state.data.clues || []).find(function (c) { return c.id === inter.clueId; });
    if (!clue) return;

    const alreadyHad = !!state.cluesFound[clue.id];
    const lines = (clue.dialogues || []).slice();
    if (!alreadyHad) {
      lines.push('✨ 【獲得詩意碎片】已收錄《' + clue.title + '》至《詩集筆記》！（' + clue.verseWithPronunciation + '）');
    }

    openDialog(clue.npcOrObjectName, lines, function () {
      if (!alreadyHad) {
        state.cluesFound[clue.id] = true;
        AudioEngine.playClue();
        showToast('📜 解鎖 ' + clue.title + '！');
        saveAndSyncPlayer();
        updateHud();
      }
    }, inter.spriteKey || null);
  }

  /* ---------- 對話系統（邊玩邊讀慢速逐字・標點停頓・400ms防誤跳・語音朗讀） ---------- */
  const LOCAL_DIALOG_SPEED_KEY = 'lesson10_dq_rpg_dialog_speed_v1';
  const DIALOG_SPEEDS = {
    slow:   { key: 'slow',   label: '🐢 細讀', ms: 65 },
    normal: { key: 'normal', label: '🚶 適中', ms: 42 },
    fast:   { key: 'fast',   label: '🐇 較快', ms: 20 }
  };
  const DIALOG_PAUSE_CHARS = '，。！？；：、」』';
  let dialogTimer = null;
  let battleLogTimer = null;

  function getDialogSpeedConfig() {
    return DIALOG_SPEEDS[state.dialogSpeed] || DIALOG_SPEEDS.slow;
  }

  function updateDialogSpeedButton() {
    const btn = document.getElementById('dialogSpeedBtn');
    if (btn) {
      btn.textContent = getDialogSpeedConfig().label;
      btn.classList.toggle('is-active', state.dialogSpeed === 'slow');
    }
  }

  function stopDialogSpeech() {
    state.isSpeaking = false;
    AudioEngine.setBgmDucked(false);
    const ttsBtn = document.getElementById('dialogTtsBtn');
    if (ttsBtn) {
      ttsBtn.classList.remove('is-speaking');
      ttsBtn.textContent = '🔊 朗讀';
    }
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch (_err) {}
  }

  function speakCurrentDialogLine() {
    if (!state.dialog) return;
    if (!('speechSynthesis' in window)) {
      showToast('此瀏覽器不支援語音朗讀功能。');
      return;
    }
    if (state.isSpeaking) {
      stopDialogSpeech();
      return;
    }
    const rawLine = state.dialog.lines[state.dialog.index] || '';
    const cleanSpeech = rawLine.replace(/（[^）]*）/g, '');
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleanSpeech);
      utter.lang = 'zh-TW';
      utter.rate = state.dialogSpeed === 'slow' ? 0.84 : (state.dialogSpeed === 'normal' ? 0.96 : 1.1);
      state.isSpeaking = true;
      AudioEngine.setBgmDucked(true);
      const ttsBtn = document.getElementById('dialogTtsBtn');
      if (ttsBtn) {
        ttsBtn.classList.add('is-speaking');
        ttsBtn.textContent = '⏹ 停止';
      }
      utter.onend = function () {
        stopDialogSpeech();
      };
      utter.onerror = function () {
        stopDialogSpeech();
      };
      window.speechSynthesis.speak(utter);
    } catch (_err) {
      stopDialogSpeech();
    }
  }

  function cycleDialogSpeed() {
    const order = ['slow', 'normal', 'fast'];
    const nextIdx = (order.indexOf(state.dialogSpeed) + 1) % order.length;
    state.dialogSpeed = order[nextIdx];
    try {
      localStorage.setItem(LOCAL_DIALOG_SPEED_KEY, state.dialogSpeed);
    } catch (_err) {}
    updateDialogSpeedButton();
    showToast('對話速度已切換為：' + getDialogSpeedConfig().label);
  }

  function finishCurrentDialogTyping() {
    if (!state.dialog) return;
    if (dialogTimer) {
      clearTimeout(dialogTimer);
      dialogTimer = null;
    }
    const rawLine = state.dialog.lines[state.dialog.index] || '';
    const total = state.dialog.lines.length;
    state.dialog.typingDone = true;
    state.dialog.typingFinishedAt = Date.now();
    const txtEl = document.getElementById('dialogText');
    const promptEl = document.getElementById('dialogPrompt');
    if (txtEl) txtEl.innerHTML = formatAncientHtml(rawLine);
    if (promptEl) {
      promptEl.textContent = '▼ 讀完後點擊或按 A 鍵下一句（' + (state.dialog.index + 1) + ' / ' + total + '）';
    }
  }

  function resolveDialogPortrait(speaker, spriteKey) {
    if (spriteKey === '__hero__') {
      return getActiveHeroPortraitSrc();
    }
    const sp = String(speaker || '');
    let resolvedKey = spriteKey || null;
    if (!resolvedKey) {
      if (sp.indexOf('牧童') !== -1) resolvedKey = 'npc_herdboy';
      else if (sp.indexOf('農夫') !== -1) resolvedKey = 'npc_farmer';
      else if (sp.indexOf('老妻') !== -1) resolvedKey = 'npc_wife';
      else if (sp.indexOf('稚子') !== -1) resolvedKey = 'npc_child';
      else if (sp.indexOf('守衛') !== -1) resolvedKey = 'npc_guard';
      else if (sp.indexOf('供米') !== -1) resolvedKey = 'npc_supplier';
      else if (sp.indexOf('老友') !== -1 || sp.indexOf('故人') !== -1) resolvedKey = 'npc_friend';
    }
    if (!resolvedKey) return null;
    if (state.hd.npcPortraits[resolvedKey] && state.hd.npcPortraits[resolvedKey].src) {
      return state.hd.npcPortraits[resolvedKey].src;
    }
    return state.hd.fallbackPortraitUrls[resolvedKey] || null;
  }

  function updateDialogPortrait() {
    const wrap = document.getElementById('dialogPortraitWrap');
    const img = document.getElementById('dialogPortraitImg');
    if (!wrap || !img || !state.dialog) return;
    const src = resolveDialogPortrait(state.dialog.speaker, state.dialog.spriteKey);
    if (src) {
      if (img.getAttribute('src') !== src) img.setAttribute('src', src);
      img.alt = state.dialog.speaker || '角色頭像';
      wrap.classList.remove('hidden');
    } else {
      wrap.classList.add('hidden');
      img.removeAttribute('src');
    }
  }

  function openDialog(speaker, lines, onComplete, spriteKey) {
    if (typeof state.resetAnalog === 'function') state.resetAnalog();
    stopDialogSpeech();
    AudioEngine.playDialog();
    state.dialog = {
      speaker: speaker,
      spriteKey: spriteKey || null,
      lines: lines,
      index: 0,
      onComplete: onComplete || null,
      typingDone: false,
      typingFinishedAt: 0
    };
    renderCurrentDialogLine();
  }

  function renderCurrentDialogLine() {
    const overlay = document.getElementById('dialogOverlay');
    const spkEl = document.getElementById('dialogSpeaker');
    const txtEl = document.getElementById('dialogText');
    const pageEl = document.getElementById('dialogPageBadge');
    const promptEl = document.getElementById('dialogPrompt');
    if (!overlay || !spkEl || !txtEl || !state.dialog) return;

    stopDialogSpeech();
    overlay.classList.remove('hidden');
    spkEl.textContent = state.dialog.speaker;
    updateDialogPortrait();
    updateDialogSpeedButton();

    const total = state.dialog.lines.length;
    if (pageEl) {
      pageEl.textContent = (state.dialog.index + 1) + ' / ' + total;
    }
    if (promptEl) {
      promptEl.textContent = '⏳ 正在顯示…（輕點可顯示全句）';
    }

    const rawLine = state.dialog.lines[state.dialog.index] || '';
    const chars = Array.from(rawLine);

    if (dialogTimer) {
      clearTimeout(dialogTimer);
      dialogTimer = null;
    }

    let charIdx = 0;
    state.dialog.typingDone = false;
    state.dialog.typingFinishedAt = 0;
    txtEl.textContent = '';

    function stepNextChar() {
      if (!state.dialog || state.dialog.typingDone) return;
      charIdx += 1;
      if (charIdx >= chars.length) {
        finishCurrentDialogTyping();
        return;
      }
      const ch = chars[charIdx - 1];
      txtEl.textContent = chars.slice(0, charIdx).join('');
      const baseMs = getDialogSpeedConfig().ms;
      const pauseMs = DIALOG_PAUSE_CHARS.indexOf(ch) !== -1 ? 150 : 0;
      dialogTimer = setTimeout(stepNextChar, baseMs + pauseMs);
    }

    if (chars.length === 0) {
      finishCurrentDialogTyping();
    } else {
      dialogTimer = setTimeout(stepNextChar, getDialogSpeedConfig().ms);
    }
  }

  function advanceDialog() {
    if (!state.dialog) return;
    if (!state.dialog.typingDone) {
      finishCurrentDialogTyping();
      return;
    }

    // 400ms 防誤觸保護：避免剛打完字瞬間連點把這句跳掉沒看到
    if (Date.now() - (state.dialog.typingFinishedAt || 0) < 400) {
      return;
    }

    stopDialogSpeech();
    AudioEngine.playCursor();
    if (state.dialog.index < state.dialog.lines.length - 1) {
      state.dialog.index += 1;
      renderCurrentDialogLine();
    } else {
      const cb = state.dialog.onComplete;
      state.dialog = null;
      const overlay = document.getElementById('dialogOverlay');
      if (overlay) overlay.classList.add('hidden');
      if (cb) cb();
    }
  }

  /* ---------- SFC DQ 回合制戰鬥系統 ---------- */
  function blurActiveControl() {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
  }

  function pickNextBattleQuestion(monster, lastQId) {
    const allQs = (monster && Array.isArray(monster.questions)) ? monster.questions : [];
    if (allQs.length === 0) return null;

    let pool = allQs.filter(function (q) {
      return !state.askedQIds[q.id] && q.id !== lastQId;
    });

    if (pool.length === 0) {
      allQs.forEach(function (q) {
        delete state.askedQIds[q.id];
      });
      const unanswered = allQs.filter(function (q) {
        return !state.answeredQIds[q.id] && q.id !== lastQId;
      });
      if (unanswered.length > 0) {
        pool = unanswered;
      } else {
        const notLast = allQs.filter(function (q) { return q.id !== lastQId; });
        pool = notLast.length > 0 ? notLast : allQs;
      }
    }
    return pool[0];
  }

  const SPEED_BUFFER_MS = 2500;
  const SPEED_CRIT_MAX_MS = 6000;
  const SPEED_FAST_MAX_MS = 12000;
  let battleSpeedInterval = null;
  let battleAttackTimer = null;

  function clearBattleTimers() {
    if (battleSpeedInterval) {
      clearInterval(battleSpeedInterval);
      battleSpeedInterval = null;
    }
    if (battleAttackTimer) {
      clearTimeout(battleAttackTimer);
      battleAttackTimer = null;
    }
  }

  function pauseQuizTimer() {
    const b = state.battle;
    if (!b || !b.quizActiveSince) return;
    b.quizAccumMs = Number(b.quizAccumMs || 0) + Math.max(0, Date.now() - b.quizActiveSince);
    b.quizActiveSince = null;
  }

  function resumeQuizTimer() {
    const b = state.battle;
    if (!b || b.phase !== 'quiz' || document.hidden || state.modalType === 'notebook') return;
    if (!b.quizActiveSince) {
      b.quizActiveSince = Date.now();
    }
  }

  function getQuizElapsedMs() {
    const b = state.battle;
    if (!b) return 0;
    const base = Number(b.quizAccumMs || 0);
    const live = b.quizActiveSince ? Math.max(0, Date.now() - b.quizActiveSince) : 0;
    return base + live;
  }

  function computeSpeedAttackInfo(elapsedMs) {
    if (elapsedMs <= SPEED_CRIT_MAX_MS) {
      return { dmg: 40, tier: 'crit', tierLabel: '⚡ 神速暴擊！' };
    }
    if (elapsedMs <= SPEED_FAST_MAX_MS) {
      return { dmg: 30, tier: 'fast', tierLabel: '⚔️ 流暢連擊！' };
    }
    return { dmg: 25, tier: 'steady', tierLabel: '🌿 沉穩一擊' };
  }

  function updateSpeedMeterUI() {
    const b = state.battle;
    if (!b || b.phase !== 'quiz') return;
    const fill = document.getElementById('speedMeterFill');
    const label = document.getElementById('speedMeterLabel');
    if (!fill || !label) return;

    const ms = getQuizElapsedMs();
    let cls = 'is-buffer';
    let text = '⏳ 閱讀緩衝中（⚡40 暴擊區）';
    let pct = 100;

    if (ms <= SPEED_BUFFER_MS) {
      cls = 'is-buffer';
      text = '⏳ 閱讀緩衝中（⚡40 暴擊區）';
      pct = 100;
    } else if (ms <= SPEED_CRIT_MAX_MS) {
      cls = 'is-crit';
      text = '⚡ 神速暴擊區 · 攻擊力 40';
      const ratio = (ms - SPEED_BUFFER_MS) / (SPEED_CRIT_MAX_MS - SPEED_BUFFER_MS);
      pct = Math.round(100 - ratio * 35);
    } else if (ms <= SPEED_FAST_MAX_MS) {
      cls = 'is-fast';
      text = '⚔️ 流暢連擊區 · 攻擊力 30';
      const ratio = (ms - SPEED_CRIT_MAX_MS) / (SPEED_FAST_MAX_MS - SPEED_CRIT_MAX_MS);
      pct = Math.round(65 - ratio * 35);
    } else {
      cls = 'is-steady';
      text = '🌿 沉穩一擊區 · 保底攻擊力 25';
      pct = 28;
    }

    fill.className = 'speed-meter-fill ' + cls;
    fill.style.width = pct + '%';
    label.className = 'speed-meter-label ' + cls;
    label.textContent = text;
  }

  function getHeroAttackMeta() {
    const key = getActiveHeroKey();
    if (key === 'zhen') {
      return {
        heroKey: 'zhen',
        moveName: '硃批墨浪閃擊',
        portraitSrc: './assets/hero-zhen-portrait.png',
        sprintSrc: './assets/sprites/hero-zhen-right.png'
      };
    }
    if (key === 'dufu') {
      return {
        heroKey: 'dufu',
        moveName: '浣花金波破',
        portraitSrc: './assets/hero-dufu-portrait.png',
        sprintSrc: './assets/sprites/hero-dufu-right.png'
      };
    }
    return {
      heroKey: 'meng',
      moveName: '竹林青嵐斬',
      portraitSrc: './assets/hero-meng-portrait.png',
      sprintSrc: './assets/sprites/hero-meng-right.png'
    };
  }

  function buildAttackSlashSvg(heroKey) {
    if (heroKey === 'zhen') {
      return '<svg class="attack-slash-svg slash-zhen" viewBox="0 0 240 160" aria-hidden="true">' +
        '<path d="M24,132 Q120,24 220,38" fill="none" stroke="#F5C63B" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M18,96 Q128,130 226,82" fill="none" stroke="#C94A38" stroke-width="7" stroke-linecap="round"/>' +
      '</svg>' +
      '<div class="attack-seal-stamp" aria-hidden="true">朕</div>';
    }
    if (heroKey === 'dufu') {
      return '<svg class="attack-slash-svg slash-dufu" viewBox="0 0 240 160" aria-hidden="true">' +
        '<circle cx="120" cy="80" r="28" fill="none" stroke="#48C2B8" stroke-width="6"/>' +
        '<circle cx="120" cy="80" r="52" fill="none" stroke="#F5C63B" stroke-width="5"/>' +
        '<path d="M34,80 L206,80" fill="none" stroke="#FAF6EE" stroke-width="4" stroke-linecap="round"/>' +
      '</svg>';
    }
    return '<svg class="attack-slash-svg slash-meng" viewBox="0 0 240 160" aria-hidden="true">' +
      '<path d="M36,126 Q126,34 210,36" fill="none" stroke="#4CD97B" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M44,44 Q130,96 208,128" fill="none" stroke="#FAF6EE" stroke-width="5" stroke-linecap="round"/>' +
    '</svg>';
  }

  function getMonsterThumbSrc(m) {
    if (!m) return '';
    const mKey = m.spriteKey || m.id;
    const hdImg = state.hd.monsterPortraits[m.id] || state.hd.monsterPortraits[mKey];
    if (hdImg && hdImg.src) return hdImg.src;
    const spr = state.sprites.monsters[mKey] || state.sprites.monsters[m.id];
    if (spr && typeof spr.toDataURL === 'function') {
      try { return spr.toDataURL('image/png'); } catch (_e) {}
    }
    return '';
  }

  function getActiveSummonPartner() {
    const pid = state.summonPartnerId || 'self';
    if (pid === 'self') return null;
    if (pid === 'zhen') {
      if (state.heroId === 'zhen') return null;
      return {
        id: 'zhen',
        name: '朕老師',
        isMonster: false,
        sprintSrc: './assets/sprites/hero-zhen-right.png',
        portraitSrc: './assets/hero-zhen-portrait.png',
        subLabel: '+5 ✨ 師徒合擊'
      };
    }
    if (state.monstersDefeated[pid]) {
      const mList = (state.data && state.data.monsters) || [];
      const mon = mList.find(function (x) { return x.id === pid; });
      if (mon) {
        const mKey = mon.spriteKey || mon.id;
        const hdSpr = state.hd.monsterSprites[mon.id] || state.hd.monsterSprites[mKey];
        const thumb = getMonsterThumbSrc(mon);
        const sprintSrc = (hdSpr && hdSpr.src) || thumb;
        if (sprintSrc) {
          return {
            id: mon.id,
            name: mon.name,
            isMonster: true,
            sprintSrc: sprintSrc,
            portraitSrc: thumb || sprintSrc,
            subLabel: '+5 🐾 召喚助陣'
          };
        }
      }
    }
    return null;
  }

  function prepareQuestionShuffle(b, q) {
    if (!b || !q || !Array.isArray(q.options)) {
      if (b) {
        b.shuffledOptions = [];
        b.correctDisplayId = q ? q.answer : 'A';
        b.correctDisplayText = '';
      }
      return;
    }
    const labels = ['A', 'B', 'C', 'D'];
    const pool = q.options.map(function (o) {
      return { origId: o.id, text: o.text, isCorrect: o.id === q.answer };
    });
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    b.shuffledOptions = pool.map(function (item, idx) {
      return {
        id: labels[idx] || String(idx + 1),
        origId: item.origId,
        text: item.text,
        isCorrect: item.isCorrect
      };
    });
    const correctOpt = b.shuffledOptions.find(function (o) { return o.isCorrect; });
    b.correctDisplayId = correctOpt ? correctOpt.id : q.answer;
    b.correctDisplayText = correctOpt ? correctOpt.text : '';
  }

  function getMonsterRequiredClues(monsterId) {
    if (state.chapter === 2) {
      if (monsterId === 'jiang_slime') return ['j_clue_1'];
      if (monsterId === 'yan_ou_golem') return ['j_clue_1', 'j_clue_2'];
      return ['j_clue_1', 'j_clue_2', 'j_clue_3', 'j_clue_4'];
    }
    if (monsterId === 'slime') return ['clue_1', 'clue_4'];
    if (monsterId === 'bat') return ['clue_1', 'clue_4', 'clue_2', 'clue_3'];
    if (monsterId === 'farm_spirit' || monsterId === 'twin_golem') {
      return ['clue_1', 'clue_2', 'clue_3', 'clue_4', 'clue_5', 'clue_6'];
    }
    return ['clue_1', 'clue_2', 'clue_3', 'clue_4', 'clue_5', 'clue_6', 'clue_7', 'clue_8'];
  }

  function getMissingMonsterClues(monsterId) {
    const reqIds = getMonsterRequiredClues(monsterId);
    const clues = (state.data && state.data.clues) || [];
    return reqIds.filter(function (cid) { return !state.cluesFound[cid]; }).map(function (cid) {
      return clues.find(function (c) { return c.id === cid; }) || { id: cid, npcOrObjectName: cid };
    });
  }

  function startBattle(monsterId) {
    const monster = (state.data.monsters || []).find(function (m) { return m.id === monsterId; });
    if (!monster) return;

    const missingClues = getMissingMonsterClues(monsterId);
    if (missingClues.length > 0) {
      if (typeof state.resetAnalog === 'function') state.resetAnalog();
      state.heldDir = null;
      state.moving = null;
      AudioEngine.playCursor();
      const totalReq = getMonsterRequiredClues(monsterId).length;
      const doneReq = totalReq - missingClues.length;
      const missingNames = missingClues.map(function (c) {
        return '「' + (c.npcOrObjectName || c.id) + '」';
      }).join('、');
      openDialog(monster.name, [
        '🔒 詩境結界守護中！尚未收集完本區「詩意碎片」（目前 ' + doneReq + ' / ' + totalReq + '），還無法挑戰「' + monster.name + '」！',
        '🧩 尚欠 ' + missingClues.length + ' 枚碎片來源：' + missingNames + '。請先調查地圖上的發光閃爍點收集完畢再來挑戰！'
      ], null, null);
      return;
    }

    clearBattleTimers();
    blurActiveControl();
    AudioEngine.playEncounter();
    AudioEngine.setBgmMode('battle');
    if (typeof state.resetAnalog === 'function') state.resetAnalog();
    state.heldDir = null;
    state.moving = null;

    const maxHp = Number(monster.hp || 100);
    const firstQ = pickNextBattleQuestion(monster, null);
    state.battle = {
      monster: monster,
      mHp: maxHp,
      mMaxHp: maxHp,
      prevHpPct: 100,
      currentQuestion: firstQ,
      shuffledOptions: [],
      correctDisplayId: firstQ ? firstQ.answer : 'A',
      correctDisplayText: '',
      lastQId: null,
      phase: 'menu', // 'menu' | 'quiz' | 'items' | 'attack_anim' | 'feedback' | 'victory' | 'defeat'
      logText: monster.introLine,
      eliminatedOpts: [],
      hintText: '',
      brushBoostActive: false,
      lastFeedback: null,
      lastDamage: 0,
      lastSpeedTier: 'steady',
      lastTierLabel: '🌿 沉穩一擊',
      attackAnim: null,
      quizAccumMs: 0,
      quizActiveSince: null,
      hitAnim: false
    };
    prepareQuestionShuffle(state.battle, firstQ);

    renderBattleOverlay();
  }

  function getCurrentBattleQuestion() {
    if (!state.battle) return null;
    return state.battle.currentQuestion || null;
  }

  function renderBattleOverlay() {
    blurActiveControl();
    const overlay = document.getElementById('battleOverlay');
    if (!overlay) return;
    if (!state.battle) {
      clearBattleTimers();
      overlay.classList.add('hidden');
      overlay.innerHTML = '';
      return;
    }

    overlay.classList.remove('hidden');
    const b = state.battle;
    const m = b.monster;
    const mHpPct = Math.max(0, Math.round((b.mHp / b.mMaxHp) * 100));
    const trailStartPct = (b.phase === 'attack_anim' && typeof b.prevHpPct === 'number') ? b.prevHpPct : mHpPct;

    if (b.phase === 'quiz') {
      resumeQuizTimer();
      if (!battleSpeedInterval) {
        battleSpeedInterval = setInterval(updateSpeedMeterUI, 80);
      }
    } else {
      pauseQuizTimer();
      if (battleSpeedInterval) {
        clearInterval(battleSpeedInterval);
        battleSpeedInterval = null;
      }
    }

    let bodyHtml = '';
    if (b.phase === 'menu') {
      bodyHtml = '<div class="battle-menu-grid">' +
        '<button type="button" class="dq-cmd-btn" data-battle-cmd="attack"><span class="dq-cursor">▶</span>⚔️ 詠詩攻擊</button>' +
        '<button type="button" class="dq-cmd-btn" data-battle-cmd="notebook">📜 詩集筆記</button>' +
        '<button type="button" class="dq-cmd-btn" data-battle-cmd="items">🎒 道具錦囊</button>' +
        '<button type="button" class="dq-cmd-btn" data-battle-cmd="flee">🏃 撤退查線索</button>' +
      '</div>';
    } else if (b.phase === 'items') {
      const rice = Number(state.items.jishu_riceball || 0);
      const pouch = Number(state.items.bamboo_pouch || 0);
      const brush = Number(state.items.wenxin_brush || 0);
      bodyHtml = '<div class="battle-quiz-panel dq-window">' +
        '<div style="font-weight:700;color:var(--dq-gold-bright);">🎒 選擇要使用的隨身道具：</div>' +
        '<div class="battle-menu-grid">' +
          '<button type="button" class="dq-cmd-btn" data-use-item="jishu_riceball"' + (rice <= 0 ? ' disabled' : '') + '>🍙 雞黍飯糰（剩 ' + rice + '）｜文心 +30</button>' +
          '<button type="button" class="dq-cmd-btn" data-use-item="bamboo_pouch"' + (pouch <= 0 || state.mp < 5 ? ' disabled' : '') + '>🎋 竹簡錦囊（剩 ' + pouch + '）｜耗5詩氣刪2錯項</button>' +
          '<button type="button" class="dq-cmd-btn" data-use-item="wenxin_brush"' + (brush <= 0 || b.brushBoostActive ? ' disabled' : '') + '>🖌️ 文心筆鋒（剩 ' + brush + '）｜下次攻擊 +15</button>' +
        '</div>' +
        '<div><button type="button" class="dq-btn" data-battle-cmd="back_menu">← 返回戰鬥指令</button></div>' +
      '</div>';
    } else if (b.phase === 'quiz') {
      const q = getCurrentBattleQuestion();
      const hasRequiredClue = !q.requiredClueId || !!state.cluesFound[q.requiredClueId];
      const clueObj = q.requiredClueId ? (state.data.clues || []).find(function (c) { return c.id === q.requiredClueId; }) : null;

      const displayOpts = (b.shuffledOptions && b.shuffledOptions.length) ? b.shuffledOptions : (q.options || []);
      const optionsHtml = displayOpts.map(function (opt) {
        const isEliminated = b.eliminatedOpts.indexOf(opt.id) !== -1;
        return '<button type="button" class="dq-option-btn" data-battle-ans="' + escapeHtml(opt.id) + '"' + (isEliminated ? ' disabled style="opacity:0.35;text-decoration:line-through;"' : '') + '>' +
          '<strong>' + escapeHtml(opt.id) + '.</strong> <span>' + formatAncientHtml(opt.text) + '</span>' +
        '</button>';
      }).join('');

      bodyHtml = '<div class="battle-quiz-panel dq-window">' +
        '<div class="speed-meter-wrap">' +
          '<div class="speed-meter-head">' +
            '<span>⚡ 答題敏捷聚氣</span>' +
            '<span class="speed-meter-label is-buffer" id="speedMeterLabel">⏳ 閱讀緩衝中（⚡40 暴擊區）</span>' +
          '</div>' +
          '<div class="speed-meter-track"><div class="speed-meter-fill is-buffer" id="speedMeterFill" style="width:100%;"></div></div>' +
        '</div>' +
        (!hasRequiredClue
          ? '<div style="padding:8px 10px;border-radius:8px;background:rgba(217,155,38,0.18);border:1px solid var(--dq-gold);font-size:0.9rem;color:var(--dq-gold-bright);">💡 尚未找到對應線索〈' + escapeHtml(clueObj ? clueObj.npcOrObjectName : '地圖物件') + '〉！' + formatAncientHtml(q.hintIfUnexplored || '可先撤退探索找解答，也可直接作答！') + '</div>'
          : '') +
        (b.hintText ? '<div style="padding:8px 10px;border-radius:8px;background:rgba(46,111,94,0.35);border:1px solid #4CD97B;font-size:0.92rem;">🎋 竹簡錦囊提示：' + formatAncientHtml(b.hintText) + '</div>' : '') +
        '<div class="quiz-question">' + formatAncientHtml(q.question) + '</div>' +
        '<div class="quiz-options">' + optionsHtml + '</div>' +
        '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="dq-btn" data-battle-cmd="back_menu">← 返回指令</button>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="dq-btn dq-btn-gold" data-use-item="wenxin_brush"' + ((state.items.wenxin_brush || 0) <= 0 || b.brushBoostActive ? ' disabled' : '') + '>' + (b.brushBoostActive ? '🖌️ 筆鋒已蓄力' : ('🖌️ 文心筆鋒 (' + (state.items.wenxin_brush || 0) + ')')) + '</button>' +
            '<button type="button" class="dq-btn dq-btn-gold" data-use-item="bamboo_pouch"' + ((state.items.bamboo_pouch || 0) <= 0 || state.mp < 5 ? ' disabled' : '') + '>🎋 竹簡錦囊 (' + (state.items.bamboo_pouch || 0) + ')</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    } else if (b.phase === 'attack_anim' && b.attackAnim) {
      bodyHtml = '<div class="battle-anim-panel dq-window">' +
        '<div style="font-weight:800;font-size:1.05rem;color:var(--dq-gold-bright);text-align:center;">✨ ' + escapeHtml(getActiveHeroName()) + ' 施展「' + escapeHtml(b.attackAnim.moveName) + '」！</div>' +
      '</div>';
    } else if (b.phase === 'feedback' && b.lastFeedback) {
      const fb = b.lastFeedback;
      bodyHtml = '<div class="battle-quiz-panel dq-window">' +
        '<div style="font-weight:800;font-size:1.05rem;color:' + (fb.isCorrect ? 'var(--dq-success)' : 'var(--dq-danger)') + ';">' +
          (fb.isCorrect ? ('⚔️ 詠詩命中（' + escapeHtml(b.lastTierLabel) + '）！對「' + escapeHtml(m.name) + '」造成 ' + Number(b.lastDamage || 25) + ' 點傷害！') : '💥 答錯反擊！正確答案為「' + escapeHtml(fb.correctAns) + '」，文心 -25！') +
        '</div>' +
        '<div class="explanation-box"><strong>解析：</strong>' + formatAncientHtml(fb.explanation) + '</div>' +
        '<div style="display:flex;justify-content:flex-end;">' +
          '<button type="button" class="dq-btn dq-btn-primary" id="battleContinueBtn">▶ 繼續戰鬥</button>' +
        '</div>' +
      '</div>';
    } else if (b.phase === 'victory') {
      bodyHtml = '<div class="battle-quiz-panel dq-window">' +
        '<div style="font-weight:800;font-size:1.1rem;color:var(--dq-gold-bright);">🎉 討伐成功！擊敗了「' + escapeHtml(m.name) + '」！</div>' +
        '<div>' + formatAncientHtml(m.defeatLine) + '</div>' +
        (m.isBoss ? '<div style="color:var(--dq-success);font-weight:700;">' + (state.chapter === 2 ? '🏡 通往草堂團聚涼亭的道路已經暢通，快往前與家人和老友團聚吧！' : '🏡 通往故人莊正門的道路已經暢通，快往前和「老友（故人）」對話即可完成通關！') + '</div>' : '') +
        '<div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;">' +
          (m.isBoss ? '<button type="button" class="dq-btn dq-btn-gold" id="battleInstantEndingBtn">' + (state.chapter === 2 ? '🏡 立即走進草堂團聚！' : '🏡 立即走進故人莊見老友！') + '</button>' : '') +
          '<button type="button" class="dq-btn dq-btn-primary" id="battleCloseBtn">▶ 回到地圖繼續冒險</button>' +
        '</div>' +
      '</div>';
    } else if (b.phase === 'defeat') {
      bodyHtml = '<div class="battle-quiz-panel dq-window">' +
        '<div style="font-weight:800;font-size:1.1rem;color:var(--dq-danger);">💫 文心歸零…' + escapeHtml(getActiveHeroName()) + '暫時退回襄陽城中央廣場休息！</div>' +
        '<div>別灰心！已收集的《詩集筆記》與打敗的怪物紀錄都會完整保留，先查閱筆記再來挑戰吧！</div>' +
        '<div style="display:flex;justify-content:flex-end;">' +
          '<button type="button" class="dq-btn dq-btn-primary" id="battleReviveBtn">🏥 滿血復活回起點</button>' +
        '</div>' +
      '</div>';
    }

    const ally = b.attackAnim && b.attackAnim.ally;
    const fxHtml = (b.phase === 'attack_anim' && b.attackAnim)
      ? '<div class="battle-fx-stage" aria-hidden="true">' +
          (ally ? '<div class="summon-magic-ring"></div>' : '') +
          '<div class="attack-cutin-banner theme-' + escapeHtml(b.attackAnim.heroKey) + '">' +
            '<img class="attack-cutin-portrait" src="' + escapeHtml(b.attackAnim.portraitSrc) + '" alt="">' +
            '<div class="attack-cutin-meta">' +
              '<div class="attack-cutin-move">' + escapeHtml(b.attackAnim.moveName) + '</div>' +
              '<span class="attack-cutin-tier">' + escapeHtml(b.attackAnim.tierLabel) + '</span>' +
              (ally ? '<span class="summon-ally-pill">✨ 召喚「' + escapeHtml(ally.name) + '」出戰！</span>' : '') +
            '</div>' +
          '</div>' +
          '<img class="attack-sprint-hero' + (ally && ally.isMonster ? ' is-monster-ally' : '') + '" src="' + escapeHtml(ally ? ally.sprintSrc : b.attackAnim.sprintSrc) + '" alt="">' +
          buildAttackSlashSvg(b.attackAnim.heroKey) +
          '<div class="damage-float is-' + escapeHtml(b.attackAnim.tier) + '">-' + Number(b.attackAnim.dmg) + ' ' + escapeHtml(b.attackAnim.tierLabel) + '</div>' +
          (b.attackAnim.subText ? '<div class="damage-float-sub">' + escapeHtml(b.attackAnim.subText) + '</div>' : '') +
        '</div>'
      : '';

    const monsterHitCls = b.hitAnim ? (b.attackAnim && b.attackAnim.tier === 'crit' ? ' is-hit is-crit-hit' : ' is-hit') : '';

    overlay.innerHTML =
      '<div class="monster-stage">' +
        '<div class="monster-header">' +
          '<span class="monster-name">' + escapeHtml(m.name) + '</span>' +
          '<span class="zone-pill">HP ' + b.mHp + ' / ' + b.mMaxHp + '</span>' +
          (b.brushBoostActive ? '<span class="battle-brush-badge">🖌️ 筆鋒蓄力 +15</span>' : '') +
        '</div>' +
        '<div class="monster-hp-bar"><div class="monster-hp-trail" id="monsterHpTrail" style="width:' + trailStartPct + '%;"></div><div class="monster-hp-fill" id="monsterHpFill" style="width:' + trailStartPct + '%;"></div></div>' +
        '<canvas id="battleMonsterCanvas" class="monster-canvas' + monsterHitCls + '" width="256" height="256"></canvas>' +
        fxHtml +
      '</div>' +
      '<div class="battle-log-box dq-window" id="battleLogBox">' + formatAncientHtml(b.logText) + '</div>' +
      bodyHtml;

    if (b.phase === 'quiz') {
      updateSpeedMeterUI();
    }
    if (b.phase === 'attack_anim' && trailStartPct !== mHpPct) {
      requestAnimationFrame(function () {
        const fillEl = document.getElementById('monsterHpFill');
        const trailEl = document.getElementById('monsterHpTrail');
        if (fillEl) fillEl.style.width = mHpPct + '%';
        if (trailEl) trailEl.style.width = mHpPct + '%';
      });
    }

    // 戰況提示溫和逐字呈現（不阻塞下方指令與按鈕點擊）
    const logBox = document.getElementById('battleLogBox');
    if (logBox && b.lastAnimatedLog !== b.logText) {
      b.lastAnimatedLog = b.logText;
      if (battleLogTimer) {
        clearTimeout(battleLogTimer);
        battleLogTimer = null;
      }
      const logChars = Array.from(b.logText || '');
      let lIdx = 0;
      const logStepMs = Math.min(40, getDialogSpeedConfig().ms);
      logBox.textContent = '';
      function stepBattleLog() {
        if (!state.battle || state.battle.logText !== b.logText) return;
        lIdx += 1;
        if (lIdx >= logChars.length) {
          battleLogTimer = null;
          logBox.innerHTML = formatAncientHtml(b.logText);
          return;
        }
        logBox.textContent = logChars.slice(0, lIdx).join('');
        battleLogTimer = setTimeout(stepBattleLog, logStepMs);
      }
      if (logChars.length > 0) {
        battleLogTimer = setTimeout(stepBattleLog, logStepMs);
      }
    }

    // 繪製高解析怪物立繪（優先採用 Nano Banana 立繪，無立繪時以 EPX 平滑升級圖示呈現）
    const mCanvas = document.getElementById('battleMonsterCanvas');
    const mKey = m.spriteKey || m.id;
    const hdMonsterImg = state.hd.monsterPortraits[m.id] || state.hd.monsterPortraits[mKey];
    const spriteCanvas = state.sprites.monsters[mKey] || state.sprites.monsters[m.id];
    if (mCanvas && (hdMonsterImg || spriteCanvas)) {
      const mCtx = mCanvas.getContext('2d');
      mCtx.imageSmoothingEnabled = true;
      mCtx.imageSmoothingQuality = 'high';
      mCtx.clearRect(0, 0, 256, 256);
      mCtx.drawImage(hdMonsterImg || spriteCanvas, 0, 0, 256, 256);
    }
  }

  function handleBattleAnswer(chosenId) {
    if (!state.battle || state.battle.phase !== 'quiz') return;
    blurActiveControl();
    const b = state.battle;
    const q = getCurrentBattleQuestion();
    if (!q) return;

    const elapsedMs = getQuizElapsedMs();
    pauseQuizTimer();
    state.askedQIds[q.id] = true;
    b.lastQId = q.id;
    const targetAnsId = b.correctDisplayId || q.answer;
    const isCorrect = chosenId === targetAnsId;

    if (isCorrect) {
      const atk = computeSpeedAttackInfo(elapsedMs);
      const heroMeta = getHeroAttackMeta();
      const prevHpPct = Math.max(0, Math.round((b.mHp / b.mMaxHp) * 100));
      const brushDmg = b.brushBoostActive ? 15 : 0;
      b.brushBoostActive = false;
      const ally = getActiveSummonPartner();
      const allyDmg = ally ? 5 : 0;
      const totalDmg = atk.dmg + brushDmg + allyDmg;
      const subParts = [];
      if (brushDmg > 0) subParts.push('+15 🖌️文心筆鋒');
      if (ally) subParts.push(ally.subLabel);

      AudioEngine.playHeroAttack(atk.tier);
      state.answeredQIds[q.id] = true;
      b.prevHpPct = prevHpPct;
      b.mHp = Math.max(0, b.mHp - totalDmg);
      b.hitAnim = true;
      b.lastDamage = totalDmg;
      b.lastSpeedTier = atk.tier;
      b.lastTierLabel = atk.tierLabel;
      b.attackAnim = {
        heroKey: heroMeta.heroKey,
        moveName: heroMeta.moveName,
        portraitSrc: ally ? ally.portraitSrc : heroMeta.portraitSrc,
        sprintSrc: heroMeta.sprintSrc,
        ally: ally,
        dmg: totalDmg,
        tier: atk.tier,
        tierLabel: atk.tierLabel,
        subText: subParts.join(' · ')
      };
      b.logText = getActiveHeroName() + '施展「' + heroMeta.moveName + '」（' + atk.tierLabel + '），對 ' + b.monster.name + ' 造成 ' + totalDmg + ' 點傷害！';
      b.lastFeedback = {
        isCorrect: true,
        correctAns: targetAnsId + (b.correctDisplayText ? '（' + b.correctDisplayText + '）' : ''),
        explanation: q.explanation
      };
      b.phase = 'attack_anim';

      saveAndSyncPlayer();
      updateHud();
      renderBattleOverlay();

      if (battleAttackTimer) clearTimeout(battleAttackTimer);
      battleAttackTimer = setTimeout(function () {
        battleAttackTimer = null;
        if (!state.battle || state.battle.phase !== 'attack_anim') return;
        state.battle.phase = 'feedback';
        renderBattleOverlay();
      }, 1850);
      return;
    } else {
      AudioEngine.playWrong();
      state.wrongQIds[q.id] = true;
      state.wrongCount += 1;
      state.hp = Math.max(0, state.hp - 25);
      b.hitAnim = false;
      b.attackAnim = null;
      b.logText = b.monster.name + ' 發動反擊！文心下降 25 點！';
      b.lastFeedback = {
        isCorrect: false,
        correctAns: targetAnsId + (b.correctDisplayText ? '（' + b.correctDisplayText + '）' : ''),
        explanation: q.explanation
      };
      b.phase = state.hp <= 0 ? 'defeat' : 'feedback';
    }

    saveAndSyncPlayer();
    updateHud();
    renderBattleOverlay();
  }

  function handleBattleContinue() {
    if (!state.battle) return;
    clearBattleTimers();
    blurActiveControl();
    const b = state.battle;
    b.hitAnim = false;
    b.attackAnim = null;
    b.eliminatedOpts = [];
    b.hintText = '';

    if (b.mHp <= 0) {
      AudioEngine.playVictory();
      const firstClear = !state.monstersDefeated[b.monster.id];
      state.monstersDefeated[b.monster.id] = true;
      if (firstClear && Array.isArray(b.monster.rewardItems)) {
        b.monster.rewardItems.forEach(function (rw) {
          state.items[rw.id] = (state.items[rw.id] || 0) + Number(rw.count || 1);
        });
      }
      b.phase = 'victory';
      b.logText = '獲得勝利！' + (firstClear ? '已獲得戰利品道具！' : '');
      saveAndSyncPlayer();
      updateHud();
      renderBattleOverlay();
      return;
    }

    b.currentQuestion = pickNextBattleQuestion(b.monster, b.lastQId);
    prepareQuestionShuffle(b, b.currentQuestion);
    b.quizAccumMs = 0;
    b.quizActiveSince = null;
    b.phase = 'quiz';
    b.logText = '輪到' + getActiveHeroName() + '行動！準備下一次詠詩攻擊！';
    renderBattleOverlay();
  }

  function handleUseItemInBattle(itemId) {
    if (!state.battle) return;
    if (itemId === 'jishu_riceball') {
      if ((state.items.jishu_riceball || 0) <= 0) return;
      state.items.jishu_riceball -= 1;
      state.hp = Math.min(state.maxHp, state.hp + 30);
      AudioEngine.playHeal();
      state.battle.logText = '🍙 吃下雞黍飯糰！文心回復 +30（目前 ' + state.hp + '/' + state.maxHp + '）！';
      state.battle.phase = 'menu';
      updateHud();
      renderBattleOverlay();
    } else if (itemId === 'wenxin_brush') {
      if ((state.items.wenxin_brush || 0) <= 0 || state.battle.brushBoostActive) {
        showToast('文心筆鋒不足或已處於蓄力狀態！');
        return;
      }
      pauseQuizTimer();
      state.items.wenxin_brush -= 1;
      state.battle.brushBoostActive = true;
      AudioEngine.playHeal();
      state.battle.phase = 'quiz';
      state.battle.logText = '🖌️ 揮動文心筆鋒！下次答對攻擊力額外 +15！';
      updateHud();
      renderBattleOverlay();
    } else if (itemId === 'bamboo_pouch') {
      if ((state.items.bamboo_pouch || 0) <= 0 || state.mp < 5) {
        showToast('竹簡錦囊不足或詩氣（MP）不足 5 點！');
        return;
      }
      const q = getCurrentBattleQuestion();
      if (!q) return;
      pauseQuizTimer();
      state.items.bamboo_pouch -= 1;
      state.mp = Math.max(0, state.mp - 5);
      AudioEngine.playClue();
      const displayOpts = (state.battle.shuffledOptions && state.battle.shuffledOptions.length) ? state.battle.shuffledOptions : (q.options || []);
      const targetAnsId = state.battle.correctDisplayId || q.answer;
      const wrongOpts = displayOpts.filter(function (o) { return o.id !== targetAnsId; }).map(function (o) { return o.id; });
      state.battle.eliminatedOpts = wrongOpts.slice(0, 2);
      state.battle.hintText = q.hintIfUnexplored || q.explanation;
      state.battle.phase = 'quiz';
      state.battle.logText = '🎋 打開竹簡錦囊！已刪去 2 個錯誤選項並顯示線索！';
      updateHud();
      renderBattleOverlay();
    }
  }

  function triggerGameClear() {
    if (state.status !== 'cleared') {
      state.status = 'cleared';
      state.clearedAt = Date.now();
      state.elapsedSec = Math.max(1, Math.floor((state.clearedAt - state.startedAt) / 1000));
      if (state.chapter === 1) {
        state.stage1ElapsedSec = state.elapsedSec;
      } else {
        state.stage2ElapsedSec = Math.max(1, state.elapsedSec - Number(state.stage1ElapsedSec || 0));
      }
    }
    AudioEngine.setBgmMode('explore');
    AudioEngine.playClearFanfare();
    saveAndSyncPlayer();
    updateHud();
    openModal('victory');
  }

  function enterChapter(chapterNum, opts) {
    const options = opts || {};
    const ch = chapterNum === 2 ? 2 : 1;
    const ch2Data = window.DQ_POEM_CHAPTER2_DATA || (window.DQ_POEM_RPG_DATA && window.DQ_POEM_RPG_DATA.CHAPTER2);
    if (ch === 2 && !ch2Data) {
      showToast('找不到第二大關《江村》資料！');
      return;
    }

    if (ch === 2 && state.chapter === 1 && !options.isPreview) {
      state.stage1ElapsedSec = Math.max(Number(state.stage1ElapsedSec || 0), Number(state.elapsedSec || 0));
    }

    state.chapter = ch;
    state.data = ch === 2 ? ch2Data : window.DQ_POEM_RPG_DATA;
    document.body.classList.toggle('theme-chapter-2', ch === 2);

    state.px = ch === 2 ? 4 : 6;
    state.py = ch === 2 ? 10 : 19;
    state.dir = 'down';
    state.stepFrame = 0;
    state.moving = null;
    state.heldDir = null;
    state.grassSteps = 0;
    state.hp = 100;
    state.maxHp = 100;
    state.mp = 30;
    state.maxMp = 30;
    state.items = { jishu_riceball: 2, bamboo_pouch: 2, wenxin_brush: Number((state.items && state.items.wenxin_brush) || 0) };
    state.cluesFound = {};
    state.stelesRead = {};
    state.monstersDefeated = {};
    state.answeredQIds = {};
    state.askedQIds = {};
    state.codexOpenId = null;
    clearZoneVerseBanner();
    state.wrongCount = 0;
    state.status = 'exploring';
    state.clearedAt = null;
    state.dialog = null;
    state.battle = null;
    state.notebookTab = 'poem';

    if (options.isPreview) {
      state.stage1ElapsedSec = 0;
      state.stage2ElapsedSec = 0;
      state.elapsedSec = 0;
      state.startedAt = Date.now();
    } else if (ch === 2) {
      state.stage2ElapsedSec = 0;
      state.elapsedSec = Number(state.stage1ElapsedSec || 0);
      state.startedAt = Date.now() - state.elapsedSec * 1000;
    }

    buildWorldMap();
    renderBattleOverlay();
    closeModal();
    updateHud();
    saveAndSyncPlayer();

    if (state.started && state.data && state.data.meta && state.data.meta.openingNarration) {
      openDialog(ch === 2 ? '第二大關・杜甫《江村》' : '故人邀請函', [
        state.data.meta.openingNarration,
        ch === 2
          ? '提示：隨時可點「📜 筆記」查看「📖 習作註釋與語譯」，邊讀註釋邊破關！'
          : '請依順序探索收集 8 枚《詩意碎片》！'
      ], function () {
        showZoneVerseBanner(getZoneInfo(state.px, state.py));
      }, '__hero__');
    } else if (state.started) {
      showZoneVerseBanner(getZoneInfo(state.px, state.py));
    }
  }

  /* ---------- HUD 與頂部更新 ---------- */
  function updateHud() {
    const topSeal = document.querySelector('.rpg-topbar .seal-stamp');
    if (topSeal) {
      topSeal.textContent = state.heroId === 'zhen' ? '朕老師勇者' : '詩意勇者';
    }
    const z = getZoneInfo(state.px, state.py);
    const zonePill = document.getElementById('zonePill');
    if (zonePill) zonePill.textContent = '📍 ' + z.name;

    const timerPill = document.getElementById('timerPill');
    if (timerPill) {
      timerPill.textContent = (state.status === 'cleared' ? '🏁 破關 ' : '⏱ ') + formatTime(state.elapsedSec);
    }

    const clueCount = Object.keys(state.cluesFound).filter(function (k) { return !!state.cluesFound[k]; }).length;
    const totalClues = (state.data && state.data.clues && state.data.clues.length) || 8;
    const monCount = Object.keys(state.monstersDefeated).filter(function (k) { return !!state.monstersDefeated[k]; }).length;
    const totalMons = (state.data && state.data.monsters && state.data.monsters.length) || 5;

    const nbBtn = document.getElementById('openNotebookBtn');
    if (nbBtn) nbBtn.textContent = '📜 筆記 (' + clueCount + '/' + totalClues + ')';

    const codexBtn = document.getElementById('openCodexBtn');
    if (codexBtn) codexBtn.textContent = '👾 圖鑑 (' + monCount + '/' + totalMons + ')';

    // 文心 HP 色彩分級（>50% 白，25%~49% 金黃，<25% 紅警報）
    const hpPct = Math.round((state.hp / state.maxHp) * 100);
    const wenxinCard = document.getElementById('statWenxinCard');
    if (wenxinCard) {
      wenxinCard.classList.remove('is-healthy', 'is-warning', 'is-critical');
      wenxinCard.classList.add(hpPct < 25 ? 'is-critical' : (hpPct < 50 ? 'is-warning' : 'is-healthy'));
    }
    const hpVal = document.getElementById('hpValueText');
    const hpFill = document.getElementById('hpBarFill');
    if (hpVal) hpVal.textContent = state.hp + ' / ' + state.maxHp;
    if (hpFill) hpFill.style.width = hpPct + '%';

    // 詩氣 MP
    const mpPct = Math.round((state.mp / state.maxMp) * 100);
    const mpVal = document.getElementById('mpValueText');
    const mpFill = document.getElementById('mpBarFill');
    if (mpVal) mpVal.textContent = state.mp + ' / ' + state.maxMp;
    if (mpFill) mpFill.style.width = mpPct + '%';

    // 碎片與討伐進度
    const totalUnits = totalClues + totalMons;
    const donePct = Math.round(((clueCount + monCount) / totalUnits) * 100);
    const clueVal = document.getElementById('clueValueText');
    const clueFill = document.getElementById('clueBarFill');
    if (clueVal) clueVal.textContent = clueCount + '/' + totalClues + ' · ' + monCount + '/' + totalMons + '怪';
    if (clueFill) clueFill.style.width = donePct + '%';

    const healBtn = document.getElementById('quickHealBtn');
    if (healBtn) {
      healBtn.textContent = '🍙 飯糰 (' + (state.items.jishu_riceball || 0) + ')';
      healBtn.disabled = (state.items.jishu_riceball || 0) <= 0 || state.hp >= state.maxHp;
    }

    const promptEl = document.getElementById('nearbyPromptText');
    if (promptEl) {
      const nearby = findNearbyTarget();
      if (nearby && nearby.type === 'monster') {
        const m = (state.data.monsters || []).find(function (x) { return x.id === nearby.target.monsterId; });
        const missing = getMissingMonsterClues(nearby.target.monsterId);
        if (missing.length > 0) {
          promptEl.textContent = '🔒 尚缺 ' + missing.length + ' 枚詩意碎片！找齊後才能挑戰「' + (m ? m.name : '怪物') + '」！';
        } else {
          promptEl.textContent = '⚔️ 附近出現「' + (m ? m.name : '怪物') + '」！按 A 鍵開戰！';
        }
      } else if (nearby && nearby.type === 'interactable') {
        promptEl.textContent = '✨ 附近可調查「' + nearby.target.name + '」！按 A 鍵對話／查看！';
      } else if (state.monstersDefeated[state.chapter === 2 ? 'boss_jiangcun' : 'boss_chrysanthemum'] && state.status !== 'cleared') {
        promptEl.textContent = state.chapter === 2
          ? '🏡 知足心魔已擊敗！快往涼亭找「江村家人與老友」團聚通關！'
          : '🏡 重陽菊花精已擊敗！快往東北方找「老友（故人）」對話通關！';
      } else {
        promptEl.textContent = '🧭 在「' + z.name + '」探索閃光點，收集詩意碎片後挑戰怪物！';
      }
    }
  }

  function collectLocalRoomCodes() {
    const set = {};
    if (state.roomCode) set[state.roomCode] = true;
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k.indexOf(LOCAL_ROOM_PREFIX) === 0) {
          const code = sanitizeRoomCode(k.slice(LOCAL_ROOM_PREFIX.length));
          if (code) set[code] = true;
        }
      }
    } catch (_err) {}
    return Object.keys(set);
  }

  function sortRoomCodes(list) {
    const uniq = {};
    (list || []).forEach(function (r) {
      const s = sanitizeRoomCode(r);
      if (s) uniq[s] = true;
    });
    return Object.keys(uniq).sort(function (a, b) {
      const na = /^\d+$/.test(a);
      const nb = /^\d+$/.test(b);
      if (na && nb) return Number(a) - Number(b);
      if (na !== nb) return na ? -1 : 1;
      return a.localeCompare(b, 'zh-Hant');
    });
  }

  function buildExistingRoomsChipsHtml() {
    const rooms = sortRoomCodes((state.availableRooms || []).concat([state.roomCode]));
    if (!rooms.length && state.roomsLoading) {
      return '<span style="font-size:0.82rem;color:rgba(248,246,238,0.68);">讀取雲端房號中…</span>';
    }
    return rooms.map(function (rc) {
      const isCur = rc === state.roomCode;
      return '<button type="button" class="dq-btn codex-partner-btn' + (isCur ? ' is-active' : '') + '" data-quick-room="' + escapeHtml(rc) + '" style="min-height:34px;padding:4px 11px;font-size:0.84rem;">' + escapeHtml(rc) + (isCur ? ' ✓' : '') + '</button>';
    }).join('') + (state.roomsLoading ? '<span style="font-size:0.8rem;color:rgba(248,246,238,0.62);">更新中…</span>' : '');
  }

  function loadAvailableRooms() {
    state.availableRooms = sortRoomCodes((state.availableRooms || []).concat(collectLocalRoomCodes()));
    if (typeof fetch !== 'function') return;
    state.roomsLoading = true;
    fetch(FIREBASE_CONFIG.databaseURL + '/' + RTDB_BASE + '.json?shallow=true')
      .then(function (resp) { return resp.ok ? resp.json() : null; })
      .then(function (data) {
        state.roomsLoading = false;
        const remoteKeys = (data && typeof data === 'object') ? Object.keys(data) : [];
        state.availableRooms = sortRoomCodes((state.availableRooms || []).concat(remoteKeys).concat(collectLocalRoomCodes()));
        if (state.modalType === 'teacher') {
          const bar = document.getElementById('existingRoomsBarChips');
          const dl = document.getElementById('existingRoomsList');
          if (bar) {
            bar.innerHTML = buildExistingRoomsChipsHtml();
            if (dl) {
              dl.innerHTML = state.availableRooms.map(function (rc) {
                return '<option value="' + escapeHtml(rc) + '"></option>';
              }).join('');
            }
          } else {
            renderModal();
          }
        }
      })
      .catch(function () {
        state.roomsLoading = false;
      });
  }

  /* ---------- 《詩集筆記》圖鑑 / 教師速度榜 / QR / 通關彈窗 ---------- */
  function openModal(type, initialTab) {
    if (typeof state.resetAnalog === 'function') state.resetAnalog();
    if (type === 'notebook') {
      pauseQuizTimer();
      if (initialTab) state.notebookTab = initialTab;
    }
    if (type === 'teacher') {
      state.resetConfirmOpen = false;
      loadAvailableRooms();
    }
    state.modalType = type;
    renderModal();
  }

  function closeModal() {
    state.resetConfirmOpen = false;
    state.modalType = null;
    const backdrop = document.getElementById('modalBackdrop');
    if (backdrop) backdrop.classList.add('hidden');
    resumeQuizTimer();
  }

  function getSortedPlayersList() {
    const ctrlReset = Number(state.roomControl.resetVersion || 0);
    const list = Object.values(state.remotePlayers || {}).filter(function (p) {
      return p && typeof p === 'object' && Number(p.resetVersion || 0) >= ctrlReset;
    });
    return list.sort(function (a, b) {
      const aCh = Number(a.chapter || 1);
      const bCh = Number(b.chapter || 1);
      const aFull = (aCh === 2 && a.status === 'cleared') ? 1 : 0;
      const bFull = (bCh === 2 && b.status === 'cleared') ? 1 : 0;
      if (bFull !== aFull) return bFull - aFull;
      if (aFull === 1) {
        if (Number(a.elapsedSec || 0) !== Number(b.elapsedSec || 0)) {
          return Number(a.elapsedSec || 0) - Number(b.elapsedSec || 0);
        }
        return Number(b.score || 0) - Number(a.score || 0);
      }
      if (bCh !== aCh) return bCh - aCh;
      const aCleared = a.status === 'cleared' ? 1 : 0;
      const bCleared = b.status === 'cleared' ? 1 : 0;
      if (bCleared !== aCleared) return bCleared - aCleared;
      const aProg = Number(a.cluesFound || 0) + Number(a.monstersDefeated || 0);
      const bProg = Number(b.cluesFound || 0) + Number(b.monstersDefeated || 0);
      if (bProg !== aProg) return bProg - aProg;
      return Number(b.score || 0) - Number(a.score || 0);
    });
  }

  function renderModal() {
    const backdrop = document.getElementById('modalBackdrop');
    const dialog = document.getElementById('modalDialog');
    const content = document.getElementById('modalContent');
    if (!backdrop || !dialog || !content || !state.modalType) return;

    dialog.classList.remove('notebook-modal', 'teacher-modal', 'qr-modal', 'victory-modal');

    if (state.modalType === 'notebook') {
      dialog.classList.add('notebook-modal');
      const tab = state.notebookTab;
      const clues = state.data.clues || [];
      const readings = (state.data.meta && state.data.meta.ancientReadings) || [];
      const wsNotes = (state.data.meta && state.data.meta.worksheetNotes) || null;
      const unlockedCount = clues.filter(function (c) { return !!state.cluesFound[c.id]; }).length;
      const isCh2 = state.chapter === 2;

      let tabBody = '';
      if (tab === 'poem') {
        const lines = (state.data.ending && state.data.ending.fullPoem && state.data.ending.fullPoem.lines) || [];
        tabBody = '<div class="poem-progress-lines">' +
          clues.map(function (c) {
            const ok = !!state.cluesFound[c.id];
            return '<div class="poem-progress-line' + (ok ? ' is-discovered' : ' is-locked') + '">' +
              (ok
                ? '✅ ' + formatAncientHtml(c.verseWithPronunciation) + '<div style="font-family:var(--font-sans);font-size:0.86rem;font-weight:600;margin-top:4px;">' + formatAncientHtml(c.notebookNote) + '</div>'
                : '🔒 尚未解鎖（請前往「' + escapeHtml(c.zone) + '」調查：' + escapeHtml(c.npcOrObjectName) + '）') +
            '</div>';
          }).join('') +
        '</div>' +
        (state.status === 'cleared' && lines.length > 0
          ? '<div class="dq-window" style="padding:12px 14px;border-color:var(--dq-gold);"><strong>🏡 全詩通關總覽：</strong>' + lines.map(function (l) { return '<div>' + formatAncientHtml(l.annotated) + ' — ' + escapeHtml(l.translation) + '</div>'; }).join('') + '</div>'
          : '');
      } else if (tab === 'clues') {
        tabBody = '<div class="clue-grid">' +
          clues.map(function (c) {
            const ok = !!state.cluesFound[c.id];
            return '<div class="clue-card' + (ok ? ' is-unlocked' : ' is-locked') + '">' +
              '<div class="clue-title">' + (ok ? escapeHtml(c.title) : '🔒 碎片 #' + c.order) + '</div>' +
              (ok
                ? '<div style="font-family:var(--font-serif);font-weight:700;margin-bottom:4px;">' + formatAncientHtml(c.verseWithPronunciation) + '</div><div style="font-size:0.86rem;white-space:pre-line;">' + formatAncientHtml(c.notebookNote) + '</div>'
                : '<div style="font-size:0.88rem;">地點：' + escapeHtml(c.zone) + '<br>提示：尋找「' + escapeHtml(c.npcOrObjectName) + '」</div>') +
            '</div>';
          }).join('') +
        '</div>';
      } else if (tab === 'readings') {
        tabBody = '<div class="clue-grid">' +
          readings.map(function (r) {
            return '<div class="clue-card is-unlocked">' +
              '<div class="clue-title"><span class="ancient-ruby">' + escapeHtml(r.word) + ' <span class="zhuyin-tag">' + escapeHtml(r.zhuyin) + '</span></span></div>' +
              '<div style="font-weight:700;margin-bottom:4px;">' + formatAncientHtml(r.verseSnippet) + '</div>' +
              '<div style="font-size:0.88rem;">' + formatAncientHtml(r.note) + '</div>' +
            '</div>';
          }).join('') +
        '</div>';
      } else if (tab === 'worksheet' && wsNotes) {
        tabBody = '<div class="dq-window" style="padding:10px 12px;margin-bottom:10px;border-color:var(--dq-gold);">' +
          '<div style="font-weight:800;color:var(--dq-gold-bright);margin-bottom:4px;">' + escapeHtml(wsNotes.title || '習作註釋與語譯') + '</div>' +
          '<div style="font-size:0.86rem;margin-bottom:4px;">' + escapeHtml(wsNotes.authorInfo || '') + '</div>' +
          '<div style="font-size:0.86rem;color:var(--dq-gold-bright);">' + escapeHtml(wsNotes.genreInfo || '') + '</div>' +
        '</div>' +
        '<div class="poem-progress-lines">' +
          (wsNotes.lines || []).map(function (l) {
            return '<div class="poem-progress-line is-discovered">' +
              '<div style="font-weight:800;">[' + escapeHtml(l.couplet) + '] ' + formatAncientHtml(l.annotated) + '</div>' +
              '<div style="font-family:var(--font-sans);font-size:0.86rem;color:#3E4D59;margin-top:2px;">語譯：' + escapeHtml(l.translation) + '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
        '<div class="clue-grid">' +
          (wsNotes.annotations || []).map(function (a) {
            return '<div class="clue-card is-unlocked">' +
              '<div class="clue-title"><span class="ancient-ruby">' + escapeHtml(a.word) + ' <span class="zhuyin-tag">' + escapeHtml(a.reading) + '</span></span></div>' +
              '<div style="font-size:0.88rem;">' + escapeHtml(a.meaning) + '</div>' +
            '</div>';
          }).join('') +
        '</div>';
      } else if (tab === 'codex') {
        const monsters = (state.data && state.data.monsters) || [];
        const curPartner = getActiveSummonPartner();
        const partnerLabel = curPartner ? (curPartner.name + (curPartner.isMonster ? '（助戰詩靈）' : '（召喚導師）')) : (getActiveHeroName() + '親自上陣');

        tabBody = '<div class="codex-partner-bar">' +
          '<div>✨ 目前出戰夥伴：<strong>' + escapeHtml(partnerLabel) + '</strong></div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="dq-btn codex-partner-btn' + (state.summonPartnerId === 'self' ? ' is-active' : '') + '" data-set-partner="self">🚶 主角親自上陣</button>' +
            (state.heroId !== 'zhen' ? '<button type="button" class="dq-btn codex-partner-btn' + (state.summonPartnerId === 'zhen' ? ' is-active' : '') + '" data-set-partner="zhen">👑 召喚朕老師</button>' : '') +
          '</div>' +
        '</div>' +
        '<div class="codex-grid">' +
          monsters.map(function (m) {
            const captured = !!state.monstersDefeated[m.id];
            const thumb = getMonsterThumbSrc(m);
            const qs = m.questions || [];
            const isOpen = state.codexOpenId === m.id;
            const isPartner = state.summonPartnerId === m.id;

            let reviewHtml = '';
            if (captured && isOpen) {
              reviewHtml = '<div class="codex-review-panel">' +
                qs.map(function (q, idx) {
                  const ansOpt = (q.options || []).find(function (o) { return o.id === q.answer; });
                  const missed = !!state.wrongQIds[q.id];
                  return '<div class="codex-q-item' + (missed ? ' is-missed' : '') + '">' +
                    '<div style="font-weight:700;margin-bottom:4px;">' + (missed ? '<span class="codex-missed-tag">⚠ 曾答錯</span> ' : '') + 'Q' + (idx + 1) + '：' + formatAncientHtml(q.question) + '</div>' +
                    '<div style="color:var(--dq-success);font-weight:700;margin-bottom:3px;">✅ 正解：' + formatAncientHtml(ansOpt ? ansOpt.text : q.answer) + '</div>' +
                    '<div style="font-size:0.84rem;opacity:0.9;">解析：' + formatAncientHtml(q.explanation) + '</div>' +
                  '</div>';
                }).join('') +
              '</div>';
            }

            return '<div class="codex-card ' + (captured ? 'is-captured' : 'is-locked') + '">' +
              '<div class="codex-card-head">' +
                '<div class="codex-thumb-box">' +
                  (thumb ? '<img class="' + (captured ? '' : 'is-silhouette') + '" src="' + escapeHtml(thumb) + '" alt="" style="width:54px;height:54px;object-fit:contain;">' : '👾') +
                '</div>' +
                '<div class="codex-card-meta">' +
                  '<div class="codex-title">' + (captured ? escapeHtml(m.name) : '？？？未收服詩靈') + '</div>' +
                  '<div class="codex-zone">出沒：' + escapeHtml(m.zone || '未知區域') + '</div>' +
                  '<span class="codex-status-badge">' + (captured ? '✅ 已收服（可複習 ' + qs.length + ' 題）' : '🔒 擊敗後解鎖圖鑑') + '</span>' +
                '</div>' +
              '</div>' +
              (captured
                ? '<div class="codex-actions">' +
                    '<button type="button" class="dq-btn" data-codex-toggle="' + escapeHtml(m.id) + '">' + (isOpen ? '▲ 收合題庫' : '📖 重溫原題 (' + qs.length + ')') + '</button>' +
                    '<button type="button" class="dq-btn codex-partner-btn' + (isPartner ? ' is-active' : '') + '" data-set-partner="' + escapeHtml(m.id) + '">' + (isPartner ? '★ 目前出戰' : '⚔️ 設為出戰夥伴') + '</button>' +
                  '</div>' + reviewHtml
                : '') +
            '</div>';
          }).join('') +
        '</div>';
      }

      content.innerHTML = '<div class="modal-header">' +
        '<h2 style="margin:0;font-family:var(--font-serif);color:var(--dq-gold-bright);">📜 ' + (isCh2 ? '杜甫《江村》筆記' : '孟浩然《詩集筆記》') + '（已收錄 ' + unlockedCount + ' / ' + clues.length + '）</h2>' +
        '<button type="button" class="dq-btn" id="closeModalBtn">✕ 關閉</button>' +
      '</div>' +
      '<div class="notebook-tabs">' +
        '<button type="button" class="dq-btn notebook-tab-btn' + (tab === 'poem' ? ' is-active' : '') + '" data-nb-tab="poem">📖 詩句解鎖進度</button>' +
        '<button type="button" class="dq-btn notebook-tab-btn' + (tab === 'clues' ? ' is-active' : '') + '" data-nb-tab="clues">🧩 ' + clues.length + ' 枚詩意碎片</button>' +
        '<button type="button" class="dq-btn notebook-tab-btn' + (tab === 'readings' ? ' is-active' : '') + '" data-nb-tab="readings">🔊 古音辭典</button>' +
        '<button type="button" class="dq-btn notebook-tab-btn' + (tab === 'codex' ? ' is-active' : '') + '" data-nb-tab="codex">👾 詩靈圖鑑</button>' +
        (wsNotes ? '<button type="button" class="dq-btn notebook-tab-btn' + (tab === 'worksheet' ? ' is-active' : '') + '" data-nb-tab="worksheet">📖 習作註釋與語譯</button>' : '') +
      '</div>' +
      tabBody;
    } else if (state.modalType === 'teacher') {
      dialog.classList.add('teacher-modal');
      const players = getSortedPlayersList();
      const clearedCount = players.filter(function (p) { return Number(p.chapter || 1) === 2 && p.status === 'cleared'; }).length;
      const avgSec = clearedCount > 0
        ? Math.round(players.filter(function (p) { return Number(p.chapter || 1) === 2 && p.status === 'cleared'; }).reduce(function (s, p) { return s + Number(p.elapsedSec || 0); }, 0) / clearedCount)
        : 0;

      const speedRowsHtml = players.length > 0
        ? players.map(function (p, idx) {
            const rank = idx + 1;
            const pCh = Number(p.chapter || 1);
            const isFullCleared = pCh === 2 && p.status === 'cleared';
            const stageTag = isFullCleared ? '🏆 兩關全破' : (pCh === 2 ? '⛵ 第2關《江村》' : (p.status === 'cleared' ? '✅ 第1關破關' : '🌿 第1關'));
            const maxClues = pCh === 2 ? 4 : 8;
            const maxMons = pCh === 2 ? 3 : 5;
            const rowCls = 'speedrun-row' + (isFullCleared && rank <= 3 ? ' rank-' + rank : '');
            return '<div class="' + rowCls + '">' +
              '<div style="display:flex;align-items:center;gap:10px;">' +
                '<span class="medal-badge">' + (isFullCleared ? ('#' + rank) : ('第' + pCh + '關')) + '</span>' +
                '<div>' +
                  '<div style="font-weight:800;">' + escapeHtml(p.seatOrGroup || '勇者') + (p.name ? ' · ' + escapeHtml(p.name) : '') + ' <span style="font-size:0.8rem;color:var(--dq-gold-bright);">' + stageTag + '</span></div>' +
                  '<div style="font-size:0.84rem;color:rgba(248,246,238,0.75);">📍 ' + escapeHtml(p.zone || '探索中') + ' ｜ 碎片 ' + Number(p.cluesFound || 0) + '/' + maxClues + ' ｜ 怪物 ' + Number(p.monstersDefeated || 0) + '/' + maxMons + ' ｜ ' + Number(p.score || 0) + '分' + (p.stage1Sec ? (' ｜ 第1關 ' + formatTime(p.stage1Sec)) : '') + '</div>' +
                '</div>' +
              '</div>' +
              '<span class="time-badge">' + (isFullCleared ? ('🏁 ' + formatTime(p.elapsedSec)) : ('⏱ ' + formatTime(p.elapsedSec))) + '</span>' +
            '</div>';
          }).join('')
        : '<div style="padding:16px;text-align:center;color:rgba(248,246,238,0.7);">房號 ' + escapeHtml(state.roomCode) + ' 尚無冒險者登入紀錄。</div>';

      const cardsHtml = players.map(function (p) {
        const pCh = Number(p.chapter || 1);
        const maxClues = pCh === 2 ? 4 : 8;
        const maxMons = pCh === 2 ? 3 : 5;
        const cls = 'player-status-card ' + (p.status === 'cleared' ? 'is-finished' : 'is-online');
        return '<div class="' + cls + '">' +
          '<div style="font-weight:800;color:var(--dq-gold-bright);">' + escapeHtml(p.seatOrGroup || '') + ' ' + escapeHtml(p.name || '') + ' (第' + pCh + '關)</div>' +
          '<div style="font-size:0.84rem;margin:3px 0;">' + (p.status === 'cleared' ? '🏆 已通關：' + formatTime(p.elapsedSec) : '⏱ 已耗時：' + formatTime(p.elapsedSec)) + '</div>' +
          '<div style="font-size:0.82rem;color:rgba(248,246,238,0.78);">碎片 ' + Number(p.cluesFound || 0) + '/' + maxClues + ' · 討伐 ' + Number(p.monstersDefeated || 0) + '/' + maxMons + ' · ' + Number(p.score || 0) + '分</div>' +
        '</div>';
      }).join('');

      const resetBtnHtml = state.isTeacherMode
        ? '<button type="button" class="dq-btn dq-btn-danger" id="resetRpgRoomBtn" style="min-height:44px;">🗑️ 重置房間</button>'
        : '';

      const resetConfirmHtml = (state.isTeacherMode && state.resetConfirmOpen)
        ? '<div id="resetConfirmBox" style="margin-bottom:14px;padding:12px 14px;border-radius:10px;border:2px solid #EF4444;background:rgba(127,29,29,0.45);display:flex;flex-direction:column;gap:8px;">' +
            '<div style="font-weight:800;color:#FCA5A5;">⚠️ 二次確認：確定要清空房號「' + escapeHtml(state.roomCode) + '」全班所有學生的進度與速度榜嗎？</div>' +
            '<div style="font-size:0.86rem;color:rgba(248,246,238,0.88);">為防止誤觸導致全班彈回起點，請輸入「目前房間號碼（' + escapeHtml(state.roomCode) + '）」作為教師確認密碼：</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
              '<input id="resetConfirmPinInput" class="dq-input" style="width:160px;min-height:40px;" type="text" maxlength="20" autocomplete="off" placeholder="輸入房號 ' + escapeHtml(state.roomCode) + '">' +
              '<button type="button" class="dq-btn dq-btn-danger" id="confirmResetRpgRoomBtn" style="min-height:40px;">⚠️ 確認清空全班紀錄</button>' +
              '<button type="button" class="dq-btn" id="cancelResetRpgRoomBtn" style="min-height:40px;">取消</button>' +
            '</div>' +
          '</div>'
        : '';

      const roomOptionsHtml = sortRoomCodes((state.availableRooms || []).concat([state.roomCode])).map(function (rc) {
        return '<option value="' + escapeHtml(rc) + '"></option>';
      }).join('');

      content.innerHTML = '<div class="modal-header">' +
        '<div>' +
          '<h2 style="margin:0;font-family:var(--font-serif);color:var(--dq-gold-bright);">👩‍🏫 教師即時戰況與破關速度榜（房號 ' + escapeHtml(state.roomCode) + '）</h2>' +
          '<div style="font-size:0.88rem;color:rgba(248,246,238,0.78);">在線／總人數：' + players.length + ' ｜ 已破關：' + clearedCount + ' ｜ 平均破關時間：' + (clearedCount > 0 ? formatTime(avgSec) : '--:--') + '</div>' +
        '</div>' +
        '<button type="button" class="dq-btn" id="closeModalBtn">✕ 關閉</button>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
        '<input id="teacherRoomInput" list="existingRoomsList" class="dq-input" style="width:120px;min-height:44px;" value="' + escapeHtml(state.roomCode) + '">' +
        '<datalist id="existingRoomsList">' + roomOptionsHtml + '</datalist>' +
        '<button type="button" class="dq-btn" id="teacherSwitchRoomBtn" style="min-height:44px;">切換房號</button>' +
        '<button type="button" class="dq-btn dq-btn-primary" id="openQrFromTeacherBtn" style="min-height:44px;">📱 投影 QR Code</button>' +
        '<button type="button" class="dq-btn dq-btn-gold" id="exportRpgCsvBtn" style="min-height:44px;">📥 匯出破關速度 CSV</button>' +
        resetBtnHtml +
      '</div>' +
      '<div id="existingRoomsBar" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:14px;padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.52);border:1px solid rgba(246,210,101,0.35);">' +
        '<span style="font-size:0.86rem;font-weight:800;color:var(--dq-gold-bright);">🏫 現有房號：</span>' +
        '<div id="existingRoomsBarChips" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' + buildExistingRoomsChipsHtml() + '</div>' +
      '</div>' +
      resetConfirmHtml +
      '<h3 style="margin:0 0 8px;color:var(--dq-gold-bright);">🏆 破關速度即時排行榜（越快通關名次越前）</h3>' +
      '<div class="speedrun-table">' + speedRowsHtml + '</div>' +
      (players.length > 0 ? '<h3 style="margin:12px 0 8px;">👥 所有冒險者即時進度</h3><div class="player-status-grid">' + cardsHtml + '</div>' : '');
    } else if (state.modalType === 'qr') {
      dialog.classList.add('qr-modal');
      const joinUrl = buildJoinUrl();
      content.innerHTML = '<div class="modal-header">' +
        '<h2 style="margin:0;font-family:var(--font-serif);color:var(--dq-gold-bright);">📱 掃碼加入《田園詩勇者傳》</h2>' +
        '<button type="button" class="dq-btn" id="closeModalBtn">✕</button>' +
      '</div>' +
      '<p style="margin:0;">請使用 iPad 相機掃描下方 QR Code，或輸入教室代碼：</p>' +
      '<div class="room-code-display">房號：' + escapeHtml(state.roomCode) + '</div>' +
      '<div class="qr-box">' + generateQrSvgHtml(joinUrl) + '</div>' +
      '<div style="word-break:break-all;font-size:0.82rem;color:rgba(248,246,238,0.7);margin-bottom:12px;">' + escapeHtml(joinUrl) + '</div>' +
      '<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">' +
        '<button type="button" class="dq-btn dq-btn-primary" id="copyJoinUrlBtn">📋 複製加入網址</button>' +
        '<button type="button" class="dq-btn" id="backToTeacherFromQrBtn">← 返回教師速度榜</button>' +
      '</div>';
    } else if (state.modalType === 'victory') {
      dialog.classList.add('notebook-modal', 'victory-modal');
      const ranks = (state.data.ending && state.data.ending.speedRanks) || [];
      const rankObj = ranks.find(function (r) { return state.elapsedSec <= r.maxSeconds; }) || ranks[ranks.length - 1] || { rankTitle: '🌟 詩意勇者', comment: '成功破關！' };
      const fullLines = (state.data.ending && state.data.ending.fullPoem && state.data.ending.fullPoem.lines) || [];
      const compSummary = (state.data.ending && state.data.ending.comparisonSummary) || [];
      const players = getSortedPlayersList();
      const myRank = players.findIndex(function (p) { return p.playerId === state.clientId; }) + 1;
      const isGrandClear = state.chapter === 2;
      const heroLabel = escapeHtml(state.seatOrGroup || '勇者') + (state.playerName ? ' · ' + escapeHtml(state.playerName) : '');
      const clearTimeStr = formatTime(state.elapsedSec);
      const trophySvg = buildVictoryTrophySvg(isGrandClear, myRank);
      const activeHeroKey = getActiveHeroKey();
      const activeHeroSrc = getActiveHeroPortraitSrc();
      const heroVictoryAlt = activeHeroKey === 'zhen' ? '朕老師唐風像素勇者' : (activeHeroKey === 'dufu' ? '杜甫勇者立繪' : '孟浩然勇者立繪');
      const heroVictoryImg = '<img src="' + activeHeroSrc + '" alt="' + heroVictoryAlt + '" class="victory-hero-portrait">';

      if (state.chapter === 1) {
        content.innerHTML = '<div class="modal-header">' +
          '<h2 style="margin:0;font-family:var(--font-serif);color:var(--dq-gold-bright);">🎉 第一大關破關！《過故人莊》凱旋</h2>' +
          '<button type="button" class="dq-btn" id="closeModalBtn">繼續逛地圖</button>' +
        '</div>' +
        '<div class="victory-hero-card">' +
          '<div class="victory-seal-mini" aria-hidden="true">朕<br>製</div>' +
          '<div class="victory-trophy-stage">' + heroVictoryImg + trophySvg + '</div>' +
          '<div class="victory-player-banner">🎖️ 勇者：' + heroLabel + '</div>' +
          '<div class="victory-rank-title">' + escapeHtml(rankObj.rankTitle) + '</div>' +
          '<div class="victory-time-box">' +
            '<span class="victory-time-label">🏁 第一大關破關時間</span>' +
            '<span class="victory-time-digits">' + clearTimeStr + '</span>' +
          '</div>' +
          '<div class="victory-metrics-row">' +
            '<span class="zone-pill">⭐ 第 1 關得分：' + computeScore() + ' / 100 分</span>' +
            (myRank > 0 ? '<span class="zone-pill">🥇 速度榜第 ' + myRank + ' 名</span>' : '') +
          '</div>' +
          '<p style="margin:2px 0 4px;font-size:0.92rem;color:rgba(248,246,238,0.9);">' + escapeHtml(rankObj.comment) + '</p>' +
          '<div class="victory-actions-row">' +
            '<button type="button" class="dq-btn dq-btn-primary" id="enterChapter2Btn" style="font-size:1.05rem;padding:12px 20px;">⛵ 勇闖第二大關：杜甫《江村》</button>' +
            '<button type="button" class="dq-btn dq-btn-gold" id="openTeacherBtnFromVictory">👩‍🏫 全班速度榜</button>' +
            '<button type="button" class="dq-btn" id="downloadVictoryCardBtn">📥 下載獎盃戰績圖</button>' +
          '</div>' +
        '</div>' +
        '<h3 style="margin:0 0 8px;color:var(--dq-gold-bright);">📜 《過故人莊》全詩與古音總複習</h3>' +
        '<div class="poem-progress-lines">' +
          fullLines.map(function (l) {
            return '<div class="poem-progress-line is-discovered">' +
              '<div>' + formatAncientHtml(l.annotated) + '</div>' +
              '<div style="font-family:var(--font-sans);font-size:0.86rem;font-weight:600;color:#43505C;">' + escapeHtml(l.translation) + '</div>' +
            '</div>';
          }).join('') +
        '</div>';
      } else {
        content.innerHTML = '<div class="modal-header">' +
          '<h2 style="margin:0;font-family:var(--font-serif);color:var(--dq-gold-bright);">🏆 ' + escapeHtml((state.data.ending && state.data.ending.title) || '雙律全破：田園詩勇者最高榮譽！') + '</h2>' +
          '<button type="button" class="dq-btn" id="closeModalBtn">繼續逛地圖</button>' +
        '</div>' +
        '<div class="victory-hero-card">' +
          '<div class="victory-seal-mini" aria-hidden="true">朕<br>製</div>' +
          '<div class="victory-trophy-stage">' + heroVictoryImg + trophySvg + '</div>' +
          '<div class="victory-player-banner">👑 勇者：' + heroLabel + '</div>' +
          '<div class="victory-rank-title">' + escapeHtml(rankObj.rankTitle) + '</div>' +
          '<div class="victory-time-box">' +
            '<span class="victory-time-label">🏁 最終破關總時間</span>' +
            '<span class="victory-time-digits">' + clearTimeStr + '</span>' +
          '</div>' +
          '<div class="victory-metrics-row">' +
            (state.stage1ElapsedSec > 0 ? '<span class="zone-pill">🌿 第 1 關：' + formatTime(state.stage1ElapsedSec) + '</span>' : '') +
            '<span class="zone-pill">⛵ 第 2 關：' + formatTime(state.stage2ElapsedSec || state.elapsedSec) + '</span>' +
            '<span class="zone-pill">⭐ 得分：' + computeScore() + ' / 100 分</span>' +
            (myRank > 0 ? '<span class="zone-pill">🥇 雙關速度榜第 ' + myRank + ' 名</span>' : '') +
          '</div>' +
          '<p style="margin:2px 0 4px;font-size:0.92rem;color:rgba(248,246,238,0.9);">' + escapeHtml(rankObj.comment) + '</p>' +
          '<div class="victory-actions-row">' +
            '<button type="button" class="dq-btn dq-btn-gold" id="openTeacherBtnFromVictory">👩‍🏫 查看全班雙關速度榜</button>' +
            '<button type="button" class="dq-btn dq-btn-primary" id="downloadVictoryCardBtn">📥 下載冠軍獎盃戰績圖</button>' +
          '</div>' +
        '</div>' +
        '<h3 style="margin:0 0 8px;color:var(--dq-gold-bright);">📊 《過故人莊》×《江村》雙律比較總表</h3>' +
        '<div class="poem-progress-lines">' +
          compSummary.map(function (row) {
            return '<div class="poem-progress-line is-discovered">' +
              '<div style="font-weight:800;color:#14525C;">【' + escapeHtml(row.item) + '】</div>' +
              '<div style="font-family:var(--font-sans);font-size:0.86rem;">🌿 ' + escapeHtml(row.poem1) + '</div>' +
              '<div style="font-family:var(--font-sans);font-size:0.86rem;">⛵ ' + escapeHtml(row.poem2) + '</div>' +
            '</div>';
          }).join('') +
        '</div>';
      }
    }

    backdrop.classList.remove('hidden');
  }

  function buildVictoryTrophySvg(isGrandClear, rankNum) {
    const plaqueText = isGrandClear ? (rankNum > 0 ? ('第 ' + rankNum + ' 名') : '雙律全破') : 'CH.1 CLEAR';
    const gemColor = isGrandClear ? '#22D3EE' : '#F43F5E';
    const wingVisible = isGrandClear
      ? '<path d="M52,58 C34,42 18,32 10,22 C20,38 30,48 44,56 C24,48 12,42 6,36 C18,52 34,60 52,62 Z" fill="#FF4D79" opacity="0.9"/>' +
        '<path d="M108,58 C126,42 142,32 150,22 C140,38 130,48 116,56 C136,48 148,42 154,36 C142,52 126,60 108,62 Z" fill="#22B8CF" opacity="0.9"/>'
      : '';
    return '<svg class="victory-trophy-svg" viewBox="0 0 160 150" role="img" aria-label="破關榮耀獎盃">' +
      '<defs>' +
        '<linearGradient id="trophyGold" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="#FFFBEB"/>' +
          '<stop offset="32%" stop-color="#F6D265"/>' +
          '<stop offset="70%" stop-color="#D99B26"/>' +
          '<stop offset="100%" stop-color="#8F5B10"/>' +
        '</linearGradient>' +
        '<linearGradient id="trophyShade" x1="0%" y1="0%" x2="100%" y2="0%">' +
          '<stop offset="0%" stop-color="#FDE68A"/>' +
          '<stop offset="50%" stop-color="#D99B26"/>' +
          '<stop offset="100%" stop-color="#78350F"/>' +
        '</linearGradient>' +
      '</defs>' +
      wingVisible +
      '<!-- 獎盃雙耳握把 -->' +
      '<path d="M48,34 C28,34 24,58 38,68 C44,72 52,72 56,68" fill="none" stroke="url(#trophyGold)" stroke-width="6.5" stroke-linecap="round"/>' +
      '<path d="M112,34 C132,34 136,58 122,68 C116,72 108,72 104,68" fill="none" stroke="url(#trophyGold)" stroke-width="6.5" stroke-linecap="round"/>' +
      '<!-- 獎盃主杯體與頂冠 -->' +
      '<path d="M46,24 L114,24 L108,64 C105,82 94,92 80,94 C66,92 55,82 52,64 Z" fill="url(#trophyGold)" stroke="#FFFBEB" stroke-width="2"/>' +
      '<ellipse cx="80" cy="24" rx="34" ry="7" fill="#FEF3C7" stroke="#B45309" stroke-width="1.8"/>' +
      '<ellipse cx="80" cy="24" rx="26" ry="4" fill="#92400E" opacity="0.55"/>' +
      '<!-- 高光弧線與中央寶石詩徽 -->' +
      '<path d="M56,36 C58,54 62,72 68,82" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.65"/>' +
      '<circle cx="80" cy="56" r="13" fill="#141923" stroke="#FFFBEB" stroke-width="2"/>' +
      '<circle cx="80" cy="56" r="9.5" fill="' + gemColor + '" opacity="0.85"/>' +
      '<text x="80" y="60.5" text-anchor="middle" font-family="\'Noto Serif TC\', serif" font-weight="900" font-size="11.5" fill="#FFFFFF">詩</text>' +
      '<!-- 盃柱與階梯底座 -->' +
      '<rect x="73" y="92" width="14" height="18" rx="3" fill="url(#trophyShade)"/>' +
      '<ellipse cx="80" cy="110" rx="20" ry="5" fill="url(#trophyGold)"/>' +
      '<rect x="44" y="114" width="72" height="24" rx="4" fill="#1E293B" stroke="#F6D265" stroke-width="2"/>' +
      '<rect x="52" y="119" width="56" height="14" rx="2.5" fill="#D99B26"/>' +
      '<text x="80" y="129.5" text-anchor="middle" font-family="\'Noto Sans TC\', sans-serif" font-weight="900" font-size="9.5" fill="#141018">' + escapeHtml(plaqueText) + '</text>' +
      '<!-- 四角閃爍星芒 -->' +
      '<g class="victory-sparkle-star" fill="#FEF08A">' +
        '<polygon points="24,20 26,26 32,28 26,30 24,36 22,30 16,28 22,26"/>' +
        '<polygon points="136,16 138,21 143,23 138,25 136,30 134,25 129,23 134,21"/>' +
        '<polygon points="134,88 136,92 140,94 136,96 134,100 132,96 128,94 132,92"/>' +
      '</g>' +
    '</svg>';
  }

  function downloadVictoryTrophyPng() {
    try {
      const c = document.createElement('canvas');
      c.width = 800;
      c.height = 500;
      const g = c.getContext('2d');
      const bg = g.createRadialGradient(400, 180, 30, 400, 240, 460);
      bg.addColorStop(0, '#28364A');
      bg.addColorStop(1, '#0B0E14');
      g.fillStyle = bg;
      g.fillRect(0, 0, 800, 500);
      g.strokeStyle = '#F6D265';
      g.lineWidth = 6;
      g.strokeRect(18, 18, 764, 464);
      g.strokeStyle = 'rgba(248, 246, 238, 0.75)';
      g.lineWidth = 2;
      g.strokeRect(28, 28, 744, 444);

      g.textAlign = 'center';
      g.fillStyle = '#F6D265';
      g.font = 'bold 34px "Noto Serif TC", serif';
      g.fillText(state.chapter === 2 ? '🏆 田園詩勇者傳 I & II — 雙律全破獎盃 🏆' : '🎉 田園詩勇者傳 — 第一大關破關獎盃 🎉', 400, 92);

      const heroKey = getActiveHeroKey();
      const heroImgObj = state.hd.heroPortraits[heroKey];
      if (heroImgObj) {
        g.drawImage(heroImgObj, 148, 134, 150, 150);
      }

      // 簡易金盃繪製
      g.fillStyle = '#F6D265';
      g.beginPath();
      g.moveTo(370, 126); g.lineTo(490, 126); g.lineTo(476, 198);
      g.quadraticCurveTo(466, 236, 430, 242);
      g.quadraticCurveTo(394, 236, 384, 198);
      g.closePath(); g.fill();
      g.fillRect(418, 240, 24, 30);
      g.fillStyle = '#1E293B';
      g.fillRect(374, 270, 112, 30);
      g.strokeStyle = '#F6D265'; g.lineWidth = 3;
      g.strokeRect(374, 270, 112, 30);
      g.fillStyle = '#F6D265';
      g.font = 'bold 16px "Noto Sans TC", sans-serif';
      g.fillText('POEM CHAMPION', 430, 291);

      const heroStr = (state.seatOrGroup || '勇者') + (state.playerName ? ' · ' + state.playerName : '');
      g.fillStyle = '#FAF6EE';
      g.font = 'bold 26px "Noto Sans TC", sans-serif';
      g.fillText('勇者：' + heroStr, 400, 344);

      g.fillStyle = '#4CD97B';
      g.font = 'bold 42px monospace';
      g.fillText('🏁 破關時間：' + formatTime(state.elapsedSec), 400, 400);

      g.fillStyle = 'rgba(248,246,238,0.82)';
      g.font = 'bold 18px "Noto Sans TC", sans-serif';
      const detail = state.chapter === 2 && state.stage1ElapsedSec > 0
        ? ('第 1 關 ' + formatTime(state.stage1ElapsedSec) + '  |  第 2 關 ' + formatTime(state.stage2ElapsedSec) + '  |  得分 ' + computeScore() + ' / 100 分')
        : ('教室代碼 ' + state.roomCode + '  |  得分 ' + computeScore() + ' / 100 分');
      g.fillText(detail, 400, 440);

      // 朕製方章
      g.fillStyle = '#C9241B';
      g.fillRect(700, 396, 54, 54);
      g.strokeStyle = '#FAF6EE'; g.lineWidth = 2;
      g.strokeRect(700, 396, 54, 54);
      g.fillStyle = '#FAF6EE'; g.font = 'bold 20px "Noto Serif TC", serif';
      g.fillText('朕', 727, 420);
      g.fillText('製', 727, 443);

      const link = document.createElement('a');
      link.download = '田園詩勇者傳_破關獎盃_' + formatTime(state.elapsedSec).replace(':', 'm') + 's.png';
      link.href = c.toDataURL('image/png');
      link.click();
      showToast('📥 已下載破關獎盃戰績圖！');
    } catch (_err) {
      showToast('請直接截圖保存獎盃戰績！');
    }
  }

  function buildJoinUrl() {
    const url = new URL(window.location.href);
    url.searchParams.delete('mode');
    url.searchParams.set('room', state.roomCode);
    return url.toString();
  }

  function generateQrSvgHtml(text) {
    try {
      if (typeof qrcode === 'function') {
        const qr = qrcode(0, 'M');
        qr.addData(text);
        qr.make();
        const count = qr.getModuleCount();
        let rects = '';
        for (let r = 0; r < count; r += 1) {
          for (let c = 0; c < count; c += 1) {
            if (qr.isDark(r, c)) {
              rects += '<rect x="' + c + '" y="' + r + '" width="1" height="1" fill="#141018"/>';
            }
          }
        }
        return '<svg style="width:200px;height:200px;display:block;" viewBox="0 0 ' + count + ' ' + count + '" shape-rendering="crispEdges" role="img" aria-label="掃碼加入 QR Code">' +
          '<rect width="' + count + '" height="' + count + '" fill="#FFFFFF"/>' +
          rects +
        '</svg>';
      }
    } catch (_err) {}
    return '<div style="padding:16px;color:#141018;">請直接輸入房號 ' + escapeHtml(state.roomCode) + ' 加入</div>';
  }

  function exportSpeedrunCsv() {
    const players = getSortedPlayersList();
    const rows = [['名次', '組別/座號', '姓名/暱稱', '狀態', '破關用時(秒)', '破關用時(分:秒)', '詩意碎片(/8)', '討伐怪物(/5)', '得分(/100)']];
    players.forEach(function (p, idx) {
      rows.push([
        p.status === 'cleared' ? (idx + 1) : '進行中',
        p.seatOrGroup || '',
        p.name || '',
        p.status === 'cleared' ? '已通關' : '探索中',
        Number(p.elapsedSec || 0),
        formatTime(p.elapsedSec),
        Number(p.cluesFound || 0),
        Number(p.monstersDefeated || 0),
        Number(p.score || 0)
      ]);
    });
    const csv = '\uFEFF' + rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '過故人莊RPG_房號' + state.roomCode + '_破關速度榜.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('已匯出破關速度榜 CSV！');
  }

  /* ---------- Firebase RTDB + BroadcastChannel + localStorage 同步 ---------- */
  function readLocalRoomStore(roomCode) {
    try {
      const raw = localStorage.getItem(LOCAL_ROOM_PREFIX + roomCode);
      return raw ? JSON.parse(raw) : { players: {}, control: null };
    } catch (_err) {
      return { players: {}, control: null };
    }
  }

  function writeLocalRoomStore(roomCode, updater) {
    try {
      const current = readLocalRoomStore(roomCode);
      const next = updater(current) || current;
      localStorage.setItem(LOCAL_ROOM_PREFIX + roomCode, JSON.stringify(next));
    } catch (_err) {}
  }

  function buildPlayerPayload() {
    const z = getZoneInfo(state.px, state.py);
    const clueKeys = Object.keys(state.cluesFound).filter(function (k) { return !!state.cluesFound[k]; });
    const defKeys = Object.keys(state.monstersDefeated).filter(function (k) { return !!state.monstersDefeated[k]; });
    const s1 = state.chapter === 1 ? state.elapsedSec : Number(state.stage1ElapsedSec || 0);
    const s2 = state.chapter === 2 ? Math.max(0, state.elapsedSec - s1) : 0;
    return {
      playerId: state.clientId,
      seatOrGroup: state.seatOrGroup,
      name: state.playerName,
      heroId: state.heroId,
      chapter: state.chapter,
      stage1Sec: s1,
      stage2Sec: s2,
      zone: z.name,
      status: state.status,
      elapsedSec: state.elapsedSec,
      clearedAt: state.clearedAt,
      cluesFound: clueKeys.length,
      cluesList: clueKeys,
      monstersDefeated: defKeys.length,
      defeatedList: defKeys,
      score: computeScore(),
      hp: state.hp,
      resetVersion: state.localResetVersion,
      updatedAt: Date.now()
    };
  }

  function saveAndSyncPlayer() {
    if (!state.started) return;
    try {
      localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify({
        roomCode: state.roomCode,
        seatOrGroup: state.seatOrGroup,
        playerName: state.playerName,
        heroId: state.heroId,
        px: state.px,
        py: state.py,
        dir: state.dir,
        hp: state.hp,
        mp: state.mp,
        items: state.items,
        cluesFound: state.cluesFound,
        stelesRead: state.stelesRead,
        monstersDefeated: state.monstersDefeated,
        answeredQIds: state.answeredQIds,
        askedQIds: state.askedQIds,
        wrongQIds: state.wrongQIds,
        summonPartnerId: state.summonPartnerId,
        chapter: state.chapter,
        stage1ElapsedSec: state.stage1ElapsedSec,
        stage2ElapsedSec: state.stage2ElapsedSec,
        status: state.status,
        elapsedSec: state.elapsedSec,
        clearedAt: state.clearedAt,
        localResetVersion: state.localResetVersion
      }));
    } catch (_err) {}

    const payload = buildPlayerPayload();
    state.remotePlayers[state.clientId] = payload;
    writeLocalRoomStore(state.roomCode, function (store) {
      store.players = store.players || {};
      store.players[state.clientId] = payload;
      return store;
    });

    if (state.broadcastChannel) {
      try {
        state.broadcastChannel.postMessage({
          type: 'player_update',
          roomCode: state.roomCode,
          playerId: state.clientId,
          payload: payload
        });
      } catch (_err) {}
    }

    if (state.rtdbRoomRef) {
      state.rtdbRoomRef.child('players/' + state.clientId).set(payload).catch(function () {});
    }
  }

  function applyRemoteControl(ctrl) {
    if (!ctrl || typeof ctrl !== 'object') return;
    const incomingReset = Number(ctrl.resetVersion || 0);
    const prevReset = state.localResetVersion;
    state.roomControl = { resetVersion: incomingReset, updatedAt: Number(ctrl.updatedAt || 0) };

    if (incomingReset > prevReset && state.started) {
      state.localResetVersion = incomingReset;
      state.chapter = 1;
      state.data = window.DQ_POEM_RPG_DATA;
      document.body.classList.remove('theme-chapter-2');
      state.stage1ElapsedSec = 0;
      state.stage2ElapsedSec = 0;
      buildWorldMap();
      state.px = 6;
      state.py = 19;
      state.hp = 100;
      state.mp = 30;
      state.items = { jishu_riceball: 2, bamboo_pouch: 2, wenxin_brush: 0 };
      state.cluesFound = {};
      state.stelesRead = {};
      state.monstersDefeated = {};
      state.answeredQIds = {};
      state.askedQIds = {};
      state.wrongQIds = {};
      state.summonPartnerId = 'self';
      state.codexOpenId = null;
      clearZoneVerseBanner();
      state.status = 'exploring';
      state.startedAt = Date.now();
      state.elapsedSec = 0;
      state.clearedAt = null;
      state.battle = null;
      state.dialog = null;
      renderBattleOverlay();
      saveAndSyncPlayer();
      updateHud();
      showToast('老師已重置本場冒險紀錄，重新出發！');
    }
  }

  function executeResetRoom() {
    if (!state.isTeacherMode) {
      showToast('🔒 僅教師管理模式（?mode=teacher）可重置教室紀錄！');
      return;
    }
    const nextReset = Date.now();
    state.resetConfirmOpen = false;
    state.remotePlayers = {};
    state.roomControl = { resetVersion: nextReset, updatedAt: nextReset };
    writeLocalRoomStore(state.roomCode, function () {
      return { players: {}, control: state.roomControl };
    });
    if (state.broadcastChannel) {
      try {
        state.broadcastChannel.postMessage({ type: 'room_reset', roomCode: state.roomCode, control: state.roomControl });
      } catch (_err) {}
    }
    if (state.rtdbRoomRef) {
      state.rtdbRoomRef.set({ players: null, control: state.roomControl }).catch(function () {});
    }
    applyRemoteControl(state.roomControl);
    showToast('✅ 已重置教室 ' + state.roomCode + ' 的破關速度榜與全體紀錄！');
    if (state.modalType === 'teacher') renderModal();
  }

  function connectRoomSync(roomCode) {
    state.roomCode = sanitizeRoomCode(roomCode);
    state.roomBaselineSynced = false;
    state.resetConfirmOpen = false;
    const localStore = readLocalRoomStore(state.roomCode);
    state.remotePlayers = (localStore && localStore.players) ? { ...localStore.players } : {};
    if (localStore && localStore.control) {
      const localCtrlVer = Number(localStore.control.resetVersion || 0);
      state.roomControl = { resetVersion: localCtrlVer, updatedAt: Number(localStore.control.updatedAt || 0) };
      if (!state.started) {
        state.localResetVersion = Math.max(Number(state.localResetVersion || 0), localCtrlVer);
      }
    }

    if (state.broadcastChannel) {
      try { state.broadcastChannel.close(); } catch (_err) {}
    }
    if (typeof BroadcastChannel !== 'undefined') {
      state.broadcastChannel = new BroadcastChannel('lesson10_dq_rpg_room_' + state.roomCode);
      state.broadcastChannel.onmessage = function (ev) {
        const msg = ev && ev.data;
        if (!msg || msg.roomCode !== state.roomCode) return;
        if (msg.type === 'player_update' && msg.playerId) {
          state.remotePlayers[msg.playerId] = msg.payload;
          if (state.modalType === 'teacher' || state.modalType === 'victory') renderModal();
        } else if (msg.type === 'room_reset') {
          state.remotePlayers = {};
          applyRemoteControl(msg.control);
          if (state.modalType === 'teacher') renderModal();
        }
      };
    }

    if (state.rtdbRoomRef) {
      try { state.rtdbRoomRef.off(); } catch (_err) {}
      state.rtdbRoomRef = null;
    }

    if (typeof firebase !== 'undefined' && firebase.database) {
      try {
        if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
        state.rtdb = firebase.database();
        state.rtdbRoomRef = state.rtdb.ref(RTDB_BASE + '/' + state.roomCode);
        state.rtdbRoomRef.on('value', function (snapshot) {
          const roomData = snapshot.val() || {};
          const incomingPlayers = (roomData.players && typeof roomData.players === 'object') ? roomData.players : {};
          const wasBaselineSynced = !!state.roomBaselineSynced;
          state.roomBaselineSynced = true;
          state.remotePlayers = { ...incomingPlayers };
          writeLocalRoomStore(state.roomCode, function (store) {
            store.players = { ...incomingPlayers };
            if (roomData.control) store.control = roomData.control;
            return store;
          });
          if (roomData.control) {
            if (!wasBaselineSynced) {
              const baseVer = Number(roomData.control.resetVersion || 0);
              state.roomControl = { resetVersion: baseVer, updatedAt: Number(roomData.control.updatedAt || 0) };
              state.localResetVersion = Math.max(Number(state.localResetVersion || 0), baseVer);
            } else {
              applyRemoteControl(roomData.control);
            }
          }
          if (state.modalType === 'teacher' || state.modalType === 'victory') renderModal();
        });
      } catch (_err) {}
    }
  }

  /* ---------- 主遊戲迴圈與計時器 ---------- */
  function resetPersonalAdventureAndRestart(seatOrGroup, playerName, roomCode) {
    try {
      localStorage.removeItem(LOCAL_SAVE_KEY);
    } catch (_err) {}

    state.chapter = 1;
    state.data = window.DQ_POEM_RPG_DATA;
    document.body.classList.remove('theme-chapter-2');
    state.stage1ElapsedSec = 0;
    state.stage2ElapsedSec = 0;
    buildWorldMap();
    state.px = 6;
    state.py = 19;
    state.dir = 'down';
    state.stepFrame = 0;
    state.moving = null;
    state.heldDir = null;
    state.grassSteps = 0;
    state.hp = 100;
    state.maxHp = 100;
    state.mp = 30;
    state.maxMp = 30;
    state.items = { jishu_riceball: 2, bamboo_pouch: 2, wenxin_brush: 0 };
    state.cluesFound = {};
    state.stelesRead = {};
    state.monstersDefeated = {};
    state.answeredQIds = {};
    state.askedQIds = {};
    state.wrongQIds = {};
    state.summonPartnerId = 'self';
    state.codexOpenId = null;
    clearZoneVerseBanner();
    state.wrongCount = 0;
    state.status = 'exploring';
    state.startedAt = Date.now();
    state.elapsedSec = 0;
    state.clearedAt = null;
    state.lastSyncSec = 0;
    state.dialog = null;
    state.battle = null;
    state.modalType = null;

    const startBtn = document.getElementById('startAdventureBtn');
    if (startBtn) {
      startBtn.innerHTML = '<span class="dq-cursor" aria-hidden="true">▶</span>開始《田園詩勇者傳》大冒險';
    }
    const timerEl = document.getElementById('timerPill');
    if (timerEl) timerEl.textContent = '⏱ 00:00';

    renderBattleOverlay();
    closeModal();
    startAdventure(seatOrGroup, playerName, roomCode);
    showToast('🔄 已清除舊紀錄！從襄陽城中央廣場重新計時挑戰！');
  }

  function startAdventure(seatOrGroup, playerName, roomCode) {
    state.seatOrGroup = String(seatOrGroup || '').trim() || '第 1 組';
    state.playerName = String(playerName || '').trim();
    const nextRoom = sanitizeRoomCode(roomCode);
    if (nextRoom !== state.roomCode) connectRoomSync(nextRoom);

    state.started = true;
    state.localResetVersion = Number(state.roomControl.resetVersion || 0);
    if (!state.startedAt) {
      state.startedAt = Date.now() - state.elapsedSec * 1000;
    }

    const titleOv = document.getElementById('titleOverlay');
    if (titleOv) titleOv.classList.add('hidden');

    AudioEngine.playClue();
    AudioEngine.startBgm('explore');
    saveAndSyncPlayer();
    updateHud();

    clearZoneVerseBanner();
    // 若開局尚未拿任何線索，彈出親切的冒險導引對話；讀完後於正中央呈現首聯字幕並常駐上方
    if (Object.keys(state.cluesFound).length === 0) {
      openDialog(state.chapter === 2 ? '第二大關・杜甫《江村》' : '故人邀請函', [
        (state.data.meta && state.data.meta.openingNarration) ||
          '你身處四方城牆圍繞的「襄陽城」正中央廣場，準備依《過故人莊》詩句順序展開四站冒險！',
        state.chapter === 2
          ? '提示：隨時可點「📜 筆記」查看「📖 習作註釋與語譯」，依序挑戰浣花溪渡口 ➔ 堂上燕鷗 ➔ 老妻棋局・故人祿米！'
          : '路線指引：1.襄陽東門出城 ➔ 2.北上綠樹青山過木橋 ➔ 3.南下開軒面場圃・話桑麻 ➔ 4.東側重陽花橋北上菊花田與故人莊！'
      ], function () {
        showZoneVerseBanner(getZoneInfo(state.px, state.py));
      }, '__hero__');
    } else {
      showZoneVerseBanner(getZoneInfo(state.px, state.py));
    }
  }

  function gameLoop(nowMs) {
    // 1. 連續推動搖桿或按住方向鍵自動步進（依類比傾斜程度調整步速）
    if (state.started && state.heldDir && !state.moving && !state.dialog && !state.battle && !state.modalType) {
      const stepDur = state.analogActive ? getAnalogStepDuration(state.analogMagnitude) : STEP_DURATION_MS;
      startStep(state.heldDir, stepDur);
    }

    // 2. 更新計時器（未破關時持續計時，每 10 秒自動同步至教師速度榜）
    if (state.started && state.status !== 'cleared') {
      const nextSec = Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
      if (nextSec !== state.elapsedSec) {
        state.elapsedSec = nextSec;
        const tp = document.getElementById('timerPill');
        if (tp) tp.textContent = '⏱ ' + formatTime(state.elapsedSec);
        if (nextSec - state.lastSyncSec >= 10) {
          state.lastSyncSec = nextSec;
          saveAndSyncPlayer();
        }
      }
    }

    drawScene(nowMs);
    requestAnimationFrame(gameLoop);
  }

  /* ---------- 輸入與事件綁定 ---------- */
  function bindInputs() {
    // 開局雙主角選擇切換
    document.querySelectorAll('[data-hero-choice]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextHero = btn.getAttribute('data-hero-choice') === 'zhen' ? 'zhen' : 'poet';
        state.heroId = nextHero;
        if (nextHero === 'poet' && state.summonPartnerId === 'zhen') {
          state.summonPartnerId = 'self';
        }
        syncHeroPickerUI();
        updateHud();
        AudioEngine.playCursor();
      });
    });

    // 標題畫面表單送出
    const lobbyForm = document.getElementById('lobbyForm');
    if (lobbyForm) {
      lobbyForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        try {
          if (screen && screen.orientation && typeof screen.orientation.lock === 'function') {
            Promise.resolve(screen.orientation.lock('landscape')).catch(function () {});
          }
        } catch (_err) {}
        const seat = document.getElementById('playerSeatInput').value;
        const name = document.getElementById('playerNameInput').value;
        const room = document.getElementById('roomCodeInput').value;
        startAdventure(seat, name, room);
      });
    }

    const tryLockBtn = document.getElementById('tryLandscapeLockBtn');
    if (tryLockBtn) {
      tryLockBtn.addEventListener('click', function () {
        try {
          if (document.documentElement && document.documentElement.requestFullscreen && !document.fullscreenElement) {
            Promise.resolve(document.documentElement.requestFullscreen()).catch(function () {});
          }
          if (screen && screen.orientation && typeof screen.orientation.lock === 'function') {
            Promise.resolve(screen.orientation.lock('landscape')).catch(function () {
              document.body.classList.add('allow-portrait-preview');
              showToast('若瀏覽器未自動旋轉，請直接將手機橫拿即可！');
            });
          } else {
            document.body.classList.add('allow-portrait-preview');
            showToast('請直接將手機橫拿，即可體驗 Switch 雙握把橫式玩法！');
          }
        } catch (_err) {
          document.body.classList.add('allow-portrait-preview');
        }
      });
    }
    const dismissPortraitBtn = document.getElementById('dismissPortraitOverlayBtn');
    if (dismissPortraitBtn) {
      dismissPortraitBtn.addEventListener('click', function () {
        document.body.classList.add('allow-portrait-preview');
      });
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        pauseQuizTimer();
      } else {
        resumeQuizTimer();
      }
    });

    // 左握把類比式搖桿（Window 層級 Pointer 釋放＋觸控防捲動＋斜向滑牆＋多指獨立）
    const analogWrap = document.querySelector('.analog-joystick');
    const analogBase = document.getElementById('analogBase');
    const analogKnob = document.getElementById('analogKnob');
    const analogPill = document.getElementById('analogStatusPill');
    const dirIndicators = {
      up: document.getElementById('analogDirUp'),
      down: document.getElementById('analogDirDown'),
      left: document.getElementById('analogDirLeft'),
      right: document.getElementById('analogDirRight')
    };

    function setActiveDirIndicator(primaryDir, secondaryDir) {
      Object.keys(dirIndicators).forEach(function (k) {
        if (dirIndicators[k]) {
          dirIndicators[k].classList.toggle('is-active', k === primaryDir || k === secondaryDir);
        }
      });
    }

    function updateAnalogFromPoint(clientX, clientY) {
      if (!analogBase || !analogKnob) return;
      const rect = analogBase.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const knobSize = analogKnob.offsetWidth || 54;
      const maxR = Math.max(22, (rect.width - knobSize) / 2 + 4);

      let dx = clientX - cx;
      let dy = clientY - cy;
      let dist = Math.hypot(dx, dy);
      if (dist > maxR && dist > 0) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
        dist = maxR;
      }

      analogKnob.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)';
      const mag = maxR > 0 ? dist / maxR : 0;
      const DEADZONE = 0.25;

      if (mag < DEADZONE) {
        state.heldDir = null;
        state.analogMagnitude = 0;
        state.analogSecondaryDir = null;
        setActiveDirIndicator(null, null);
        if (analogPill) analogPill.textContent = '🕹️ 輕推微調・推滿快跑';
        return;
      }

      const normX = maxR > 0 ? dx / maxR : 0;
      const normY = maxR > 0 ? dy / maxR : 0;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      let dir;
      if (state.heldDir === 'left' || state.heldDir === 'right') {
        dir = absY > absX * 1.28
          ? (dy >= 0 ? 'down' : 'up')
          : (dx >= 0 ? 'right' : 'left');
      } else if (state.heldDir === 'up' || state.heldDir === 'down') {
        dir = absX > absY * 1.28
          ? (dx >= 0 ? 'right' : 'left')
          : (dy >= 0 ? 'down' : 'up');
      } else {
        dir = absX >= absY
          ? (dx >= 0 ? 'right' : 'left')
          : (dy >= 0 ? 'down' : 'up');
      }
      let secDir = null;
      if (dir === 'left' || dir === 'right') {
        if (Math.abs(normY) > 0.22) secDir = normY >= 0 ? 'down' : 'up';
      } else {
        if (Math.abs(normX) > 0.22) secDir = normX >= 0 ? 'right' : 'left';
      }

      state.heldDir = dir;
      state.analogMagnitude = mag;
      state.analogSecondaryDir = secDir;
      setActiveDirIndicator(dir, secDir);

      const dirLabels = { up: '↑ 向上', down: '↓ 向下', left: '← 向左', right: '→ 向右' };
      const speedTag = mag >= 0.85 ? '快跑' : (mag >= 0.52 ? '穩走' : '微調');
      if (analogPill) analogPill.textContent = dirLabels[dir] + ' · ' + speedTag;

      if (state.started && !state.moving && !state.dialog && !state.battle && !state.modalType) {
        startStep(dir, getAnalogStepDuration(mag));
      }
    }

    function resetAnalogStick() {
      state.analogActive = false;
      state.analogPointerId = null;
      state.heldDir = null;
      state.analogMagnitude = 0;
      state.analogSecondaryDir = null;
      setActiveDirIndicator(null, null);
      if (analogKnob) {
        analogKnob.classList.remove('is-dragging');
        analogKnob.style.transform = 'translate(0px, 0px)';
      }
      if (analogPill) analogPill.textContent = '🕹️ 拖曳搖桿移動';
    }

    if (analogBase && analogKnob) {
      state.resetAnalog = resetAnalogStick;
      const touchTarget = analogWrap || analogBase;

      // 徹底防止 iOS Safari 觸控手勢搶走頁面捲動／回彈
      ['touchstart', 'touchmove'].forEach(function (evName) {
        touchTarget.addEventListener(evName, function (ev) {
          ev.preventDefault();
        }, { passive: false });
      });

      touchTarget.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        // 若舊指標殘留卡住，立即覆蓋重置為新指標
        if (state.analogActive && state.analogPointerId !== ev.pointerId) {
          resetAnalogStick();
        }
        state.analogActive = true;
        state.analogPointerId = ev.pointerId;
        analogKnob.classList.add('is-dragging');
        try {
          touchTarget.setPointerCapture(ev.pointerId);
        } catch (_err) {}
        updateAnalogFromPoint(ev.clientX, ev.clientY);
      });

      // 將 move / up / cancel 綁定於 window，避免手指滑出圓圈或 iOS 遺失事件導致卡死
      window.addEventListener('pointermove', function (ev) {
        if (!state.analogActive || ev.pointerId !== state.analogPointerId) return;
        updateAnalogFromPoint(ev.clientX, ev.clientY);
      });

      window.addEventListener('pointerup', function (ev) {
        if (!state.analogActive || ev.pointerId !== state.analogPointerId) return;
        resetAnalogStick();
      });

      window.addEventListener('pointercancel', function (ev) {
        if (!state.analogActive || ev.pointerId !== state.analogPointerId) return;
        resetAnalogStick();
      });

      touchTarget.addEventListener('lostpointercapture', function (ev) {
        if (state.analogActive && ev.pointerId === state.analogPointerId) {
          resetAnalogStick();
        }
      });

      window.addEventListener('blur', function () {
        if (state.analogActive) resetAnalogStick();
      });

      document.addEventListener('visibilitychange', function () {
        if (document.hidden && state.analogActive) resetAnalogStick();
      });
    }

    // 向下相容舊版 D-Pad（若有）
    document.querySelectorAll('.dpad-btn').forEach(function (btn) {
      const dir = btn.getAttribute('data-dir');
      function press(ev) {
        ev.preventDefault();
        btn.classList.add('is-pressed');
        state.heldDir = dir;
        startStep(dir);
      }
      function release() {
        btn.classList.remove('is-pressed');
        if (state.heldDir === dir) state.heldDir = null;
      }
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('pointercancel', release);
    });

    // 右握把 A / B 實體虛擬按鈕（含觸控壓下視覺回饋）
    const btnA = document.getElementById('btnA');
    const btnB = document.getElementById('btnB');
    [btnA, btnB].forEach(function (btn) {
      if (!btn) return;
      btn.addEventListener('pointerdown', function () { btn.classList.add('is-pressed'); });
      btn.addEventListener('pointerup', function () { btn.classList.remove('is-pressed'); });
      btn.addEventListener('pointercancel', function () { btn.classList.remove('is-pressed'); });
      btn.addEventListener('pointerleave', function () { btn.classList.remove('is-pressed'); });
    });
    if (btnA) {
      btnA.addEventListener('click', function () {
        handleActionA();
      });
    }
    if (btnB) {
      btnB.addEventListener('click', function () {
        if (state.modalType) {
          closeModal();
        } else if (state.battle && state.battle.phase === 'quiz') {
          state.battle.phase = 'menu';
          renderBattleOverlay();
        } else {
          openModal('notebook');
        }
      });
    }

    // 鍵盤 WASD / 方向鍵 / Enter / Space / Esc / M
    const keyToDir = {
      ArrowUp: 'up', KeyW: 'up',
      ArrowDown: 'down', KeyS: 'down',
      ArrowLeft: 'left', KeyA: 'left',
      ArrowRight: 'right', KeyD: 'right'
    };

    window.addEventListener('keydown', function (ev) {
      if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA')) return;
      if (keyToDir[ev.code]) {
        ev.preventDefault();
        const dir = keyToDir[ev.code];
        state.heldDir = dir;
        startStep(dir);
      } else if (ev.code === 'Space' || ev.code === 'Enter' || ev.code === 'KeyZ') {
        if (state.started && !state.modalType) {
          ev.preventDefault();
          handleActionA();
        }
      } else if (ev.code === 'KeyM') {
        if (state.modalType === 'notebook') closeModal();
        else openModal('notebook');
      } else if (ev.code === 'KeyC') {
        if (state.modalType === 'notebook' && state.notebookTab === 'codex') closeModal();
        else openModal('notebook', 'codex');
      } else if (ev.code === 'Escape' || ev.code === 'KeyX') {
        if (state.modalType) closeModal();
        else if (state.dialog) advanceDialog();
      }
    });

    window.addEventListener('keyup', function (ev) {
      if (keyToDir[ev.code] && state.heldDir === keyToDir[ev.code]) {
        state.heldDir = null;
      }
    });

    // 畫布點擊：有對話則前進對話；否則互動或往點擊方向跨一步
    const canvas = document.getElementById('gameCanvas');
    if (canvas) {
      canvas.addEventListener('click', function (ev) {
        if (!state.started) return;
        if (state.dialog) {
          advanceDialog();
          return;
        }
        const nearby = findNearbyTarget();
        if (nearby) {
          handleActionA();
          return;
        }
        const rect = canvas.getBoundingClientRect();
        const relX = (ev.clientX - rect.left) / rect.width - 0.5;
        const relY = (ev.clientY - rect.top) / rect.height - 0.5;
        if (Math.abs(relX) > Math.abs(relY)) {
          startStep(relX > 0 ? 'right' : 'left');
        } else {
          startStep(relY > 0 ? 'down' : 'up');
        }
      });
    }

    // 對話框點擊推進（控制按鈕除外）
    const dialogBox = document.getElementById('dialogBox');
    if (dialogBox) {
      dialogBox.addEventListener('click', function (ev) {
        if (ev.target && ev.target.closest('.dialog-controls')) return;
        advanceDialog();
      });
    }
    const dialogSpeedBtn = document.getElementById('dialogSpeedBtn');
    if (dialogSpeedBtn) {
      dialogSpeedBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        cycleDialogSpeed();
      });
    }
    const dialogTtsBtn = document.getElementById('dialogTtsBtn');
    if (dialogTtsBtn) {
      dialogTtsBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        speakCurrentDialogLine();
      });
    }

    // 全域按鈕委派
    document.addEventListener('click', function (ev) {
      const target = ev.target.closest('button');
      if (!target) {
        if (ev.target.id === 'modalBackdrop') closeModal();
        return;
      }

      if (target.id === 'audioToggleBtn') {
        AudioEngine.muted = !AudioEngine.muted;
        target.textContent = AudioEngine.muted ? '🔇 靜音中' : '🔊 音效開';
        if (AudioEngine.muted) {
          AudioEngine.stopBgm();
        } else if (AudioEngine.bgmEnabled && state.started) {
          AudioEngine.startBgm(state.battle ? 'battle' : 'explore');
        }
        return;
      }
      if (target.id === 'bgmToggleBtn') {
        AudioEngine.bgmEnabled = !AudioEngine.bgmEnabled;
        try {
          localStorage.setItem(LOCAL_BGM_PREF_KEY, AudioEngine.bgmEnabled ? '1' : '0');
        } catch (_err) {}
        target.textContent = AudioEngine.bgmEnabled ? '🎵 配樂開' : '🎵 配樂關';
        if (AudioEngine.bgmEnabled && !AudioEngine.muted) {
          AudioEngine.startBgm(state.battle ? 'battle' : 'explore');
          showToast('🎵 已開啟《故人莊・青花詩韻》中國風配樂');
        } else {
          AudioEngine.stopBgm();
          showToast('🎵 已暫停背景配樂');
        }
        return;
      }
      if (target.id === 'openNotebookBtn' || target.id === 'quickNotebookBtn') {
        openModal('notebook');
        return;
      }
      if (target.id === 'openCodexBtn') {
        if (state.modalType === 'notebook' && state.notebookTab === 'codex') closeModal();
        else openModal('notebook', 'codex');
        return;
      }
      if (target.id === 'resetLocalSaveBtn') {
        const seatEl = document.getElementById('playerSeatInput');
        const nameEl = document.getElementById('playerNameInput');
        const roomEl = document.getElementById('roomCodeInput');
        resetPersonalAdventureAndRestart(
          seatEl ? seatEl.value : state.seatOrGroup,
          nameEl ? nameEl.value : state.playerName,
          roomEl ? roomEl.value : state.roomCode
        );
        return;
      }
      if (target.id === 'openTeacherBtn' || target.id === 'openTeacherFromTitleBtn' || target.id === 'openTeacherBtnFromVictory' || target.id === 'backToTeacherFromQrBtn') {
        const roomInp = document.getElementById('roomCodeInput');
        if (roomInp && !state.started) {
          const nextR = sanitizeRoomCode(roomInp.value);
          if (nextR !== state.roomCode) connectRoomSync(nextR);
        }
        openModal('teacher');
        return;
      }
      if (target.id === 'quickHealBtn') {
        if ((state.items.jishu_riceball || 0) > 0 && state.hp < state.maxHp) {
          state.items.jishu_riceball -= 1;
          state.hp = Math.min(state.maxHp, state.hp + 30);
          AudioEngine.playHeal();
          showToast('🍙 吃下雞黍飯糰，文心回復 +30！');
          updateHud();
          saveAndSyncPlayer();
        }
        return;
      }
      if (target.id === 'closeModalBtn') {
        closeModal();
        return;
      }
      if (target.hasAttribute('data-nb-tab')) {
        state.notebookTab = target.getAttribute('data-nb-tab');
        renderModal();
        return;
      }
      if (target.hasAttribute('data-codex-toggle')) {
        const cid = target.getAttribute('data-codex-toggle');
        state.codexOpenId = (state.codexOpenId === cid) ? null : cid;
        renderModal();
        return;
      }
      if (target.hasAttribute('data-set-partner')) {
        state.summonPartnerId = target.getAttribute('data-set-partner');
        saveAndSyncPlayer();
        renderModal();
        showToast('✨ 已更新出戰助陣夥伴！');
        return;
      }
      if (target.id === 'teacherSwitchRoomBtn') {
        const inp = document.getElementById('teacherRoomInput');
        connectRoomSync(inp ? inp.value : state.roomCode);
        state.availableRooms = sortRoomCodes((state.availableRooms || []).concat([state.roomCode]));
        renderModal();
        showToast('已切換教師速度榜至房號 ' + state.roomCode);
        return;
      }
      if (target.hasAttribute('data-quick-room')) {
        const qRoom = target.getAttribute('data-quick-room');
        connectRoomSync(qRoom);
        renderModal();
        showToast('已切換教師速度榜至房號 ' + state.roomCode);
        return;
      }
      if (target.id === 'openQrFromTeacherBtn') {
        openModal('qr');
        return;
      }
      if (target.id === 'exportRpgCsvBtn') {
        exportSpeedrunCsv();
        return;
      }
      if (target.id === 'resetRpgRoomBtn') {
        if (!state.isTeacherMode) {
          showToast('🔒 僅教師管理模式可重置房間！');
          return;
        }
        state.resetConfirmOpen = !state.resetConfirmOpen;
        renderModal();
        const pinEl = document.getElementById('resetConfirmPinInput');
        if (pinEl) pinEl.focus();
        return;
      }
      if (target.id === 'cancelResetRpgRoomBtn') {
        state.resetConfirmOpen = false;
        renderModal();
        return;
      }
      if (target.id === 'confirmResetRpgRoomBtn') {
        const pinEl = document.getElementById('resetConfirmPinInput');
        const entered = String((pinEl && pinEl.value) || '').trim().toUpperCase();
        const expected = String(state.roomCode || '').trim().toUpperCase();
        if (!entered || entered !== expected) {
          showToast('❌ 密碼錯誤！請輸入目前教室房號「' + state.roomCode + '」才能清空！');
          if (pinEl) { pinEl.focus(); pinEl.select(); }
          return;
        }
        executeResetRoom();
        return;
      }
      if (target.id === 'copyJoinUrlBtn') {
        const url = buildJoinUrl();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () {
            showToast('已複製加入連結！');
          }).catch(function () {});
        }
        return;
      }

      // 戰鬥介面按鈕
      if (target.hasAttribute('data-battle-cmd')) {
        const cmd = target.getAttribute('data-battle-cmd');
        if (!state.battle) return;
        AudioEngine.playCursor();
        if (cmd === 'attack') {
          state.battle.quizAccumMs = 0;
          state.battle.quizActiveSince = null;
          state.battle.phase = 'quiz';
          renderBattleOverlay();
        } else if (cmd === 'notebook') {
          openModal('notebook');
        } else if (cmd === 'items') {
          state.battle.phase = 'items';
          renderBattleOverlay();
        } else if (cmd === 'flee') {
          clearBattleTimers();
          state.battle = null;
          AudioEngine.setBgmMode('explore');
          renderBattleOverlay();
          showToast('已撤退回地圖，可以繼續調查線索！');
        } else if (cmd === 'back_menu') {
          state.battle.phase = 'menu';
          renderBattleOverlay();
        }
        return;
      }
      if (target.hasAttribute('data-use-item')) {
        handleUseItemInBattle(target.getAttribute('data-use-item'));
        return;
      }
      if (target.hasAttribute('data-battle-ans')) {
        handleBattleAnswer(target.getAttribute('data-battle-ans'));
        return;
      }
      if (target.id === 'battleContinueBtn') {
        handleBattleContinue();
        return;
      }
      if (target.id === 'enterChapter2Btn') {
        clearBattleTimers();
        enterChapter(2, { isPreview: false });
        return;
      }
      if (target.id === 'downloadVictoryCardBtn') {
        downloadVictoryTrophyPng();
        return;
      }
      if (target.id === 'battleCloseBtn') {
        clearBattleTimers();
        state.battle = null;
        AudioEngine.setBgmMode('explore');
        renderBattleOverlay();
        return;
      }
      if (target.id === 'battleInstantEndingBtn') {
        clearBattleTimers();
        state.battle = null;
        AudioEngine.setBgmMode('explore');
        renderBattleOverlay();
        triggerGameClear();
        return;
      }
      if (target.id === 'battleReviveBtn') {
        clearBattleTimers();
        state.hp = state.maxHp;
        state.px = state.chapter === 2 ? 4 : 6;
        state.py = state.chapter === 2 ? 10 : 19;
        state.battle = null;
        AudioEngine.setBgmMode('explore');
        renderBattleOverlay();
        updateHud();
        saveAndSyncPlayer();
        showToast(state.chapter === 2 ? '🏥 已在浣花溪草堂前滿血復活，保留所有線索！' : '🏥 已在襄陽城中央廣場滿血復活，保留所有線索！');
      }
    });
  }

  /* ---------- 初始化 ---------- */
  function init() {
    state.data = window.DQ_POEM_RPG_DATA;
    state.art = window.PIXEL_ART;
    if (!state.data || !state.art) {
      showToast('無法載入 rpg_data.js 或 pixel_art.js！');
      return;
    }

    state.clientId = getOrCreateClientId();
    try {
      const savedSpeed = localStorage.getItem(LOCAL_DIALOG_SPEED_KEY);
      if (savedSpeed && DIALOG_SPEEDS[savedSpeed]) {
        state.dialogSpeed = savedSpeed;
      }
      const savedBgm = localStorage.getItem(LOCAL_BGM_PREF_KEY);
      if (savedBgm === '0') {
        AudioEngine.bgmEnabled = false;
      }
      const bgmBtn = document.getElementById('bgmToggleBtn');
      if (bgmBtn) {
        bgmBtn.textContent = AudioEngine.bgmEnabled ? '🎵 配樂開' : '🎵 配樂關';
      }
    } catch (_err) {}
    buildPixelCache();
    preloadHdAssets();
    buildWorldMap();

    const params = new URLSearchParams(window.location.search);
    state.isTeacherMode = params.get('mode') === 'teacher';
    const defaultRoom = (state.data.meta && state.data.meta.recommendedRoomCode) || '607';
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(LOCAL_SAVE_KEY) || 'null');
    } catch (_err) {}

    const initialRoom = sanitizeRoomCode(params.get('room') || (saved && saved.roomCode) || defaultRoom);
    const roomInput = document.getElementById('roomCodeInput');
    if (roomInput) roomInput.value = initialRoom;

    connectRoomSync(initialRoom);

    if (params.get('stage') === '2') {
      const ch2Data = window.DQ_POEM_CHAPTER2_DATA || (window.DQ_POEM_RPG_DATA && window.DQ_POEM_RPG_DATA.CHAPTER2);
      if (ch2Data) {
        state.chapter = 2;
        state.data = ch2Data;
        document.body.classList.add('theme-chapter-2');
        buildWorldMap();
        state.px = 4;
        state.py = 10;
        renderHeroPickerPreviews();
      }
    } else if (saved && Number(saved.localResetVersion || 0) >= Number(state.roomControl.resetVersion || 0)) {
      const seatInput = document.getElementById('playerSeatInput');
      const nameInput = document.getElementById('playerNameInput');
      if (seatInput && saved.seatOrGroup) seatInput.value = saved.seatOrGroup;
      if (nameInput && saved.playerName) nameInput.value = saved.playerName;

      const hasSavedProgress = saved.roomCode === initialRoom && (
        Number(saved.elapsedSec || 0) > 0 ||
        Object.keys(saved.cluesFound || {}).length > 0 ||
        Object.keys(saved.monstersDefeated || {}).length > 0 ||
        saved.status === 'cleared'
      );
      if (hasSavedProgress) {
        if (Number(saved.chapter || 1) === 2) {
          const ch2Data = window.DQ_POEM_CHAPTER2_DATA || (window.DQ_POEM_RPG_DATA && window.DQ_POEM_RPG_DATA.CHAPTER2);
          if (ch2Data) {
            state.chapter = 2;
            state.data = ch2Data;
            document.body.classList.add('theme-chapter-2');
            buildWorldMap();
          }
        }
        state.stage1ElapsedSec = Number(saved.stage1ElapsedSec || 0);
        state.stage2ElapsedSec = Number(saved.stage2ElapsedSec || 0);
        state.seatOrGroup = saved.seatOrGroup || '第 1 組';
        state.playerName = saved.playerName || '';
        state.heroId = saved.heroId === 'zhen' ? 'zhen' : 'poet';
        syncHeroPickerUI();
        const fallbackX = state.chapter === 2 ? 4 : 6;
        const fallbackY = state.chapter === 2 ? 10 : 19;
        const savedPx = Number.isInteger(saved.px) ? saved.px : fallbackX;
        const savedPy = Number.isInteger(saved.py) ? saved.py : fallbackY;
        if (isTileWalkable(savedPx, savedPy)) {
          state.px = savedPx;
          state.py = savedPy;
        } else {
          state.px = fallbackX;
          state.py = fallbackY;
        }
        state.dir = saved.dir || 'down';
        state.hp = Number(saved.hp || 100);
        state.mp = Number(saved.mp || 30);
        state.items = Object.assign({ jishu_riceball: 2, bamboo_pouch: 2, wenxin_brush: 0 }, saved.items || {});
        state.cluesFound = saved.cluesFound || {};
        state.stelesRead = saved.stelesRead || {};
        state.monstersDefeated = saved.monstersDefeated || {};
        state.answeredQIds = saved.answeredQIds || {};
        state.askedQIds = saved.askedQIds || {};
        state.wrongQIds = saved.wrongQIds || {};
        state.summonPartnerId = saved.summonPartnerId || 'self';
        state.status = saved.status || 'exploring';
        state.elapsedSec = Number(saved.elapsedSec || 0);
        state.clearedAt = saved.clearedAt || null;
        state.localResetVersion = Number(saved.localResetVersion || 0);

        const startBtn = document.getElementById('startAdventureBtn');
        const clueCnt = Object.keys(state.cluesFound).filter(function (k) { return !!state.cluesFound[k]; }).length;
        const totalCl = (state.data && state.data.clues && state.data.clues.length) || 8;
        if (startBtn) {
          startBtn.innerHTML = '<span class="dq-cursor" aria-hidden="true">▶</span>繼續第 ' + state.chapter + ' 關（' + clueCnt + '/' + totalCl + ' 碎片 · ' + formatTime(state.elapsedSec) + '）';
        }
      }
    }

    if (state.isTeacherMode) {
      openModal('teacher');
    }

    bindInputs();
    updateHud();

    window.addEventListener('storage', function (ev) {
      if (ev.key === LOCAL_ROOM_PREFIX + state.roomCode && ev.newValue) {
        try {
          const parsed = JSON.parse(ev.newValue);
          if (parsed.players) state.remotePlayers = { ...parsed.players };
          if (parsed.control) applyRemoteControl(parsed.control);
          if (state.modalType === 'teacher' || state.modalType === 'victory') renderModal();
        } catch (_err) {}
      }
    });

    requestAnimationFrame(gameLoop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
