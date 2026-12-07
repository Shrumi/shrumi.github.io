const tracks = [
    { name: "Bossa-Nova (Master)", src: "track1.mp3", duration: "4:24" },
    { name: "Bossa-Nova (Light Master)", src: "track2.mp3", duration: "4:20" },
    { name: "Босса-Нова", src: "track3.mp3", duration: "4:24" }
];

const audio = document.getElementById('audio-element');
const playPauseBtn = document.getElementById('play-pause-btn');
const progressContainer = document.getElementById('progress-container');
const progressFill = document.getElementById('progress-fill');
const timeDisplay = document.getElementById('time-display');
const currentTrackName = document.getElementById('current-track-name');
const playlistItems = document.querySelectorAll('.playlist__item');
const mainPlayer = document.getElementById('main-player');
const volumeSlider = document.getElementById('volume-slider');
const volumeBtn = document.getElementById('volume-btn');

let currentTrackIndex = 0;
let lastVolume = 1;

const handleVolumeChange = (e) => {
    const volume = e.target.value;
    audio.volume = volume;
    lastVolume = volume;
};

const handleMuteToggle = () => {
    if (audio.volume > 0) {
        lastVolume = audio.volume;
        audio.volume = 0;
        volumeSlider.value = 0;
    } else {
        audio.volume = lastVolume || 1;
        volumeSlider.value = lastVolume || 1;
    }
};

const formatTime = (seconds) => {
    if (isNaN(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

const updateUI = () => {
    currentTrackName.textContent = tracks[currentTrackIndex].name;
    playlistItems.forEach((item, index) => {
        item.classList.toggle('playlist__item--active', index === currentTrackIndex);
    });
};

const handlePlayPause = () => {
    if (audio.paused) {
        audio.play();
        mainPlayer.classList.add('main-player--playing');
    } else {
        audio.pause();
        mainPlayer.classList.remove('main-player--playing');
    }
};

const handleTrackChange = (index) => {
    if (currentTrackIndex === index) return;

    currentTrackIndex = index;
    audio.src = tracks[currentTrackIndex].src;
    updateUI();
    audio.play();
    mainPlayer.classList.add('main-player--playing');
};

const handleProgressUpdate = () => {
    const percent = (audio.currentTime / audio.duration) * 100;
    progressFill.style.width = `${percent}%`;
    timeDisplay.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
};

const handleSeek = (e) => {
    const width = progressContainer.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;
    audio.currentTime = (clickX / width) * duration;
};

playPauseBtn.addEventListener('click', handlePlayPause);

audio.addEventListener('timeupdate', handleProgressUpdate);

audio.addEventListener('loadedmetadata', () => {
    timeDisplay.textContent = `0:00 / ${formatTime(audio.duration)}`;
});

audio.addEventListener('ended', () => {
    mainPlayer.classList.remove('main-player--playing');
    progressFill.style.width = '0%';
});

progressContainer.addEventListener('click', handleSeek);

volumeSlider.addEventListener('input', handleVolumeChange);
volumeBtn.addEventListener('click', handleMuteToggle);

playlistItems.forEach((item, index) => {
    item.addEventListener('click', () => handleTrackChange(index));
    item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleTrackChange(index);
        }
    });
});

updateUI();
