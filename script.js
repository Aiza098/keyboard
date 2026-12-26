const THEMES = [
  { id: 'sage-cat', name: 'Sage Cat', swatch: '#b9c8a6', bg: '#b9c8a6', fx: ['🐾', '✦', '♡'] },
  { id: 'aqua-fish', name: 'Aqua Cats & Fish', swatch: '#2568c4', bg: '#2568c4', fx: ['💧', '🫧', '🐟'] },
  { id: 'ledge-cats', name: 'Ledge Cats', swatch: '#778d96', bg: '#778d96', fx: ['🐾', '✦', '♡'] },
  { id: 'spatial-glass', name: 'Spatial Glass', swatch: '#2b2f38', bg: '#121418', fx: ['✦', '•', '◦'] },
  { id: 'sketch-pup', name: 'Sketch Pup', swatch: '#b8bfc9', bg: '#dce0e6', fx: ['🐾', '✦', '♡'] },
  { id: 'pastel-cat', name: 'Pastel Cat', swatch: '#a9cbe8', bg: '#dceaf5', fx: ['🐾', '✦', '♡'] }
];

const BG_SWATCHES = ['#b9c8a6', '#2568c4', '#778d96', '#121418', '#dce0e6', '#dceaf5'];
const NUMBER_ROW = [
  { normal: '1', shift: '!' }, { normal: '2', shift: '@' }, { normal: '3', shift: '#' },
  { normal: '4', shift: '$' }, { normal: '5', shift: '%' }, { normal: '6', shift: '^' },
  { normal: '7', shift: '&' }, { normal: '8', shift: '*' }, { normal: '9', shift: '(' },
  { normal: '0', shift: ')' }, { normal: '-', shift: '_' }, { normal: '=', shift: '+' }
];
const LETTER_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/']
];

const state = {
  theme: 'sage-cat', customBg: null, size: 'normal', corners: 'pill',
  sound: true, fx: true, preview: true, numbers: true, shift: false, capsLock: false
};

const textarea = document.getElementById('text-output');
const keyboardRowsEl = document.getElementById('keyboard-rows');
const themeGridEl = document.getElementById('theme-grid');
const bgSwatchesEl = document.getElementById('bg-swatches');
const customBgPicker = document.getElementById('custom-bg-picker');
const activeThemeNameEl = document.getElementById('active-theme-name');
const charCountEl = document.getElementById('char-count');
const wordCountEl = document.getElementById('word-count');
const statusPillEl = document.getElementById('status-pill');
const fxLayer = document.getElementById('fx-layer');
const drawer = document.getElementById('settings-drawer');
const backdrop = document.getElementById('drawer-backdrop');

/* Animated water & fish canvas for Aqua Cats & Fish */
const aquaCanvas = document.getElementById('aqua-canvas');
const aquaCtx = aquaCanvas ? aquaCanvas.getContext('2d') : null;
const bubbles = [];
const fishList = [
  { x: 140, y: 215, vx: 1.35, size: 15, color: '#ffffff', phase: 0 },
  { x: 340, y: 245, vx: -1.1, size: 13, color: '#1b222c', phase: 1.4 },
  { x: 640, y: 222, vx: 1.55, size: 17, color: '#f26a3d', phase: 2.2 },
  { x: 820, y: 256, vx: -1.2, size: 14, color: '#ffffff', phase: 0.7 }
];
let waterWavePhase = 0;

function burstBubbles(count = 10) {
  const w = aquaCanvas ? aquaCanvas.width : 1000;
  const h = aquaCanvas ? aquaCanvas.height : 320;
  for (let i = 0; i < count; i++) {
    bubbles.push({
      x: Math.random() * w, y: h * (0.52 + Math.random() * 0.44),
      r: 2.5 + Math.random() * 5, vy: 1.1 + Math.random() * 2, alpha: 0.85
    });
  }
}

function drawFish(ctx, f) {
  ctx.save(); ctx.translate(f.x, f.y);
  if (f.vx < 0) ctx.scale(-1, 1);
  const tailWag = Math.sin(waterWavePhase * 4 + f.phase) * 4.5;
  ctx.fillStyle = f.color;
  ctx.beginPath(); ctx.moveTo(-f.size, 0); ctx.lineTo(-f.size * 1.5, -f.size * 0.48 + tailWag); ctx.lineTo(-f.size * 1.5, f.size * 0.48 + tailWag); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, f.size, f.size * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = f.color === '#ffffff' ? '#122238' : '#ffffff';
  ctx.beginPath(); ctx.arc(f.size * 0.5, -f.size * 0.1, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function animateAqua() {
  if (aquaCanvas && aquaCtx && state.theme === 'aqua-fish') {
    const rect = aquaCanvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) { aquaCanvas.width = rect.width; aquaCanvas.height = rect.height; }
    const w = aquaCanvas.width, h = aquaCanvas.height, waterY = h * 0.46;
    aquaCtx.clearRect(0, 0, w, h);
    aquaCtx.fillStyle = '#faf7f0'; aquaCtx.fillRect(0, 0, w, waterY);
    aquaCtx.fillStyle = '#2568c4'; aquaCtx.beginPath(); aquaCtx.moveTo(0, waterY);
    for (let x = 0; x <= w; x += 18) aquaCtx.lineTo(x, waterY + Math.sin(x * 0.025 + waterWavePhase * 2.2) * 4.5);
    aquaCtx.lineTo(w, h); aquaCtx.lineTo(0, h); aquaCtx.closePath(); aquaCtx.fill();
    fishList.forEach(f => {
      f.x += f.vx; f.y += Math.sin(waterWavePhase * 1.8 + f.phase) * 0.4;
      if (f.x > w + 40) f.x = -40; if (f.x < -40) f.x = w + 40;
      drawFish(aquaCtx, f);
    });
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i]; b.y -= b.vy; b.x += Math.sin(b.y * 0.04) * 0.65; b.alpha -= 0.012;
      if (b.alpha <= 0 || b.y < waterY - 10) { bubbles.splice(i, 1); continue; }
      aquaCtx.strokeStyle = `rgba(255,255,255,${b.alpha})`; aquaCtx.lineWidth = 1.5;
      aquaCtx.beginPath(); aquaCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2); aquaCtx.stroke();
    }
    if (Math.random() < 0.14) burstBubbles(1);
    waterWavePhase += 0.035;
  }
  requestAnimationFrame(animateAqua);
}
requestAnimationFrame(animateAqua);

let audioCtx = null;
function playClickSound() {
  if (!state.sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(); const gain = audioCtx.createGain();
    osc.type = 'triangle'; osc.frequency.setValueAtTime(520 + Math.random() * 90, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.045, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + 0.055);
    osc.connect(gain); gain.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + 0.06);
  } catch (_) {}
}

function spawnFx(x, y) {
  if (!state.fx) return;
  const themeObj = THEMES.find(t => t.id === state.theme) || THEMES[0];
  const glyph = themeObj.fx[Math.floor(Math.random() * themeObj.fx.length)];
  const el = document.createElement('span');
  el.className = 'fx-particle'; el.textContent = glyph;
  el.style.left = `${x}px`; el.style.top = `${y}px`;
  el.style.setProperty('--dx', `${(Math.random() - 0.5) * 64}px`);
  el.style.setProperty('--rot', `${(Math.random() - 0.5) * 45}deg`);
  fxLayer.appendChild(el); setTimeout(() => el.remove(), 780);
}

function updateStats() {
  const t = textarea.value;
  charCountEl.textContent = `${t.length} chars`;
  wordCountEl.textContent = `${t.trim() ? t.trim().split(/\s+/).length : 0} words`;
}

function insertAtCursor(text) {
  const start = textarea.selectionStart ?? textarea.value.length;
  const end = textarea.selectionEnd ?? textarea.value.length;
  textarea.value = textarea.value.slice(0, start) + text + textarea.value.slice(end);
  textarea.selectionStart = textarea.selectionEnd = start + text.length;
  textarea.focus(); updateStats();
  if (state.theme === 'aqua-fish') burstBubbles(7);
}

function deleteAtCursor() {
  const start = textarea.selectionStart ?? textarea.value.length;
  const end = textarea.selectionEnd ?? textarea.value.length;
  if (start !== end) {
    textarea.value = textarea.value.slice(0, start) + textarea.value.slice(end);
    textarea.selectionStart = textarea.selectionEnd = start;
  } else if (start > 0) {
    textarea.value = textarea.value.slice(0, start - 1) + textarea.value.slice(end);
    textarea.selectionStart = textarea.selectionEnd = start - 1;
  }
  textarea.focus(); updateStats();
}

function showKeyPopup(keyEl, label) {
  if (!state.preview) return;
  const pop = document.createElement('div');
  pop.className = 'key-popup'; pop.textContent = label;
  keyEl.appendChild(pop); setTimeout(() => pop.remove(), 220);
}

function makeKey(label, opts = {}) {
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'kb-key' + (opts.className ? ` ${opts.className}` : '');
  btn.textContent = label;
  if (opts.keyCode) btn.dataset.key = opts.keyCode;
  if (opts.active) btn.classList.add('is-active-mode');
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault(); btn.classList.add('is-pressed');
    playClickSound(); spawnFx(e.clientX, e.clientY);
    if (opts.onPress) opts.onPress(btn);
  });
  const release = () => btn.classList.remove('is-pressed');
  btn.addEventListener('pointerup', release); btn.addEventListener('pointerleave', release); btn.addEventListener('pointercancel', release);
  return btn;
}

function renderKeyboard() {
  keyboardRowsEl.innerHTML = '';
  if (state.numbers) {
    const rowEl = document.createElement('div'); rowEl.className = 'kb-row';
    NUMBER_ROW.forEach(item => {
      const ch = state.shift ? item.shift : item.normal;
      rowEl.appendChild(makeKey(ch, {
        keyCode: item.normal,
        onPress: (btn) => { insertAtCursor(ch); showKeyPopup(btn, ch); if (state.shift) { state.shift = false; renderKeyboard(); } }
      }));
    });
    keyboardRowsEl.appendChild(rowEl);
  }
  LETTER_ROWS.forEach((row, idx) => {
    const rowEl = document.createElement('div'); rowEl.className = 'kb-row';
    if (idx === 2) rowEl.appendChild(makeKey('Shift', { className: 'wide-md', active: state.shift, onPress: () => { state.shift = !state.shift; renderKeyboard(); } }));
    row.forEach(ch => {
      const isAlpha = /^[a-z]$/.test(ch);
      const upper = state.shift !== state.capsLock;
      let display = isAlpha ? (upper ? ch.toUpperCase() : ch) : ch;
      if (!isAlpha && state.shift) {
        const map = { '[': '{', ']': '}', ';': ':', "'": '"', ',': '<', '.': '>', '/': '?' };
        display = map[ch] || ch;
      }
      rowEl.appendChild(makeKey(display, {
        keyCode: ch,
        onPress: (btn) => { insertAtCursor(display); showKeyPopup(btn, display); if (state.shift) { state.shift = false; renderKeyboard(); } }
      }));
    });
    if (idx === 2) rowEl.appendChild(makeKey('⌫', { className: 'wide-md', keyCode: 'Backspace', onPress: () => deleteAtCursor() }));
    keyboardRowsEl.appendChild(rowEl);
  });
  const bottom = document.createElement('div'); bottom.className = 'kb-row';
  bottom.appendChild(makeKey('Caps', { className: 'wide-sm', active: state.capsLock, onPress: () => { state.capsLock = !state.capsLock; renderKeyboard(); } }));
  bottom.appendChild(makeKey('Space', { className: 'spacebar', keyCode: ' ', onPress: () => insertAtCursor(' ') }));
  bottom.appendChild(makeKey('Enter', { className: 'wide-md', keyCode: 'Enter', onPress: () => insertAtCursor('\n') }));
  keyboardRowsEl.appendChild(bottom);
}

function applyAppearance() {
  document.body.className = `theme-${state.theme} size-${state.size} corners-${state.corners}`;
  const themeObj = THEMES.find(t => t.id === state.theme) || THEMES[0];
  activeThemeNameEl.textContent = themeObj.name;
  const bgValue = state.customBg || themeObj.bg;
  document.body.style.backgroundColor = bgValue;
  customBgPicker.value = /^#[0-9a-fA-F]{6}$/.test(bgValue) ? bgValue : '#b9c8a6';
  document.querySelectorAll('.theme-card').forEach(c => c.classList.toggle('active', c.dataset.theme === state.theme));
  document.querySelectorAll('.bg-swatch').forEach(s => s.classList.toggle('active', state.customBg && s.dataset.bg.toLowerCase() === state.customBg.toLowerCase()));
  document.querySelectorAll('.segmented-row').forEach(g => {
    const k = g.dataset.setting;
    g.querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.value === state[k]));
  });
  document.getElementById('toggle-sound').classList.toggle('active', state.sound);
  document.getElementById('toggle-fx').classList.toggle('active', state.fx);
  document.getElementById('toggle-preview').classList.toggle('active', state.preview);
  document.getElementById('toggle-numbers').classList.toggle('active', state.numbers);
}

function buildSettingsUI() {
  themeGridEl.innerHTML = '';
  THEMES.forEach(t => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'theme-card'; btn.dataset.theme = t.id;
    btn.innerHTML = `<span class="theme-swatch" style="background:${t.swatch}"></span><span>${t.name}</span>`;
    btn.addEventListener('click', () => { state.theme = t.id; state.customBg = null; applyAppearance(); });
    themeGridEl.appendChild(btn);
  });
  bgSwatchesEl.innerHTML = '';
  BG_SWATCHES.forEach(hex => {
    const sw = document.createElement('button');
    sw.type = 'button'; sw.className = 'bg-swatch'; sw.dataset.bg = hex; sw.style.background = hex;
    sw.addEventListener('click', () => { state.customBg = hex; applyAppearance(); });
    bgSwatchesEl.appendChild(sw);
  });
  document.querySelectorAll('.segmented-row').forEach(g => {
    const k = g.dataset.setting;
    g.querySelectorAll('.seg-btn').forEach(b => b.addEventListener('click', () => { state[k] = b.dataset.value; applyAppearance(); }));
  });
  customBgPicker.addEventListener('input', e => { state.customBg = e.target.value; applyAppearance(); });
  document.getElementById('reset-bg-btn').addEventListener('click', () => { state.customBg = null; applyAppearance(); });
  [['toggle-sound','sound',false],['toggle-fx','fx',false],['toggle-preview','preview',false],['toggle-numbers','numbers',true]].forEach(([id,k,r]) => {
    document.getElementById(id).addEventListener('click', () => { state[k] = !state[k]; applyAppearance(); if (r) renderKeyboard(); });
  });
}

document.getElementById('open-settings-btn').addEventListener('click', () => { drawer.classList.add('open'); drawer.setAttribute('aria-hidden','false'); backdrop.hidden = false; });
const closeDrawer = () => { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden','true'); backdrop.hidden = true; };
document.getElementById('close-settings-btn').addEventListener('click', closeDrawer);
backdrop.addEventListener('click', closeDrawer);

document.getElementById('copy-btn').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(textarea.value); } catch (_) { textarea.select(); document.execCommand('copy'); }
  statusPillEl.textContent = 'Copied'; setTimeout(() => statusPillEl.textContent = 'Ready', 1400);
});
document.getElementById('clear-btn').addEventListener('click', () => {
  textarea.value = ''; updateStats();
  statusPillEl.textContent = 'Cleared'; setTimeout(() => statusPillEl.textContent = 'Ready', 1200);
});
textarea.addEventListener('input', updateStats);

window.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeDrawer();
  const el = document.querySelector(`.kb-key[data-key="${CSS.escape(e.key.toLowerCase())}"]`) || document.querySelector(`.kb-key[data-key="${CSS.escape(e.key)}"]`);
  if (el) el.classList.add('is-pressed');
});
window.addEventListener('keyup', e => {
  const el = document.querySelector(`.kb-key[data-key="${CSS.escape(e.key.toLowerCase())}"]`) || document.querySelector(`.kb-key[data-key="${CSS.escape(e.key)}"]`);
  if (el) el.classList.remove('is-pressed');
});

buildSettingsUI(); applyAppearance(); renderKeyboard(); updateStats();
