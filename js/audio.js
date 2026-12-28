const NOTE = {
  D2: 73.42,
  E2: 82.41,
  G2: 98,
  A2: 110,
  Bb2: 116.54,
  B2: 123.47,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  G3: 196,
  A3: 220,
  Bb3: 233.08,
  B3: 246.94,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  Fs4: 369.99,
  G4: 392,
  A4: 440,
  Bb4: 466.16,
  B4: 493.88,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880,
  Bb5: 932.33,
  B5: 987.77,
  D6: 1174.66,
  E6: 1318.51,
  Fs6: 1479.98,
  A6: 1760
};
const YO_FALLBACK_SCALE = [NOTE.D5, NOTE.E5, NOTE.G5, NOTE.A5, NOTE.B5, NOTE.D6];
const BGM_TRACKS = {
  map: {
    bpm: 108,
    stepSubdivision: 2,
    leadWave: "triangle",
    leadGain: 0.24,
    bassGain: 0.22,
    drumGain: 0.14,
    steps: [
      { lead: NOTE.D5, leadDur: 0.34, bass: NOTE.D3, bassDur: 0.5, drum: "taiko" },
      { lead: NOTE.E5, leadDur: 0.24 },
      { lead: NOTE.G5, leadDur: 0.34, harmony: NOTE.D4, drum: "hyoshigi" },
      { lead: NOTE.A5, leadDur: 0.28, bass: NOTE.A2, bassDur: 0.45 },
      { lead: NOTE.B5, leadDur: 0.36, bass: NOTE.G2, bassDur: 0.5, drum: "taiko" },
      { lead: NOTE.A5, leadDur: 0.22 },
      { lead: NOTE.G5, leadDur: 0.38, harmony: NOTE.E4, drum: "shime" },
      { bass: NOTE.A2, bassDur: 0.35 },
      { lead: NOTE.E5, leadDur: 0.34, bass: NOTE.E3, bassDur: 0.5, drum: "taiko" },
      { lead: NOTE.G5, leadDur: 0.24 },
      { lead: NOTE.A5, leadDur: 0.34, harmony: NOTE.E4, drum: "hyoshigi" },
      { lead: NOTE.G5, leadDur: 0.26, bass: NOTE.G2, bassDur: 0.45 },
      { lead: NOTE.E5, leadDur: 0.32, bass: NOTE.A2, bassDur: 0.5, drum: "taiko" },
      { lead: NOTE.D5, leadDur: 0.26 },
      { lead: NOTE.B4, leadDur: 0.42, harmony: NOTE.G4, drum: "shime" },
      { lead: NOTE.A4, leadDur: 0.26, bass: NOTE.A2, bassDur: 0.35 },
      { lead: NOTE.D5, leadDur: 0.34, bass: NOTE.D3, bassDur: 0.5, drum: "taiko" },
      { lead: NOTE.G5, leadDur: 0.26 },
      { lead: NOTE.A5, leadDur: 0.36, harmony: NOTE.D4, drum: "hyoshigi" },
      { lead: NOTE.D6, leadDur: 0.34, bass: NOTE.A2, bassDur: 0.45 },
      { lead: NOTE.B5, leadDur: 0.32, bass: NOTE.G2, bassDur: 0.5, drum: "taiko" },
      { lead: NOTE.A5, leadDur: 0.24 },
      { lead: NOTE.G5, leadDur: 0.36, harmony: NOTE.D4, drum: "shime" },
      { lead: NOTE.E5, leadDur: 0.24, bass: NOTE.E2, bassDur: 0.35 },
      { lead: NOTE.G5, leadDur: 0.32, bass: NOTE.G2, bassDur: 0.5, drum: "taiko" },
      { lead: NOTE.E5, leadDur: 0.24 },
      { lead: NOTE.D5, leadDur: 0.42, harmony: NOTE.A4, drum: "hyoshigi" },
      { bass: NOTE.A2, bassDur: 0.45 },
      { lead: NOTE.E5, leadDur: 0.3, bass: NOTE.D3, bassDur: 0.5, drum: "taiko" },
      { lead: NOTE.D5, leadDur: 0.48 },
      { harmony: NOTE.A4, drum: "shime" },
      { bass: NOTE.A2, bassDur: 0.3 }
    ]
  },
  quest: {
    bpm: 128,
    stepSubdivision: 2,
    leadWave: "square",
    leadGain: 0.17,
    bassGain: 0.24,
    drumGain: 0.19,
    steps: [
      { lead: NOTE.D5, leadDur: 0.22, bass: NOTE.D3, bassDur: 0.32, drum: "taiko" },
      { lead: NOTE.A4, leadDur: 0.18, drum: "shime" },
      { lead: NOTE.D5, leadDur: 0.22, bass: NOTE.D3, bassDur: 0.25, drum: "hyoshigi" },
      { lead: NOTE.E5, leadDur: 0.22, bass: NOTE.A2, bassDur: 0.25 },
      { lead: NOTE.G5, leadDur: 0.26, harmony: NOTE.D4, bass: NOTE.G2, bassDur: 0.32, drum: "taiko" },
      { lead: NOTE.E5, leadDur: 0.18, drum: "shime" },
      { lead: NOTE.D5, leadDur: 0.24, bass: NOTE.A2, bassDur: 0.28, drum: "hyoshigi" },
      { lead: NOTE.B4, leadDur: 0.2, bass: NOTE.B2, bassDur: 0.22 },
      { lead: NOTE.A4, leadDur: 0.24, bass: NOTE.A2, bassDur: 0.32, drum: "taiko" },
      { lead: NOTE.D5, leadDur: 0.2, drum: "shime" },
      { lead: NOTE.E5, leadDur: 0.24, bass: NOTE.E3, bassDur: 0.26, drum: "hyoshigi" },
      { lead: NOTE.G5, leadDur: 0.22, bass: NOTE.G2, bassDur: 0.26 },
      { lead: NOTE.A5, leadDur: 0.3, harmony: NOTE.E4, bass: NOTE.A2, bassDur: 0.34, drum: "taiko" },
      { lead: NOTE.G5, leadDur: 0.18, drum: "shime" },
      { lead: NOTE.E5, leadDur: 0.26, bass: NOTE.E2, bassDur: 0.26, drum: "hyoshigi" },
      { bass: NOTE.A2, bassDur: 0.22 },
      { lead: NOTE.A5, leadDur: 0.24, bass: NOTE.D3, bassDur: 0.32, drum: "taiko" },
      { lead: NOTE.Bb5, leadDur: 0.2, drum: "shime" },
      { lead: NOTE.A5, leadDur: 0.22, harmony: NOTE.D4, bass: NOTE.D3, bassDur: 0.26, drum: "hyoshigi" },
      { lead: NOTE.G5, leadDur: 0.22, bass: NOTE.G2, bassDur: 0.26 },
      { lead: NOTE.A5, leadDur: 0.26, bass: NOTE.A2, bassDur: 0.32, drum: "taiko" },
      { lead: NOTE.G5, leadDur: 0.18, drum: "shime" },
      { lead: NOTE.Eb5, leadDur: 0.24, bass: NOTE.Bb2, bassDur: 0.28, drum: "hyoshigi" },
      { lead: NOTE.D5, leadDur: 0.22, bass: NOTE.A2, bassDur: 0.22 },
      { lead: NOTE.G5, leadDur: 0.24, bass: NOTE.G2, bassDur: 0.32, drum: "taiko" },
      { lead: NOTE.A5, leadDur: 0.2, drum: "shime" },
      { lead: NOTE.D6, leadDur: 0.28, harmony: NOTE.A4, bass: NOTE.D3, bassDur: 0.26, drum: "hyoshigi" },
      { lead: NOTE.A5, leadDur: 0.2, bass: NOTE.A2, bassDur: 0.24 },
      { lead: NOTE.G5, leadDur: 0.22, bass: NOTE.G2, bassDur: 0.3, drum: "taiko" },
      { lead: NOTE.E5, leadDur: 0.2, drum: "shime" },
      { lead: NOTE.D5, leadDur: 0.34, harmony: NOTE.A4, bass: NOTE.D3, bassDur: 0.35, drum: "taiko" },
      { bass: NOTE.A2, bassDur: 0.2, drum: "hyoshigi" }
    ]
  },
  dojo: {
    bpm: 92,
    stepSubdivision: 2,
    leadWave: "triangle",
    leadGain: 0.22,
    bassGain: 0.18,
    drumGain: 0.1,
    steps: [
      { lead: NOTE.D5, leadDur: 0.48, bass: NOTE.D3, bassDur: 0.85, drum: "hyoshigi" },
      { lead: NOTE.A4, leadDur: 0.36 },
      { lead: NOTE.E5, leadDur: 0.44, harmony: NOTE.D4 },
      { lead: NOTE.G5, leadDur: 0.4 },
      { lead: NOTE.A5, leadDur: 0.56, bass: NOTE.A2, bassDur: 0.85, drum: "taiko" },
      {},
      { lead: NOTE.G5, leadDur: 0.42, harmony: NOTE.E4 },
      { lead: NOTE.E5, leadDur: 0.38 },
      { lead: NOTE.D5, leadDur: 0.46, bass: NOTE.G2, bassDur: 0.85, drum: "hyoshigi" },
      { lead: NOTE.B4, leadDur: 0.36 },
      { lead: NOTE.D5, leadDur: 0.44, harmony: NOTE.G4 },
      { lead: NOTE.E5, leadDur: 0.4 },
      { lead: NOTE.D5, leadDur: 0.58, bass: NOTE.D3, bassDur: 0.85, drum: "taiko" },
      {},
      { lead: NOTE.A4, leadDur: 0.48, harmony: NOTE.D4 },
      {},
      { lead: NOTE.G5, leadDur: 0.44, bass: NOTE.G2, bassDur: 0.85, drum: "hyoshigi" },
      { lead: NOTE.A5, leadDur: 0.36 },
      { lead: NOTE.B5, leadDur: 0.46, harmony: NOTE.G4 },
      { lead: NOTE.A5, leadDur: 0.38 },
      { lead: NOTE.G5, leadDur: 0.48, bass: NOTE.E3, bassDur: 0.85, drum: "taiko" },
      { lead: NOTE.E5, leadDur: 0.36 },
      { lead: NOTE.D5, leadDur: 0.52, harmony: NOTE.A4 },
      {},
      { lead: NOTE.E5, leadDur: 0.44, bass: NOTE.A2, bassDur: 0.85, drum: "hyoshigi" },
      { lead: NOTE.G5, leadDur: 0.36 },
      { lead: NOTE.E5, leadDur: 0.44, harmony: NOTE.A4 },
      { lead: NOTE.D5, leadDur: 0.42 },
      { lead: NOTE.A4, leadDur: 0.62, bass: NOTE.D3, bassDur: 0.9, drum: "taiko" },
      {},
      { lead: NOTE.D5, leadDur: 0.55 },
      {}
    ]
  },
  boss: {
    bpm: 142,
    stepSubdivision: 2,
    leadWave: "square",
    leadGain: 0.19,
    bassGain: 0.26,
    drumGain: 0.23,
    steps: [
      { lead: NOTE.D5, leadDur: 0.18, bass: NOTE.D2, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.Eb5, leadDur: 0.16, bass: NOTE.D3, bassDur: 0.18, drum: "shime" },
      { lead: NOTE.D5, leadDur: 0.18, bass: NOTE.D2, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.A4, leadDur: 0.18, bass: NOTE.A2, bassDur: 0.18, drum: "hyoshigi" },
      { lead: NOTE.Bb4, leadDur: 0.22, harmony: NOTE.D4, bass: NOTE.Bb2, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.A4, leadDur: 0.16, bass: NOTE.A2, bassDur: 0.18, drum: "shime" },
      { lead: NOTE.G4, leadDur: 0.2, bass: NOTE.G2, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.A4, leadDur: 0.18, bass: NOTE.A2, bassDur: 0.18, drum: "hyoshigi" },
      { lead: NOTE.D5, leadDur: 0.2, bass: NOTE.D2, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.G5, leadDur: 0.18, bass: NOTE.D3, bassDur: 0.18, drum: "shime" },
      { lead: NOTE.A5, leadDur: 0.22, harmony: NOTE.Eb4, bass: NOTE.A2, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.Bb5, leadDur: 0.2, bass: NOTE.Bb2, bassDur: 0.18, drum: "hyoshigi" },
      { lead: NOTE.A5, leadDur: 0.22, bass: NOTE.A2, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.G5, leadDur: 0.18, bass: NOTE.G2, bassDur: 0.18, drum: "shime" },
      { lead: NOTE.Eb5, leadDur: 0.22, bass: NOTE.Eb3, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.D5, leadDur: 0.18, bass: NOTE.A2, bassDur: 0.18, drum: "shime" },
      { lead: NOTE.Bb5, leadDur: 0.2, bass: NOTE.Bb2, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.A5, leadDur: 0.16, bass: NOTE.A2, bassDur: 0.18, drum: "shime" },
      { lead: NOTE.G5, leadDur: 0.2, harmony: NOTE.D4, bass: NOTE.G2, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.A5, leadDur: 0.18, bass: NOTE.A2, bassDur: 0.18, drum: "hyoshigi" },
      { lead: NOTE.D6, leadDur: 0.24, harmony: NOTE.A4, bass: NOTE.D3, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.Bb5, leadDur: 0.16, bass: NOTE.Bb2, bassDur: 0.18, drum: "shime" },
      { lead: NOTE.A5, leadDur: 0.22, bass: NOTE.A2, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.G5, leadDur: 0.18, bass: NOTE.G2, bassDur: 0.18, drum: "hyoshigi" },
      { lead: NOTE.Eb5, leadDur: 0.2, bass: NOTE.Eb3, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.D5, leadDur: 0.16, bass: NOTE.D3, bassDur: 0.18, drum: "shime" },
      { lead: NOTE.A4, leadDur: 0.2, bass: NOTE.A2, bassDur: 0.24, drum: "taiko" },
      { lead: NOTE.Bb4, leadDur: 0.18, bass: NOTE.Bb2, bassDur: 0.18, drum: "hyoshigi" },
      { lead: NOTE.D5, leadDur: 0.24, harmony: NOTE.A4, bass: NOTE.D2, bassDur: 0.26, drum: "taiko" },
      { lead: NOTE.Eb5, leadDur: 0.18, bass: NOTE.Eb3, bassDur: 0.18, drum: "taiko" },
      { lead: NOTE.D5, leadDur: 0.26, harmony: NOTE.A4, bass: NOTE.D2, bassDur: 0.28, drum: "taiko" },
      { bass: NOTE.A2, bassDur: 0.18, drum: "shime" }
    ]
  }
};
const BGM_BASE_VOLUME = 0.22;
const BGM_SLOWMO_VOLUME = 0.14;
const BGM_DUCKED_VOLUME = 0.1;
const BGM_NORMAL_CUTOFF = 5400;
const BGM_SLOWMO_CUTOFF = 1350;
const DEFEAT_ECHO_STEPS = [
  { volume: 0.95, rate: 0.92, pitch: 1.02 },
  { volume: 0.58, rate: 0.95, pitch: 0.99 },
  { volume: 0.3, rate: 0.98, pitch: 0.96 },
  { volume: 0.14, rate: 1, pitch: 0.93 }
];

export class AudioEngine {
  ctx = null;
  masterGain = null;
  sfxGain = null;
  bgmGain = null;
  bgmFilter = null;
  noiseBuffer = null;
  muted = false;
  unlocked = false;
  bgmMode = null;
  bgmTimer = null;
  bgmStepIndex = 0;
  bgmNextNoteTime = 0;
  isSlowMo = false;
  isSpeechDucked = false;
  duckRestoreTimer = null;
  cachedJapaneseVoice = null;
  voicesListenerAttached = false;
  echoTimers = [];
  echoSessionId = 0;
  isBrowser() {
    return typeof window !== "undefined";
  }
  getAudioContextCtor() {
    if (!this.isBrowser()) {
      return null;
    }
    const win = window;
    return win.AudioContext ?? win.webkitAudioContext ?? null;
  }
  ensureContext() {
    if (this.ctx) {
      return this.ctx;
    }
    const Ctor = this.getAudioContextCtor();
    if (!Ctor) {
      return null;
    }
    try {
      const ctx = new Ctor;
      const masterGain = ctx.createGain();
      masterGain.gain.value = this.muted ? 0 : 1;
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.15;
      const sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.72;
      const bgmFilter = ctx.createBiquadFilter();
      bgmFilter.type = "lowpass";
      bgmFilter.frequency.value = this.isSlowMo ? BGM_SLOWMO_CUTOFF : BGM_NORMAL_CUTOFF;
      bgmFilter.Q.value = 0.8;
      const bgmGain = ctx.createGain();
      bgmGain.gain.value = this.computeTargetBgmGain();
      sfxGain.connect(masterGain);
      bgmGain.connect(bgmFilter);
      bgmFilter.connect(masterGain);
      masterGain.connect(compressor);
      compressor.connect(ctx.destination);
      this.ctx = ctx;
      this.masterGain = masterGain;
      this.sfxGain = sfxGain;
      this.bgmGain = bgmGain;
      this.bgmFilter = bgmFilter;
      this.noiseBuffer = this.createNoiseBuffer(ctx);
      return ctx;
    } catch {
      return null;
    }
  }
  createNoiseBuffer(ctx) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * 1));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0;i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }
  computeTargetBgmGain() {
    if (this.isSpeechDucked) {
      return BGM_DUCKED_VOLUME;
    }
    return this.isSlowMo ? BGM_SLOWMO_VOLUME : BGM_BASE_VOLUME;
  }
  updateBgmMix() {
    if (!this.ctx || !this.bgmGain || !this.bgmFilter) {
      return;
    }
    const now = this.ctx.currentTime;
    const targetGain = this.computeTargetBgmGain();
    const targetCutoff = this.isSlowMo ? BGM_SLOWMO_CUTOFF : BGM_NORMAL_CUTOFF;
    this.bgmGain.gain.setTargetAtTime(targetGain, now, 0.08);
    this.bgmFilter.frequency.setTargetAtTime(targetCutoff, now, 0.12);
  }
  duckBgmTemporarily(durationMs) {
    if (this.duckRestoreTimer !== null) {
      clearTimeout(this.duckRestoreTimer);
      this.duckRestoreTimer = null;
    }
    this.isSpeechDucked = true;
    this.updateBgmMix();
    this.duckRestoreTimer = setTimeout(() => {
      this.duckRestoreTimer = null;
      this.isSpeechDucked = false;
      this.updateBgmMix();
    }, durationMs);
  }
  unlock() {
    if (!this.isBrowser()) {
      return;
    }
    const ctx = this.ensureContext();
    if (ctx) {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      if (!this.unlocked) {
        try {
          const silentBuffer = ctx.createBuffer(1, 1, 22050);
          const source = ctx.createBufferSource();
          source.buffer = silentBuffer;
          source.connect(ctx.destination);
          source.start(0);
          source.onended = () => {
            try {
              source.disconnect();
            } catch {}
          };
          this.unlocked = true;
        } catch {}
      }
      if (this.bgmMode && this.bgmTimer !== null) {
        this.bgmNextNoteTime = Math.max(this.bgmNextNoteTime, ctx.currentTime + 0.04);
      }
    }
    this.primeSpeechVoices();
  }
  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.02);
    }
    if (this.muted) {
      this.stopAllSpeech();
    }
  }
  isMuted() {
    return this.muted;
  }
  getCurrentBgmMode() {
    return this.bgmMode;
  }
  isSlowMoActive() {
    return this.isSlowMo;
  }
  readySfxContext() {
    if (this.muted || !this.isBrowser()) {
      return null;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) {
      return null;
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }
  scheduleTone(options) {
    const {
      ctx,
      destination,
      type,
      startFreq,
      endFreq,
      startTime,
      duration,
      peakGain,
      attack = 0.005,
      filterCutoff,
      filterEndCutoff,
      filterType = "lowpass",
      filterQ = 1
    } = options;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    const safeStartFreq = Math.max(20, startFreq);
    osc.frequency.setValueAtTime(safeStartFreq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }
    const safePeak = Math.max(0.0005, peakGain);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(safePeak, startTime + Math.min(attack, duration * 0.4));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    let filter = null;
    if (filterCutoff !== undefined) {
      filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.Q.value = filterQ;
      filter.frequency.setValueAtTime(Math.max(40, filterCutoff), startTime);
      if (filterEndCutoff !== undefined) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, filterEndCutoff), startTime + duration);
      }
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
    osc.onended = () => {
      try {
        osc.disconnect();
        if (filter) {
          filter.disconnect();
        }
        gain.disconnect();
      } catch {}
    };
  }
  scheduleNoise(options) {
    const {
      ctx,
      destination,
      startTime,
      duration,
      peakGain,
      attack = 0.004,
      filterType,
      startCutoff,
      endCutoff,
      q = 1.2
    } = options;
    if (!this.noiseBuffer) {
      return;
    }
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(Math.max(40, startCutoff), startTime);
    if (endCutoff !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endCutoff), startTime + duration);
    }
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(Math.max(0.0005, peakGain), startTime + Math.min(attack, duration * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    source.start(startTime);
    source.stop(startTime + duration + 0.02);
    source.onended = () => {
      try {
        source.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {}
    };
  }
  playSlash(skin) {
    const ctx = this.readySfxContext();
    if (!ctx || !this.sfxGain) {
      return;
    }
    const now = ctx.currentTime;
    const dest = this.sfxGain;
    if (skin === "ninja") {
      this.scheduleNoise({
        ctx,
        destination: dest,
        startTime: now,
        duration: 0.095,
        peakGain: 0.42,
        attack: 0.003,
        filterType: "bandpass",
        startCutoff: 5200,
        endCutoff: 1450,
        q: 2.2
      });
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "sine",
        startFreq: 2150,
        endFreq: 860,
        startTime: now,
        duration: 0.09,
        peakGain: 0.18,
        attack: 0.002
      });
      const second = now + 0.072;
      this.scheduleNoise({
        ctx,
        destination: dest,
        startTime: second,
        duration: 0.11,
        peakGain: 0.48,
        attack: 0.003,
        filterType: "bandpass",
        startCutoff: 6400,
        endCutoff: 1700,
        q: 2.5
      });
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "triangle",
        startFreq: 2850,
        endFreq: 1220,
        startTime: second,
        duration: 0.1,
        peakGain: 0.2,
        attack: 0.002
      });
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "sine",
        startFreq: 4200,
        endFreq: 3400,
        startTime: second + 0.01,
        duration: 0.14,
        peakGain: 0.1,
        attack: 0.002
      });
      return;
    }
    this.scheduleNoise({
      ctx,
      destination: dest,
      startTime: now,
      duration: 0.23,
      peakGain: 0.52,
      attack: 0.005,
      filterType: "bandpass",
      startCutoff: 2800,
      endCutoff: 420,
      q: 1.5
    });
    this.scheduleTone({
      ctx,
      destination: dest,
      type: "sawtooth",
      startFreq: 240,
      endFreq: 64,
      startTime: now,
      duration: 0.17,
      peakGain: 0.28,
      attack: 0.004,
      filterCutoff: 1100,
      filterEndCutoff: 240
    });
    const ringStart = now + 0.025;
    this.scheduleTone({
      ctx,
      destination: dest,
      type: "sine",
      startFreq: 2560,
      endFreq: 2480,
      startTime: ringStart,
      duration: 0.34,
      peakGain: 0.16,
      attack: 0.002
    });
    this.scheduleTone({
      ctx,
      destination: dest,
      type: "triangle",
      startFreq: 3840,
      endFreq: 3720,
      startTime: ringStart,
      duration: 0.28,
      peakGain: 0.11,
      attack: 0.002
    });
    this.scheduleTone({
      ctx,
      destination: dest,
      type: "sine",
      startFreq: 5280,
      endFreq: 5110,
      startTime: ringStart,
      duration: 0.2,
      peakGain: 0.08,
      attack: 0.002
    });
  }
  playHurt() {
    const ctx = this.readySfxContext();
    if (!ctx || !this.sfxGain) {
      return;
    }
    const now = ctx.currentTime;
    const dest = this.sfxGain;
    this.scheduleNoise({
      ctx,
      destination: dest,
      startTime: now,
      duration: 0.15,
      peakGain: 0.45,
      attack: 0.002,
      filterType: "bandpass",
      startCutoff: 1050,
      endCutoff: 240,
      q: 1.8
    });
    this.scheduleTone({
      ctx,
      destination: dest,
      type: "triangle",
      startFreq: 135,
      endFreq: 46,
      startTime: now,
      duration: 0.16,
      peakGain: 0.38,
      attack: 0.002
    });
    const steps = [330, 262, 196, 131];
    steps.forEach((freq, idx) => {
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "square",
        startFreq: freq,
        endFreq: freq * 0.92,
        startTime: now + idx * 0.06,
        duration: 0.075,
        peakGain: 0.22 - idx * 0.025,
        attack: 0.003,
        filterCutoff: 1600
      });
    });
  }
  playSlowMoEntry() {
    const ctx = this.readySfxContext();
    if (!ctx || !this.sfxGain) {
      return;
    }
    const now = ctx.currentTime;
    const dest = this.sfxGain;
    this.scheduleTone({
      ctx,
      destination: dest,
      type: "triangle",
      startFreq: 165,
      endFreq: 38,
      startTime: now,
      duration: 0.48,
      peakGain: 0.48,
      attack: 0.008
    });
    this.scheduleTone({
      ctx,
      destination: dest,
      type: "sine",
      startFreq: 88,
      endFreq: 32,
      startTime: now,
      duration: 0.5,
      peakGain: 0.34,
      attack: 0.01
    });
    this.scheduleNoise({
      ctx,
      destination: dest,
      startTime: now,
      duration: 0.46,
      peakGain: 0.32,
      attack: 0.03,
      filterType: "bandpass",
      startCutoff: 2400,
      endCutoff: 180,
      q: 3.2
    });
    this.scheduleTone({
      ctx,
      destination: dest,
      type: "sine",
      startFreq: NOTE.D4,
      endFreq: NOTE.D4 * 0.97,
      startTime: now + 0.04,
      duration: 0.36,
      peakGain: 0.1,
      attack: 0.02
    });
    this.scheduleTone({
      ctx,
      destination: dest,
      type: "sine",
      startFreq: NOTE.Eb4,
      endFreq: NOTE.Eb4 * 0.97,
      startTime: now + 0.04,
      duration: 0.34,
      peakGain: 0.08,
      attack: 0.02
    });
  }
  playHeartPickup() {
    const ctx = this.readySfxContext();
    if (!ctx || !this.sfxGain) {
      return;
    }
    const now = ctx.currentTime;
    const dest = this.sfxGain;
    const notes = [NOTE.D5, NOTE.Fs5, NOTE.A5, NOTE.B5, NOTE.D6, NOTE.Fs6];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.055;
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "triangle",
        startFreq: freq,
        startTime: t,
        duration: 0.24,
        peakGain: 0.24,
        attack: 0.004
      });
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "sine",
        startFreq: freq * 2,
        startTime: t + 0.008,
        duration: 0.18,
        peakGain: 0.09,
        attack: 0.004
      });
    });
  }
  playUiTap() {
    const ctx = this.readySfxContext();
    if (!ctx || !this.sfxGain) {
      return;
    }
    const now = ctx.currentTime;
    const dest = this.sfxGain;
    this.scheduleTone({
      ctx,
      destination: dest,
      type: "square",
      startFreq: 880,
      endFreq: 1320,
      startTime: now,
      duration: 0.045,
      peakGain: 0.14,
      attack: 0.002,
      filterCutoff: 3200
    });
    this.scheduleTone({
      ctx,
      destination: dest,
      type: "triangle",
      startFreq: 1320,
      startTime: now + 0.015,
      duration: 0.04,
      peakGain: 0.11,
      attack: 0.002
    });
  }
  playStageClear() {
    const ctx = this.readySfxContext();
    if (!ctx || !this.sfxGain) {
      return;
    }
    const now = ctx.currentTime;
    const dest = this.sfxGain;
    const melody = [
      { freq: NOTE.D5, offset: 0, dur: 0.14, bass: NOTE.D3, taiko: true },
      { freq: NOTE.E5, offset: 0.12, dur: 0.14 },
      { freq: NOTE.G5, offset: 0.24, dur: 0.16, bass: NOTE.G3, taiko: true },
      { freq: NOTE.A5, offset: 0.38, dur: 0.2, bass: NOTE.A3 },
      { freq: NOTE.B5, offset: 0.56, dur: 0.16, taiko: true },
      { freq: NOTE.A5, offset: 0.7, dur: 0.14 },
      { freq: NOTE.D6, offset: 0.84, dur: 0.72, bass: NOTE.D3, taiko: true }
    ];
    for (const note of melody) {
      const t = now + note.offset;
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "square",
        startFreq: note.freq,
        startTime: t,
        duration: note.dur,
        peakGain: 0.2,
        attack: 0.006,
        filterCutoff: 3400
      });
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "triangle",
        startFreq: note.freq * 0.5,
        startTime: t,
        duration: note.dur,
        peakGain: 0.16,
        attack: 0.006
      });
      if (note.bass) {
        this.scheduleTone({
          ctx,
          destination: dest,
          type: "triangle",
          startFreq: note.bass,
          startTime: t,
          duration: Math.max(0.24, note.dur),
          peakGain: 0.26,
          attack: 0.008
        });
      }
      if (note.taiko) {
        this.playDrumHit(ctx, dest, "taiko", t, 0.24);
      }
    }
    const chordTime = now + 0.84;
    [NOTE.A5, NOTE.Fs5, NOTE.D6].forEach((freq) => {
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "sine",
        startFreq: freq,
        startTime: chordTime,
        duration: 0.78,
        peakGain: 0.12,
        attack: 0.015
      });
    });
  }
  playStageDefeat() {
    const ctx = this.readySfxContext();
    if (!ctx || !this.sfxGain) {
      return;
    }
    const now = ctx.currentTime;
    const dest = this.sfxGain;
    const cadence = [
      { freq: NOTE.A4, bass: NOTE.D3, offset: 0, dur: 0.24 },
      { freq: NOTE.G4, bass: NOTE.G2, offset: 0.24, dur: 0.24 },
      { freq: NOTE.Eb4, bass: NOTE.Bb2, offset: 0.48, dur: 0.28 },
      { freq: NOTE.D4, bass: NOTE.A2, offset: 0.78, dur: 0.26 },
      { freq: NOTE.D3, bass: NOTE.D2, offset: 1.04, dur: 0.62 }
    ];
    for (const step of cadence) {
      const t = now + step.offset;
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "square",
        startFreq: step.freq,
        endFreq: step.freq * 0.985,
        startTime: t,
        duration: step.dur,
        peakGain: 0.19,
        attack: 0.008,
        filterCutoff: 1900
      });
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "triangle",
        startFreq: step.bass,
        startTime: t,
        duration: step.dur + 0.08,
        peakGain: 0.26,
        attack: 0.01
      });
    }
    this.playDrumHit(ctx, dest, "taiko", now + 1.04, 0.28);
  }
  playDojoUnlock() {
    const ctx = this.readySfxContext();
    if (!ctx || !this.sfxGain) {
      return;
    }
    const now = ctx.currentTime;
    const dest = this.sfxGain;
    const kotoNotes = [NOTE.D4, NOTE.A4, NOTE.D5, NOTE.E5, NOTE.G5, NOTE.A5, NOTE.D6];
    kotoNotes.forEach((freq, idx) => {
      const t = now + idx * 0.045;
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "sawtooth",
        startFreq: freq,
        startTime: t,
        duration: 0.36,
        peakGain: 0.14,
        attack: 0.003,
        filterCutoff: freq * 5,
        filterEndCutoff: freq * 1.4
      });
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "triangle",
        startFreq: freq,
        startTime: t,
        duration: 0.42,
        peakGain: 0.16,
        attack: 0.004
      });
    });
    const bellTime = now + kotoNotes.length * 0.045;
    [NOTE.D6, NOTE.A6, NOTE.E6].forEach((freq, idx) => {
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "sine",
        startFreq: freq,
        startTime: bellTime + idx * 0.015,
        duration: 0.65,
        peakGain: 0.12 - idx * 0.025,
        attack: 0.005
      });
    });
  }
  startBgm(mode) {
    if (this.bgmMode === mode && this.bgmTimer !== null) {
      return;
    }
    this.stopBgm();
    this.bgmMode = mode;
    this.bgmStepIndex = 0;
    if (!this.isBrowser()) {
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }
    this.updateBgmMix();
    this.bgmNextNoteTime = ctx.currentTime + 0.06;
    this.bgmTimer = setInterval(() => {
      this.scheduleBgmLookahead();
    }, 35);
  }
  stopBgm() {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.bgmMode = null;
    this.bgmStepIndex = 0;
  }
  setSlowMoTempo(isSlowMo) {
    this.isSlowMo = Boolean(isSlowMo);
    this.updateBgmMix();
  }
  scheduleBgmLookahead() {
    if (!this.ctx || !this.bgmGain || !this.bgmMode) {
      return;
    }
    if (this.ctx.state !== "running") {
      this.bgmNextNoteTime = this.ctx.currentTime + 0.05;
      return;
    }
    const track = BGM_TRACKS[this.bgmMode];
    const effectiveBpm = this.isSlowMo ? track.bpm * 0.62 : track.bpm;
    const stepDurationSec = 60 / effectiveBpm / track.stepSubdivision;
    const lookaheadSec = 0.12;
    if (this.bgmNextNoteTime < this.ctx.currentTime - 0.25) {
      this.bgmNextNoteTime = this.ctx.currentTime + 0.04;
    }
    while (this.bgmNextNoteTime < this.ctx.currentTime + lookaheadSec) {
      const step = track.steps[this.bgmStepIndex % track.steps.length];
      if (!this.muted && step) {
        this.playBgmStep(this.ctx, this.bgmGain, track, step, this.bgmNextNoteTime, stepDurationSec);
      }
      this.bgmNextNoteTime += stepDurationSec;
      this.bgmStepIndex = (this.bgmStepIndex + 1) % track.steps.length;
    }
  }
  playBgmStep(ctx, dest, track, step, time, stepDurationSec) {
    const durScale = this.isSlowMo ? 1.35 : 1;
    if (step.lead) {
      const dur = Math.max(0.09, (step.leadDur ?? stepDurationSec * 0.9) * durScale);
      this.scheduleTone({
        ctx,
        destination: dest,
        type: track.leadWave,
        startFreq: step.lead,
        startTime: time,
        duration: dur,
        peakGain: track.leadGain,
        attack: 0.004,
        filterCutoff: step.lead * 4.5,
        filterEndCutoff: step.lead * 1.4
      });
    }
    if (step.harmony) {
      const dur = Math.max(0.12, stepDurationSec * 1.4 * durScale);
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "triangle",
        startFreq: step.harmony,
        startTime: time,
        duration: dur,
        peakGain: track.leadGain * 0.48,
        attack: 0.008
      });
    }
    if (step.bass) {
      const dur = Math.max(0.12, (step.bassDur ?? stepDurationSec * 1.1) * durScale);
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "triangle",
        startFreq: step.bass,
        startTime: time,
        duration: dur,
        peakGain: track.bassGain,
        attack: 0.006
      });
    }
    if (step.drum) {
      this.playDrumHit(ctx, dest, step.drum, time, track.drumGain);
    }
  }
  playDrumHit(ctx, dest, drum, time, gain) {
    if (drum === "taiko") {
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "sine",
        startFreq: 138,
        endFreq: 52,
        startTime: time,
        duration: 0.13,
        peakGain: gain * 1.35,
        attack: 0.003
      });
      this.scheduleNoise({
        ctx,
        destination: dest,
        startTime: time,
        duration: 0.045,
        peakGain: gain * 0.45,
        attack: 0.002,
        filterType: "bandpass",
        startCutoff: 420,
        endCutoff: 190,
        q: 1.4
      });
      return;
    }
    if (drum === "shime") {
      this.scheduleNoise({
        ctx,
        destination: dest,
        startTime: time,
        duration: 0.055,
        peakGain: gain * 0.65,
        attack: 0.002,
        filterType: "highpass",
        startCutoff: 1900,
        q: 1.2
      });
      return;
    }
    this.scheduleTone({
      ctx,
      destination: dest,
      type: "triangle",
      startFreq: 1780,
      endFreq: 1640,
      startTime: time,
      duration: 0.04,
      peakGain: gain * 0.55,
      attack: 0.001
    });
  }
  hasSpeechSynthesis() {
    return this.isBrowser() && typeof window.speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined";
  }
  primeSpeechVoices() {
    if (!this.hasSpeechSynthesis()) {
      return;
    }
    try {
      const synth = window.speechSynthesis;
      this.selectBestJapaneseVoice(synth.getVoices());
      if (!this.voicesListenerAttached && typeof synth.addEventListener === "function") {
        this.voicesListenerAttached = true;
        synth.addEventListener("voiceschanged", () => {
          try {
            this.selectBestJapaneseVoice(synth.getVoices());
          } catch {}
        });
      }
    } catch {}
  }
  selectBestJapaneseVoice(voices) {
    if (!voices || voices.length === 0) {
      return this.cachedJapaneseVoice;
    }
    const jaVoices = voices.filter((voice) => voice.lang.toLowerCase().startsWith("ja"));
    if (jaVoices.length === 0) {
      return null;
    }
    const scoreVoice = (voice) => {
      let score = 0;
      const lang = voice.lang.toLowerCase();
      const name = voice.name.toLowerCase();
      if (lang === "ja-jp")
        score += 20;
      if (voice.localService)
        score += 8;
      if (name.includes("kyoko") || name.includes("otoya") || name.includes("nanami") || name.includes("haruka") || name.includes("o-ren") || name.includes("google 日本語")) {
        score += 15;
      }
      if (voice.default)
        score += 3;
      return score;
    };
    const best = [...jaVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] ?? null;
    this.cachedJapaneseVoice = best;
    return best;
  }
  getJapaneseVoice() {
    if (this.cachedJapaneseVoice) {
      return this.cachedJapaneseVoice;
    }
    if (!this.hasSpeechSynthesis()) {
      return null;
    }
    try {
      return this.selectBestJapaneseVoice(window.speechSynthesis.getVoices());
    } catch {
      return null;
    }
  }
  playPhoneticChimeFallback(text, volume = 0.85, pitchScale = 1) {
    const ctx = this.readySfxContext();
    if (!ctx || !this.sfxGain) {
      return;
    }
    const now = ctx.currentTime;
    const dest = this.sfxGain;
    const chars = Array.from(text.trim()).slice(0, 5);
    const count = Math.max(1, chars.length);
    for (let i = 0;i < count; i += 1) {
      const code = chars[i]?.codePointAt(0) ?? 12354;
      const baseFreq = YO_FALLBACK_SCALE[(code + i) % YO_FALLBACK_SCALE.length] * pitchScale;
      const t = now + i * 0.085;
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "triangle",
        startFreq: baseFreq,
        startTime: t,
        duration: 0.22,
        peakGain: Math.min(0.28, 0.24 * Math.max(0.05, volume)),
        attack: 0.005,
        filterCutoff: baseFreq * 3.5
      });
      this.scheduleTone({
        ctx,
        destination: dest,
        type: "sine",
        startFreq: baseFreq * 1.5,
        startTime: t + 0.006,
        duration: 0.16,
        peakGain: Math.min(0.12, 0.1 * Math.max(0.05, volume)),
        attack: 0.005
      });
    }
  }
  playEchoTailChime(text, volume, stepIndex) {
    const ctx = this.readySfxContext();
    if (!ctx || !this.sfxGain) {
      return;
    }
    const now = ctx.currentTime;
    const dest = this.sfxGain;
    const code = text.codePointAt(0) ?? 12354;
    const baseFreq = YO_FALLBACK_SCALE[code % YO_FALLBACK_SCALE.length];
    const freq = baseFreq * (1 - stepIndex * 0.018);
    this.scheduleTone({
      ctx,
      destination: dest,
      type: "sine",
      startFreq: freq,
      endFreq: freq * 0.99,
      startTime: now + 0.03,
      duration: 0.28 + stepIndex * 0.04,
      peakGain: Math.max(0.012, 0.085 * volume),
      attack: 0.012,
      filterCutoff: Math.max(700, 2600 - stepIndex * 450),
      filterType: "bandpass",
      filterQ: 1.6
    });
  }
  speakSingleUtterance(text, options, cancelPrior, sessionId) {
    if (this.muted) {
      return;
    }
    const clampedVol = Math.max(0, Math.min(1, options.volume));
    const clampedRate = Math.max(0.5, Math.min(2, options.rate));
    const clampedPitch = Math.max(0.5, Math.min(2, options.pitch));
    if (!this.hasSpeechSynthesis()) {
      this.playPhoneticChimeFallback(text, clampedVol, clampedPitch);
      return;
    }
    try {
      const synth = window.speechSynthesis;
      if (cancelPrior) {
        synth.cancel();
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ja-JP";
      utterance.rate = clampedRate;
      utterance.volume = clampedVol;
      utterance.pitch = clampedPitch;
      const voice = this.getJapaneseVoice();
      if (voice) {
        utterance.voice = voice;
      }
      utterance.onerror = (event) => {
        const err = event?.error;
        if (err === "canceled" || err === "interrupted") {
          return;
        }
        if (sessionId !== undefined && sessionId !== this.echoSessionId) {
          return;
        }
        if (!this.muted) {
          this.playPhoneticChimeFallback(text, clampedVol, clampedPitch);
        }
      };
      synth.speak(utterance);
    } catch {
      this.playPhoneticChimeFallback(text, clampedVol, clampedPitch);
    }
  }
  speakJapanese(text, options) {
    const trimmed = text.trim();
    if (this.muted || !trimmed) {
      return;
    }
    this.duckBgmTemporarily(950);
    this.speakSingleUtterance(trimmed, {
      rate: options?.rate ?? 0.9,
      volume: options?.volume ?? 0.95,
      pitch: options?.pitch ?? 1
    }, true);
  }
  playDefeatEcho(text) {
    this.stopAllSpeech();
    const trimmed = text.trim();
    if (this.muted || !trimmed) {
      return;
    }
    const sessionId = this.echoSessionId;
    const charCount = Array.from(trimmed).length;
    const intervalMs = charCount <= 5 ? 420 : Math.min(920, 420 + (charCount - 5) * 60);
    const totalEchoDurationMs = intervalMs * DEFEAT_ECHO_STEPS.length + 350;
    this.duckBgmTemporarily(totalEchoDurationMs);
    DEFEAT_ECHO_STEPS.forEach((step, idx) => {
      const delayMs = idx * intervalMs;
      const runEchoStep = () => {
        if (this.muted || sessionId !== this.echoSessionId) {
          return;
        }
        this.playEchoTailChime(trimmed, step.volume, idx);
        this.speakSingleUtterance(trimmed, {
          rate: step.rate,
          volume: step.volume,
          pitch: step.pitch
        }, true, sessionId);
      };
      if (delayMs === 0) {
        runEchoStep();
      } else {
        const timer = setTimeout(runEchoStep, delayMs);
        this.echoTimers.push(timer);
      }
    });
  }
  stopAllSpeech() {
    this.echoSessionId += 1;
    for (const timer of this.echoTimers) {
      clearTimeout(timer);
    }
    this.echoTimers = [];
    if (this.duckRestoreTimer !== null) {
      clearTimeout(this.duckRestoreTimer);
      this.duckRestoreTimer = null;
    }
    this.isSpeechDucked = false;
    this.updateBgmMix();
    if (this.hasSpeechSynthesis()) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  }
  dispose() {
    this.stopBgm();
    this.stopAllSpeech();
    if (this.ctx) {
      const ctx = this.ctx;
      this.ctx = null;
      this.masterGain = null;
      this.sfxGain = null;
      this.bgmGain = null;
      this.bgmFilter = null;
      this.noiseBuffer = null;
      this.unlocked = false;
      ctx.close().catch(() => {});
    }
  }
}
export const audioEngine = new AudioEngine;
