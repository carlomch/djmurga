/* =========================================================
   DJ MURGA - REPRODUCTOR DE MIXES EN SOUNDCLOUD
   ========================================================= */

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
let loadedTrackIndex = -1;
let isPlaying = false;
let isLoopUnlimited = true;
let isShuffle = false;
let scWidget = null;
let scReady = false;
let fallbackTimer = null;

const isDirectAudioUrl = (url = "") =>
  /\.(mp3|m4a|wav|ogg|aac)(\?.*)?$/i.test(url) || url.startsWith("data:audio");

const isMobileDevice =
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
  window.matchMedia("(max-width: 768px)").matches;

function cleanSoundCloudUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    return `${u.origin}${u.pathname}`;
  } catch {
    return rawUrl;
  }
}

/* Elementos del DOM */
const scIframe = document.getElementById("scWidget");
const scEngineWrap = document.getElementById("scEngineWrap");
const scEngineClose = document.getElementById("scEngineClose");
const html5Audio = document.getElementById("html5Audio");
const playPauseBtn = document.getElementById("playPauseBtn");
const playIcon = document.getElementById("playIcon");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const loopBtn = document.getElementById("loopBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const progressBar = document.getElementById("progressBar");
const progressFill = document.getElementById("progressFill");
const playerTrackName = document.getElementById("playerTrackName");
const playerTrackSub = document.getElementById("playerTrackSub");
const playerTime = document.getElementById("playerTime");
const volumeSlider = document.getElementById("volumeSlider");
const playlistList = document.getElementById("playlistList");
const playerDock = document.getElementById("playerDock");
const playerThumb = document.getElementById("playerThumb");

/* =========================================================
   PANEL DE RESPALDO MÓVIL SOUNDCLOUD
   ========================================================= */
function openMobileFallback() {
  if (!scEngineWrap || isPlaying) return;
  scEngineWrap.classList.add("open");
  scEngineWrap.setAttribute("aria-hidden", "false");
}

function closeMobileFallback() {
  if (!scEngineWrap) return;
  scEngineWrap.classList.remove("open");
  scEngineWrap.setAttribute("aria-hidden", "true");
}

function scheduleMobileFallbackCheck() {
  clearTimeout(fallbackTimer);
  if (!isMobileDevice) return;

  fallbackTimer = setTimeout(() => {
    if (!isPlaying) {
      openMobileFallback();
    }
  }, 900);
}

if (scEngineClose) {
  scEngineClose.addEventListener("click", closeMobileFallback);
}

/* =========================================================
   RENDER DE LA PLAYLIST
   ========================================================= */
function renderPlaylist() {
  playlistList.innerHTML = "";

  SOUNDCLOUD_MIXES.forEach((mix, index) => {
    const item = document.createElement("div");
    item.className = "playlist-item" + (index === currentTrackIndex ? " active" : "");
    item.setAttribute("role", "listitem");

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

    item.addEventListener("click", () => loadTrack(index, true));
    playlistList.appendChild(item);
  });
}

/* =========================================================
   CONTROL DE PISTAS (SOUNDCLOUD / HTML5)
   ========================================================= */
function loadTrack(index, autoplay = true) {
  currentTrackIndex = (index + SOUNDCLOUD_MIXES.length) % SOUNDCLOUD_MIXES.length;
  const mix = SOUNDCLOUD_MIXES[currentTrackIndex];

  playerTrackName.textContent = mix.title;
  playerTrackSub.textContent = `${mix.genre} · Reproducción continua`;
  playerThumb.src = mix.cover;

  if (isDirectAudioUrl(mix.url)) {
    if (scWidget && scReady && isPlaying) {
      scWidget.pause();
    }

    loadedTrackIndex = currentTrackIndex;
    html5Audio.src = mix.url;
    html5Audio.loop = false;

    if (autoplay) {
      html5Audio.play().then(() => {
        isPlaying = true;
        updatePlayUI();
      }).catch(() => {
        isPlaying = true;
        updatePlayUI();
      });
    } else {
      isPlaying = false;
      updatePlayUI();
    }

    renderPlaylist();
    return;
  }

  if (html5Audio) html5Audio.pause();

  const targetUrl = cleanSoundCloudUrl(mix.url);

  if (scWidget && scReady) {
    if (loadedTrackIndex === currentTrackIndex) {
      if (autoplay) {
        scWidget.play();
        isPlaying = true;
        updatePlayUI();
        scheduleMobileFallbackCheck();
      }
    } else {
      loadedTrackIndex = currentTrackIndex;

      scWidget.load(targetUrl, {
        auto_play: autoplay,
        show_artwork: false,
        callback: () => {
          if (autoplay && scWidget) {
            scWidget.play();
          }
        }
      });

      if (autoplay) {
        scWidget.play();
        isPlaying = true;
        updatePlayUI();
        scheduleMobileFallbackCheck();
      }
    }
  } else {
    loadedTrackIndex = -1;
    if (autoplay) {
      isPlaying = true;
      updatePlayUI();
      scheduleMobileFallbackCheck();
    }
  }

  renderPlaylist();
}

function togglePlay() {
  if (isDirectAudioUrl(SOUNDCLOUD_MIXES[currentTrackIndex]?.url || "")) {
    if (isPlaying) {
      html5Audio.pause();
      isPlaying = false;
      updatePlayUI();
    } else {
      html5Audio.play().then(() => {
        isPlaying = true;
        updatePlayUI();
      }).catch(() => {
        isPlaying = true;
        updatePlayUI();
      });
    }
    return;
  }

  if (!scWidget || !scReady) {
    loadTrack(currentTrackIndex, true);
    return;
  }

  if (isPlaying) {
    scWidget.pause();
    isPlaying = false;
    clearTimeout(fallbackTimer);
    updatePlayUI();
  } else {
    scWidget.play();
    isPlaying = true;
    updatePlayUI();
    scheduleMobileFallbackCheck();
  }
}

function updatePlayUI() {
  playerDock.classList.toggle("playing", isPlaying);

  if (isPlaying) {
    playIcon.innerHTML = `<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>`;
  } else {
    playIcon.innerHTML = `<polygon points="6 4 20 12 6 20 6 4"></polygon>`;
  }

  renderPlaylist();
}

function formatTime(sec) {
  if (isNaN(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/* =========================================================
   INICIALIZAR SOUNDCLOUD WIDGET API
   ========================================================= */
function initSoundCloudWidget() {
  if (typeof SC === "undefined" || !scIframe) return;

  scWidget = SC.Widget(scIframe);

  scWidget.bind(SC.Widget.Events.READY, () => {
    scReady = true;
    scWidget.setVolume((parseFloat(volumeSlider.value) || 0.8) * 100);

    const firstMix = SOUNDCLOUD_MIXES[0];
    if (firstMix) {
      const targetUrl = cleanSoundCloudUrl(firstMix.url);
      scWidget.load(targetUrl, { auto_play: false });
      loadedTrackIndex = 0;
    }
  });

  scWidget.bind(SC.Widget.Events.PLAY, () => {
    isPlaying = true;
    clearTimeout(fallbackTimer);
    updatePlayUI();
    setTimeout(closeMobileFallback, 350);
  });

  scWidget.bind(SC.Widget.Events.PAUSE, () => {
    isPlaying = false;
    updatePlayUI();
  });

  scWidget.bind(SC.Widget.Events.PLAY_PROGRESS, (data) => {
    if (isDirectAudioUrl(SOUNDCLOUD_MIXES[currentTrackIndex]?.url || "")) return;

    const pos = data.currentPosition || 0;
    const dur = data.duration || 0;

    if (dur > 0) {
      const pct = (pos / dur) * 100;
      progressFill.style.width = pct + "%";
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

  scWidget.bind(SC.Widget.Events.ERROR, () => {
    if (isMobileDevice) {
      openMobileFallback();
    }
  });
}

/* =========================================================
   EVENTOS HTML5 AUDIO
   ========================================================= */
html5Audio.addEventListener("timeupdate", () => {
  if (!isDirectAudioUrl(SOUNDCLOUD_MIXES[currentTrackIndex]?.url || "")) return;

  if (html5Audio.duration && !isNaN(html5Audio.duration)) {
    const pct = (html5Audio.currentTime / html5Audio.duration) * 100;
    progressFill.style.width = pct + "%";
    playerTime.textContent = `${formatTime(html5Audio.currentTime)} / ${formatTime(html5Audio.duration)}`;
  }
});

html5Audio.addEventListener("ended", () => {
  if (!isDirectAudioUrl(SOUNDCLOUD_MIXES[currentTrackIndex]?.url || "")) return;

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

/* =========================================================
   EVENTOS DE CONTROLES
   ========================================================= */
playPauseBtn.addEventListener("click", togglePlay);

prevBtn.addEventListener("click", () => loadTrack(currentTrackIndex - 1, true));

nextBtn.addEventListener("click", () => {
  if (isShuffle) {
    loadTrack(Math.floor(Math.random() * SOUNDCLOUD_MIXES.length), true);
  } else {
    loadTrack(currentTrackIndex + 1, true);
  }
});

loopBtn.addEventListener("click", () => {
  isLoopUnlimited = !isLoopUnlimited;
  loopBtn.classList.toggle("active", isLoopUnlimited);
});

shuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle("active", isShuffle);
});

progressBar.addEventListener("click", (e) => {
  const rect = progressBar.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));

  if (isDirectAudioUrl(SOUNDCLOUD_MIXES[currentTrackIndex]?.url || "")) {
    if (html5Audio.duration) html5Audio.currentTime = ratio * html5Audio.duration;
    return;
  }

  if (scWidget && scReady) {
    scWidget.getDuration((dur) => {
      if (dur > 0) scWidget.seekTo(ratio * dur);
    });
  }
});

volumeSlider.addEventListener("input", (e) => {
  const val = parseFloat(e.target.value);

  if (isDirectAudioUrl(SOUNDCLOUD_MIXES[currentTrackIndex]?.url || "")) {
    html5Audio.volume = val;
  } else if (scWidget && scReady) {
    scWidget.setVolume(val * 100);
  }
});

/* =========================================================
   DISPARADORES DESDE HERO Y BADGE
   ========================================================= */
document.getElementById("heroPlayBtn").addEventListener("click", () => {
  loadTrack(0, true);
  window.scrollTo({
    top: document.getElementById("mixes").offsetTop - 90,
    behavior: "smooth"
  });
});

document.getElementById("badgePlayBtn").addEventListener("click", () => {
  loadTrack(0, true);
});

/* =========================================================
   INICIALIZACIÓN ROBUSTA
   ========================================================= */
function boot() {
  if (typeof SC !== "undefined") {
    initSoundCloudWidget();
  } else {
    setTimeout(boot, 250);
  }
}

window.addEventListener("load", boot);

if (document.readyState === "complete") {
  boot();
}

loadTrack(0, false);
renderPlaylist();
