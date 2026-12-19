/* =========================================================
   DJ MURGA - LÓGICA DEL REPRODUCTOR SIN LÍMITES Y UI
   ========================================================= */

const MIXES = [
  {
    title: "RECEPCIÓN & CÓCTEL · Ambiente Social",
    genre: "Cóctel / Recepción",
    duration: "04:12",
    cover: "assets/img/foto-4-estudio.jpg",
    url: "assets/music/mix-1-recepcion.mp3",
    fallbackUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    title: "CUMPLEAÑOS & CLÁSICOS · Todos Bailan",
    genre: "Cumpleaños / Clásicos",
    duration: "05:04",
    cover: "assets/img/foto-3-fiesta.jpg",
    url: "assets/music/mix-2-cumpleanos.mp3",
    fallbackUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    title: "HORA LOCA & REGGAETÓN · Fiesta Total",
    genre: "Hora Loca / Latina",
    duration: "04:48",
    cover: "assets/img/foto-evento.jpg",
    url: "assets/music/mix-3-hora-loca.mp3",
    fallbackUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  },
  {
    title: "EDM & REMIXES DE PISTA · Cierre de Fiesta",
    genre: "EDM / Remixes",
    duration: "04:30",
    cover: "assets/img/foto-2-nebulosa.jpg",
    url: "assets/music/mix-4-edm-cierre.mp3",
    fallbackUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
  }
];

let currentTrackIndex = 0;
let isPlaying = false;
let isLoopUnlimited = true;
let isShuffle = false;

/* Elementos del DOM */
const audio = document.getElementById('audioEngine');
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

  MIXES.forEach((mix, index) => {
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
          <div class="playlist-meta">${mix.genre} · Sin límites</div>
        </div>
      </div>
      <div class="playlist-duration">${mix.duration}</div>
    `;

    item.addEventListener('click', () => loadTrack(index, true));
    playlistList.appendChild(item);
  });
}

/* =========================================================
   CONTROL DE PISTAS Y AUDIO
   ========================================================= */
function loadTrack(index, autoplay = true) {
  currentTrackIndex = (index + MIXES.length) % MIXES.length;
  const mix = MIXES[currentTrackIndex];

  audio.src = mix.url;
  audio.dataset.fallback = mix.fallbackUrl || '';

  playerTrackName.textContent = mix.title;
  playerTrackSub.textContent = `${mix.genre} · Reproducción continua sin límites`;
  playerThumb.src = mix.cover;

  renderPlaylist();

  if (autoplay) {
    playAudio();
  }
}

function playAudio() {
  const playPromise = audio.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        isPlaying = true;
        updatePlayUI();
      })
      .catch(() => {
        if (audio.dataset.fallback && audio.src !== audio.dataset.fallback) {
          audio.src = audio.dataset.fallback;
          audio.play().then(() => {
            isPlaying = true;
            updatePlayUI();
          }).catch(() => {
            isPlaying = true;
            updatePlayUI();
          });
        } else {
          isPlaying = true;
          updatePlayUI();
        }
      });
  }
}

function pauseAudio() {
  audio.pause();
  isPlaying = false;
  updatePlayUI();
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
   EVENTOS DEL REPRODUCTOR
   ========================================================= */
playPauseBtn.addEventListener('click', () => {
  if (isPlaying) pauseAudio();
  else playAudio();
});

prevBtn.addEventListener('click', () => loadTrack(currentTrackIndex - 1, true));

nextBtn.addEventListener('click', () => {
  if (isShuffle) loadTrack(Math.floor(Math.random() * MIXES.length), true);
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

audio.addEventListener('timeupdate', () => {
  if (audio.duration && !isNaN(audio.duration)) {
    const pct = (audio.currentTime / audio.duration) * 100;
    progressFill.style.width = pct + '%';
    playerTime.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
  }
});

audio.addEventListener('error', () => {
  const fallback = audio.dataset.fallback;
  if (fallback && audio.src !== fallback) {
    audio.src = fallback;
    if (isPlaying) audio.play().catch(() => {});
  }
});

audio.addEventListener('ended', () => {
  if (isLoopUnlimited) {
    if (isShuffle) loadTrack(Math.floor(Math.random() * MIXES.length), true);
    else loadTrack(currentTrackIndex + 1, true);
  } else {
    pauseAudio();
  }
});

progressBar.addEventListener('click', (e) => {
  const rect = progressBar.getBoundingClientRect();
  const ratio = (e.clientX - rect.left) / rect.width;
  if (audio.duration && !isNaN(audio.duration)) {
    audio.currentTime = ratio * audio.duration;
  }
});

volumeSlider.addEventListener('input', (e) => {
  audio.volume = parseFloat(e.target.value);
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
loadTrack(0, false);
renderPlaylist();
audio.volume = 0.8;