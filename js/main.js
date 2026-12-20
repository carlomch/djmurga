/* =========================================================
   DJ MURGA - REPRODUCTOR OCULTO DE SOUNDCLOUD + UI
   ========================================================= */

/**
 * CONFIGURA AQUÍ TUS MIXES DE SOUNDCLOUD
 * Reemplaza cada `url` por el enlace público de tu mix en SoundCloud.
 */
const SOUNDCLOUD_MIXES = [
  {
    title: "Mix Octubre 2025 · DJ MURGA",
    genre: "Variado",
    duration: "01:04:55",
    cover: "assets/img/foto-4-estudio.jpg",
    url: "https://soundcloud.com/carlo-murga-chavez/mix_octubre_2025-2?si=7843e7fac85c44af9db9324c1e4996de&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing"
  },
  {
    title: "Top Enero 2026 · DJ MURGA",
    genre: "Latin",
    duration: "31:58",
    cover: "assets/img/foto-3-fiesta.jpg",
    url: "https://soundcloud.com/carlo-murga-chavez/mix_verano_2026-3?si=651bc828c1474d23a0b73a1a92358214&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing"
  },
  {
    title: "Susent Reggea · DJ MURGA",
    genre: "Reggae",
    duration: "22:46",
    cover: "assets/img/foto-evento.jpg",
    url: "https://soundcloud.com/carlo-murga-chavez/mix_sunset_reggae-4?si=dc738b814d4b41c586e55c99eb94e30a&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing"
  },
  {
    title: "Latin pop · DJ MURGA",
    genre: "Latin pop",
    duration: "59:39",
    cover: "assets/img/foto-2-nebulosa.jpg",
    url: "https://soundcloud.com/carlo-murga-chavez/mix_latin_pop-1?si=e566d73889104bd79b08daa29531ffa2&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing"
  }
];

let currentTrackIndex = 0;
let isPlaying = false;
let isLoopUnlimited = true;
let isShuffle = false;
let scWidget = null;
let scReady = false;

/* Elementos del DOM */
const scIframe = document.getElementById('scWidget');
const playPauseBtn = document.getElementById('playPauseBtn');
const playIcon = document.getElementById('playIcon');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const loopBtn = document.getElementById('loopBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const progressBar = document.getElementById('progressBar');
const progressFill = document.getElementById('progressFill');
const playerTrackName = document.getElementById('playerTrackName');
const playerTrackSub = document.getElementById('playerTrackSub');
const playerTime = document.getElementById('playerTime');
const volumeSlider = document.getElementById('volumeSlider');
const playlistList = document.getElementById('playlistList');
const playerDock = document.getElementById('playerDock');
const playerThumb = document.getElementById('playerThumb');

/* =========================================================
   RENDER DE LA PLAYLIST
   ========================================================= */
function renderPlaylist() {
  playlistList.innerHTML = '';

  SOUNDCLOUD_MIXES.forEach((mix, index) => {
    const item = document.createElement('div');
    item.className = 'playlist-item' + (index === currentTrackIndex ? ' active' : '');
    item.setAttribute('role', 'listitem');

    item.innerHTML = `
      <div class="playlist-item-left">
        <span class="playlist-play-icon" aria-hidden="true">
          ${
            index === currentTrackIndex && isPlaying
              ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>`
              : `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`
          }
        </span>
        <div>
          <div class="playlist-name">${mix.title}</div>
          <div class="playlist-meta">${mix.genre}</div>
        </div>
      </div>
      <div class="playlist-duration">${mix.duration}</div>
    `;

    item.addEventListener('click', () => loadTrack(index, true));
    playlistList.appendChild(item);
  });
}

/* =========================================================
   CONTROL DE PISTAS EN SOUNDCLOUD
   ========================================================= */
function loadTrack(index, autoplay = true) {
  currentTrackIndex = (index + SOUNDCLOUD_MIXES.length) % SOUNDCLOUD_MIXES.length;
  const mix = SOUNDCLOUD_MIXES[currentTrackIndex];

  playerTrackName.textContent = mix.title;
  playerTrackSub.textContent = mix.genre;
  playerThumb.src = mix.cover;

  if (scWidget && scReady) {
    scWidget.load(mix.url, {
      auto_play: autoplay,
      show_artwork: false,
      callback: () => {
        if (autoplay) {
          isPlaying = true;
          updatePlayUI();
        }
      }
    });
  } else if (scIframe) {
    const encoded = encodeURIComponent(mix.url);
    scIframe.src = `https://w.soundcloud.com/player/?url=${encoded}&color=%236d28d9&auto_play=${autoplay}&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false`;
    isPlaying = autoplay;
    updatePlayUI();
  }

  renderPlaylist();
}

function togglePlay() {
  if (!scWidget || !scReady) {
    loadTrack(currentTrackIndex, true);
    return;
  }

  if (isPlaying) {
    scWidget.pause();
    isPlaying = false;
    updatePlayUI();
  } else {
    scWidget.play();
    isPlaying = true;
    updatePlayUI();
  }
}

function updatePlayUI() {
  playerDock.classList.toggle('playing', isPlaying);

  if (isPlaying) {
    playIcon.innerHTML = `<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>`;
  } else {
    playIcon.innerHTML = `<polygon points="6 4 20 12 6 20 6 4"></polygon>`;
  }

  renderPlaylist();
}

function formatTime(sec) {
  if (isNaN(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/* =========================================================
   INICIALIZAR SOUNDCLOUD WIDGET API (OCULTO)
   ========================================================= */
function initSoundCloudWidget() {
  if (typeof SC === 'undefined' || !scIframe) return;

  scWidget = SC.Widget(scIframe);

  scWidget.bind(SC.Widget.Events.READY, () => {
    scReady = true;
    scWidget.setVolume((parseFloat(volumeSlider.value) || 0.8) * 100);

    const firstMix = SOUNDCLOUD_MIXES[0];
    if (firstMix && firstMix.url) {
      scWidget.load(firstMix.url, { auto_play: false });
    }
  });

  scWidget.bind(SC.Widget.Events.PLAY, () => {
    isPlaying = true;
    updatePlayUI();
  });

  scWidget.bind(SC.Widget.Events.PAUSE, () => {
    isPlaying = false;
    updatePlayUI();
  });

  scWidget.bind(SC.Widget.Events.PLAY_PROGRESS, (data) => {
    const pos = data.currentPosition || 0;
    const dur = data.duration || 0;

    if (dur > 0) {
      const pct = (pos / dur) * 100;
      progressFill.style.width = pct + '%';
      playerTime.textContent = `${formatTime(pos / 1000)} / ${formatTime(dur / 1000)}`;
    }
  });

  scWidget.bind(SC.Widget.Events.FINISH, () => {
    if (isLoopUnlimited) {
      if (isShuffle) {
        loadTrack(Math.floor(Math.random() * SOUNDCLOUD_MIXES.length), true);
      } else {
        loadTrack(currentTrackIndex + 1, true);
      }
    } else {
      isPlaying = false;
      updatePlayUI();
    }
  });
}

/* =========================================================
   EVENTOS DE CONTROLES
   ========================================================= */
playPauseBtn.addEventListener('click', togglePlay);

prevBtn.addEventListener('click', () => loadTrack(currentTrackIndex - 1, true));

nextBtn.addEventListener('click', () => {
  if (isShuffle) loadTrack(Math.floor(Math.random() * SOUNDCLOUD_MIXES.length), true);
  else loadTrack(currentTrackIndex + 1, true);
});

loopBtn.addEventListener('click', () => {
  isLoopUnlimited = !isLoopUnlimited;
  loopBtn.classList.toggle('active', isLoopUnlimited);
});

shuffleBtn.addEventListener('click', () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle('active', isShuffle);
});

progressBar.addEventListener('click', (e) => {
  if (!scWidget || !scReady) return;

  const rect = progressBar.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));

  scWidget.getDuration((dur) => {
    if (dur > 0) {
      scWidget.seekTo(ratio * dur);
    }
  });
});

volumeSlider.addEventListener('input', (e) => {
  const val = parseFloat(e.target.value);
  if (scWidget && scReady) {
    scWidget.setVolume(val * 100);
  }
});

/* =========================================================
   DISPARADORES DESDE HERO Y BADGE
   ========================================================= */
document.getElementById('heroPlayBtn').addEventListener('click', () => {
  loadTrack(0, true);
  window.scrollTo({
    top: document.getElementById('mixes').offsetTop - 90,
    behavior: 'smooth'
  });
});

document.getElementById('badgePlayBtn').addEventListener('click', () => {
  loadTrack(0, true);
});

/* =========================================================
   INICIALIZACIÓN
   ========================================================= */
window.addEventListener('load', () => {
  initSoundCloudWidget();
});

loadTrack(0, false);
renderPlaylist();