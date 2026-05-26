/* ═══════════════════════════════════════════
   ROSÉ AR KEYCHAIN — Application Logic
   ═══════════════════════════════════════════ */

'use strict';

// ── DOM References ──────────────────────────
const DOM = {
  loadingScreen : document.getElementById('loading-screen'),
  loadingBar    : document.getElementById('loading-bar'),
  cameraError   : document.getElementById('camera-error'),
  instruction   : document.getElementById('ar-instruction'),
  musicStatus   : document.getElementById('music-status'),
  markerHint    : document.getElementById('marker-hint'),
  scene         : document.querySelector('a-scene'),
  marker        : document.querySelector('#rose-marker'),
  audio         : document.querySelector('#bg-music'),
};

// ── State ────────────────────────────────────
const state = {
  isPlaying     : false,
  markerVisible : false,
  loadProgress  : 0,
};

// ── Helpers ──────────────────────────────────
function setInstruction(text, mode = 'default') {
  // mode: 'default' | 'detected' | 'playing'
  DOM.instruction.className = mode !== 'default' ? mode : '';
  DOM.instruction.innerHTML = `<span class="dot"></span> ${text}`;
}

function showMusicStatus(visible) {
  DOM.musicStatus.classList.toggle('show', visible);
}

// ══════════════════════════════════════════════
// LOADING PROGRESS
// ══════════════════════════════════════════════
const loadInterval = setInterval(() => {
  state.loadProgress += Math.random() * 15;
  if (state.loadProgress > 90) state.loadProgress = 90;
  DOM.loadingBar.style.width = state.loadProgress + '%';
}, 350);

DOM.scene.addEventListener('loaded', () => {
  clearInterval(loadInterval);
  DOM.loadingBar.style.width = '100%';
  setTimeout(() => DOM.loadingScreen.classList.add('hidden'), 700);
});

// ══════════════════════════════════════════════
// CAMERA PERMISSION CHECK
// ══════════════════════════════════════════════
navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
  .then(() => {
    // Kamera OK — tidak perlu tindakan, scene sudah berjalan
  })
  .catch(() => {
    clearInterval(loadInterval);
    DOM.loadingScreen.classList.add('hidden');
    DOM.cameraError.classList.add('show');
  });

// ══════════════════════════════════════════════
// MARKER EVENTS
// ══════════════════════════════════════════════
DOM.marker.addEventListener('markerFound', () => {
  state.markerVisible = true;
  DOM.markerHint.classList.add('hidden');
  setInstruction('🌹 Rosé terdeteksi! Tap layar untuk musik', 'detected');

  window.addEventListener('click',      playSong, { once: true });
  window.addEventListener('touchstart', playSong, { once: true });
});

DOM.marker.addEventListener('markerLost', () => {
  state.markerVisible = false;
  DOM.markerHint.classList.remove('hidden');
  setInstruction('✨ Arahkan kamera ke marker Rosé');

  window.removeEventListener('click',      playSong);
  window.removeEventListener('touchstart', playSong);

  if (state.isPlaying) {
    DOM.audio.pause();
    DOM.audio.currentTime = 0;
    state.isPlaying = false;
    showMusicStatus(false);
  }
});

// ══════════════════════════════════════════════
// AUDIO — Play
// ══════════════════════════════════════════════
function playSong() {
  if (state.isPlaying || !state.markerVisible) return;

  DOM.audio.play()
    .then(() => {
      state.isPlaying = true;
      showMusicStatus(true);
      setInstruction('🎵 NUMBER ONE GIRL ♪ sedang diputar...', 'playing');
    })
    .catch((err) => {
      console.warn('[AR] Audio diblokir browser, butuh interaksi user:', err);
      // Daftarkan ulang listener agar user bisa tap lagi
      window.addEventListener('click',      playSong, { once: true });
      window.addEventListener('touchstart', playSong, { once: true });
    });
}

// ══════════════════════════════════════════════
// AUDIO — Ended
// ══════════════════════════════════════════════
DOM.audio.addEventListener('ended', () => {
  state.isPlaying = false;
  showMusicStatus(false);

  if (state.markerVisible) {
    setInstruction('🔁 Tap untuk putar ulang', 'detected');
    window.addEventListener('click',      playSong, { once: true });
    window.addEventListener('touchstart', playSong, { once: true });
  }
});
