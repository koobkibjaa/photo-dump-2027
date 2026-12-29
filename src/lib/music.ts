/**
 * เพลงพื้นหลังแต่งขึ้นใหม่ทั้งทำนอง สังเคราะห์เสียงกล่องดนตรีในเบราว์เซอร์
 * ไม่มีไฟล์เสียงให้โหลดและไม่มีลิขสิทธิ์ของคนอื่น
 */
const BEAT = 60 / 88;
const BEATS_PER_BAR = 3;

/** คอร์ดของแต่ละห้อง (เลขโน้ต MIDI) เบส + โน้ตกระจาย */
const CHORDS: number[][] = [
  [41, 60, 64, 69], [45, 60, 64, 67], [46, 62, 65, 69], [48, 62, 65, 67],
  [41, 60, 64, 69], [38, 60, 65, 69], [43, 58, 62, 65], [48, 58, 64, 67],
  [46, 62, 65, 69], [45, 60, 64, 67], [43, 58, 62, 65], [41, 57, 60, 64],
  [46, 62, 65, 69], [45, 60, 64, 67], [43, 58, 62, 65], [48, 58, 64, 67],
];

/** ทำนอง: [จังหวะเริ่มในห้อง, โน้ต] เว้นช่องไฟให้โปร่งเหมือนหิมะตก */
const MELODY: [number, number][][] = [
  [[0, 84], [1.5, 81], [2, 79]], [[0, 76], [2, 79]], [[0, 77], [1, 81], [2, 86]], [[0, 84]],
  [[0, 81], [1.5, 84], [2, 88]], [[0, 86], [2, 81]], [[0, 82], [1, 79], [2, 77]], [[0, 79]],
  [[0, 89], [1, 86], [2, 81]], [[0, 88], [2, 84]], [[0, 82], [1.5, 86], [2, 82]], [[0, 81]],
  [[0, 77], [1, 81], [2, 86]], [[0, 84], [2, 79]], [[0, 77], [1.5, 79], [2, 82]], [[0, 79], [1.5, 76]],
];

const LOOP = CHORDS.length * BEATS_PER_BAR * BEAT;
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);

/** เสียงซี่โลหะ: เสียงหลักกับฮาร์โมนิกสูงที่ดับเร็ว */
function pluck(ctx: BaseAudioContext, out: AudioNode, note: number, at: number, level: number) {
  for (const [ratio, gain, decay] of [[1, 1, 1.9], [3.98, 0.16, 0.35]]) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.frequency.value = hz(note) * ratio;
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(level * gain, at + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    osc.connect(env).connect(out);
    osc.start(at);
    osc.stop(at + decay);
  }
}

/** เสียงพื้นนุ่มๆ ใต้ทำนอง */
function pad(ctx: BaseAudioContext, out: AudioNode, note: number, at: number, length: number) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.value = hz(note);
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(0.035, at + length * 0.4);
  env.gain.linearRampToValueAtTime(0, at + length * 1.25);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + length * 1.25);
}

export function scheduleLoop(ctx: BaseAudioContext, out: AudioNode, start: number) {
  CHORDS.forEach((chord, bar) => {
    const at = start + bar * BEATS_PER_BAR * BEAT;
    const [bass, ...tones] = chord;
    pluck(ctx, out, bass + 12, at, 0.12);
    tones.forEach((note, i) => {
      pluck(ctx, out, note, at + (i + 0.5) * BEAT, 0.055);
      pad(ctx, out, note, at, BEATS_PER_BAR * BEAT);
    });
    for (const [beat, note] of MELODY[bar]) pluck(ctx, out, note, at + beat * BEAT, 0.2);
  });
}

/** ห้องก้องสังเคราะห์ ให้เสียงฟุ้งๆ */
export function createOutput(ctx: BaseAudioContext): GainNode {
  const input = ctx.createGain();
  const reverb = ctx.createConvolver();
  const wet = ctx.createGain();
  const length = Math.floor(ctx.sampleRate * 2.4);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = impulse.getChannelData(c);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  reverb.buffer = impulse;
  wet.gain.value = 0.35;
  input.connect(ctx.destination);
  input.connect(reverb).connect(wet).connect(ctx.destination);
  return input;
}

const STORAGE_KEY = "music-off";
const listeners = new Set<() => void>();
let context: AudioContext | null = null;
let on = false;

function readMuted() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false; // โหมดส่วนตัวบางเบราว์เซอร์ห้ามใช้ localStorage
  }
}

function boot() {
  const ctx = new AudioContext();
  const out = createOutput(ctx);
  out.gain.value = 0.9;
  let next = ctx.currentTime + 0.15;
  const fill = () => {
    // เวลาของ context หยุดเดินเมื่อพักเพลง คิวจึงไม่ล้น
    while (next < ctx.currentTime + 6) {
      scheduleLoop(ctx, out, next);
      next += LOOP;
    }
  };
  fill();
  window.setInterval(fill, 2000);
  document.addEventListener("visibilitychange", sync);
  return ctx;
}

function sync() {
  if (!context) return;
  const run = on && !document.hidden;
  (run ? context.resume() : context.suspend()).catch(() => undefined);
}

function set(value: boolean) {
  on = value;
  if (on && !context && typeof AudioContext !== "undefined") context = boot();
  sync();
  listeners.forEach((l) => l());
}

export const music = {
  /** ต้องเรียกจากการแตะของผู้ใช้ เคารพการปิดเสียงที่เคยเลือกไว้ */
  start: () => set(!readMuted()),
  toggle: () => {
    set(!on);
    try {
      localStorage.setItem(STORAGE_KEY, on ? "0" : "1");
    } catch {
      // จำค่าไม่ได้ก็ยังเปิดปิดได้
    }
  },
  isOn: () => on,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
};
