// Пастернак · Хэви-Метл — плеер (Сторона А / Б)
const tracks = [
    { name: "Свеча горела (Heavy Cover)", src: "track1.mp3" },
    { name: "Любить иных — тяжёлый крест", src: "track2.mp3" },
    { name: "Свеча горела (Remastered)", src: "track3.mp3" }
];

const audio = document.getElementById('audio-core');
const playBtn = document.getElementById('play-btn');
const progress = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const volumeSlider = document.getElementById('volume-slider');
const currentTitle = document.getElementById('current-title');
const timeDisplay = document.getElementById('time-display');
const playlistItems = document.querySelectorAll('.playlist__item');
const playerContainer = document.getElementById('main-player');

let currentTrackIndex = 0;

const fmt = (s) => {
    if (!isFinite(s)) return "0:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
};

const updateUI = () => {
    currentTitle.textContent = tracks[currentTrackIndex].name;
    playlistItems.forEach((item) => {
        item.classList.toggle('playlist__item--active', Number(item.dataset.index) === currentTrackIndex);
    });
};

const setPlaying = (playing) => {
    playerContainer.classList.toggle('player--playing', playing);
};

const handlePlayPause = () => {
    if (audio.paused) { audio.play(); } else { audio.pause(); }
};

const switchTrack = (index, autoplay = true) => {
    if (index < 0 || index >= tracks.length) return;
    currentTrackIndex = index;
    audio.src = tracks[currentTrackIndex].src;
    updateUI();
    if (autoplay) audio.play();
};

playBtn.addEventListener('click', handlePlayPause);

audio.addEventListener('play', () => setPlaying(true));
audio.addEventListener('pause', () => setPlaying(false));
audio.addEventListener('ended', () => switchTrack((currentTrackIndex + 1) % tracks.length));

audio.addEventListener('timeupdate', () => {
    const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
    progressFill.style.width = `${pct}%`;
    timeDisplay.textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`;
});

progress.addEventListener('click', (e) => {
    if (!audio.duration) return;
    const rect = progress.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audio.duration;
});

volumeSlider.addEventListener('input', (e) => { audio.volume = e.target.value; });

playlistItems.forEach((item) => {
    const idx = Number(item.dataset.index);
    item.addEventListener('click', () => switchTrack(idx));
    item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); switchTrack(idx); }
    });
});

// Init
audio.volume = volumeSlider.value;
updateUI();
