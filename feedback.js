// Birleşme anı için ses ve titreşim.
// Ses dosyası yok: sesler Web Audio ile anında üretilir.

const SOUND_KEY = 'birlestir-sound';
const HAPTIC_KEY = 'birlestir-haptic';

export const settings = {
  sound: localStorage.getItem(SOUND_KEY) !== 'off',
  haptic: localStorage.getItem(HAPTIC_KEY) !== 'off',
};

export function setSound(on) {
  settings.sound = on;
  localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
  if (on) unlockAudio();
}

export function setHaptic(on) {
  settings.haptic = on;
  localStorage.setItem(HAPTIC_KEY, on ? 'on' : 'off');
}

// ---------- Titreşim ----------

const canVibrate = typeof navigator.vibrate === 'function';

// iOS Safari navigator.vibrate'i desteklemiyor. iOS 18+'da "switch" tipi bir
// onay kutusunu tıklamak sistemin hafif dokunsal geri bildirimini tetikliyor.
// Sadece bir dokunma/tuş olayı sırasında çağrılınca çalışır.
function iosTap() {
  const label = document.createElement('label');
  label.ariaHidden = 'true';
  label.style.display = 'none';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('switch', '');
  label.appendChild(input);
  document.head.appendChild(label);
  label.click();
  label.remove();
}

// strength: 1 = hafif (birleşme), 2 = güçlü (kazanma)
export function haptic(strength = 1) {
  if (!settings.haptic) return;
  if (canVibrate) {
    navigator.vibrate(strength > 1 ? [30, 60, 30, 60, 50] : 18);
    return;
  }
  iosTap();
  if (strength > 1) {
    // Kazanınca birkaç vuruş. Zamanlayıcıyla çağrılanlar iOS'ta çalışmayabilir;
    // ilk vuruş her zaman dokunma anında olur.
    setTimeout(iosTap, 120);
    setTimeout(iosTap, 240);
  }
}

// ---------- Ses ----------

let ctx = null;

// iOS sesi ancak bir dokunma sırasında başlatmaya izin verir.
export function unlockAudio() {
  if (!settings.sound) return;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
}

// Tahta "tok" sesi: hızlı düşen bir ton + kısa sürtünme sesi.
// level: birleşen taşın log2 değeri (4 -> 2, 1024 -> 10); büyüdükçe ton yükselir.
export function mergeSound(level) {
  if (!settings.sound || !ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime;
  const freq = 180 * Math.pow(2, (level - 2) / 4);

  const out = ctx.createGain();
  out.gain.value = 0.5;
  out.connect(ctx.destination);

  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq * 1.6, t);
  osc.frequency.exponentialRampToValueAtTime(freq, t + 0.05);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.9, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 0.18);

  // Kuru yaprak hışırtısı gibi çok kısa, filtrelenmiş gürültü
  const len = Math.floor(ctx.sampleRate * 0.04);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const noise = ctx.createBufferSource();
  noise.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = freq * 4;
  bp.Q.value = 1.2;
  const ng = ctx.createGain();
  ng.gain.value = 0.35;
  noise.connect(bp).connect(ng).connect(out);
  noise.start(t);
}

// Kazanınca kısa, yükselen bir zil melodisi
export function winSound() {
  if (!settings.sound || !ctx || ctx.state !== 'running') return;
  const t0 = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    const t = t0 + i * 0.11;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.55);
  });
}
