// Tiny Web Audio tones — no audio files needed.
let ctx = null;
let ringTimer = null;
let ringbackTimer = null;

function audio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freqs, duration, volume = 0.08) {
  const ac = audio();
  if (!ac) return;
  const now = ac.currentTime;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.02);
  gain.gain.setValueAtTime(volume, now + duration - 0.05);
  gain.gain.linearRampToValueAtTime(0, now + duration);
  gain.connect(ac.destination);
  for (const f of freqs) {
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + duration);
  }
}

// Incoming call: two short bright chirps every 2s.
export function startRing() {
  if (ringTimer) return;
  const ring = () => {
    tone([880, 1320], 0.18, 0.06);
    setTimeout(() => tone([880, 1320], 0.18, 0.06), 260);
  };
  ring();
  ringTimer = setInterval(ring, 2000);
}

export function stopRing() {
  clearInterval(ringTimer);
  ringTimer = null;
}

// Outgoing call: soft ringback tone.
export function startRingback() {
  if (ringbackTimer) return;
  const beep = () => tone([440, 480], 1.2, 0.035);
  beep();
  ringbackTimer = setInterval(beep, 3500);
}

export function stopRingback() {
  clearInterval(ringbackTimer);
  ringbackTimer = null;
}

export function playHangup() {
  tone([480, 620], 0.12, 0.05);
  setTimeout(() => tone([380], 0.2, 0.05), 150);
}
