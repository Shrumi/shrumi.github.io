/* Плеер + лёгкая анимация страницы
   ShrUmi DjAga — «Не стареет твоя красота» */
(function () {
    "use strict";

    var player = document.getElementById("main-player");
    var audio = document.getElementById("audio-element");
    var playBtn = document.getElementById("play-pause-btn");
    var progress = document.getElementById("progress-container");
    var fill = document.getElementById("progress-fill");
    var timeDisplay = document.getElementById("time-display");
    var volumeBtn = document.getElementById("volume-btn");
    var volumeSlider = document.getElementById("volume-slider");

    if (!player || !audio || !playBtn) return;

    function fmt(sec) {
        if (!isFinite(sec) || sec < 0) sec = 0;
        var m = Math.floor(sec / 60);
        var s = Math.floor(sec % 60);
        return m + ":" + (s < 10 ? "0" + s : s);
    }

    function renderTime() {
        timeDisplay.textContent = fmt(audio.currentTime) + " / " + fmt(audio.duration);
    }

    function setPlaying(on) {
        player.classList.toggle("is-playing", !!on);
        playBtn.setAttribute("aria-label", on ? "Пауза" : "Воспроизвести");
    }

    playBtn.addEventListener("click", function () {
        if (audio.paused) {
            var p = audio.play();
            if (p && p.catch) p.catch(function () { setPlaying(false); });
        } else {
            audio.pause();
        }
    });

    audio.addEventListener("play", function () { setPlaying(true); });
    audio.addEventListener("pause", function () { setPlaying(false); });
    audio.addEventListener("ended", function () {
        setPlaying(false);
        audio.currentTime = 0;
        fill.style.width = "0%";
        renderTime();
    });
    audio.addEventListener("loadedmetadata", renderTime);
    audio.addEventListener("timeupdate", function () {
        var ratio = audio.duration ? audio.currentTime / audio.duration : 0;
        fill.style.width = (ratio * 100).toFixed(2) + "%";
        progress.setAttribute("aria-valuenow", Math.round(ratio * 100));
        renderTime();
    });

    function seekFromEvent(e) {
        var rect = progress.getBoundingClientRect();
        var x = (e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX) - rect.left;
        var ratio = Math.min(1, Math.max(0, x / rect.width));
        if (isFinite(audio.duration)) {
            audio.currentTime = ratio * audio.duration;
            fill.style.width = (ratio * 100).toFixed(2) + "%";
            renderTime();
        }
    }

    progress.addEventListener("click", seekFromEvent);
    progress.addEventListener("keydown", function (e) {
        if (!isFinite(audio.duration)) return;
        if (e.key === "ArrowRight") { audio.currentTime = Math.min(audio.duration, audio.currentTime + 5); e.preventDefault(); }
        if (e.key === "ArrowLeft") { audio.currentTime = Math.max(0, audio.currentTime - 5); e.preventDefault(); }
        if (e.key === " " || e.key === "Enter") { playBtn.click(); e.preventDefault(); }
    });

    /* Громкость */
    audio.volume = parseFloat(volumeSlider.value);
    volumeSlider.addEventListener("input", function () {
        audio.volume = parseFloat(volumeSlider.value);
        audio.muted = audio.volume === 0;
    });

    var lastVolume = 0.15;
    volumeBtn.addEventListener("click", function () {
        if (audio.volume > 0) {
            lastVolume = audio.volume;
            audio.volume = 0;
            volumeSlider.value = 0;
        } else {
            audio.volume = lastVolume || 0.15;
            volumeSlider.value = audio.volume;
        }
    });

    /* Пробел — play/pause, когда фокус не в поле ввода */
    document.addEventListener("keydown", function (e) {
        if (e.code !== "Space") return;
        var t = e.target;
        if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t === progress || t.isContentEditable)) return;
        e.preventDefault();
        playBtn.click();
    });

    /* Лепестки */
    var petalsHost = document.getElementById("petals");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (petalsHost && !reduce) {
        var colors = ["#f7dde2", "#e3a7b6", "#e5dcf1", "#cfe0cd", "#f0dfb8"];
        var COUNT = 16;
        for (var i = 0; i < COUNT; i++) {
            var el = document.createElement("span");
            el.className = "petal-fall";
            var size = 8 + Math.random() * 12;
            el.style.left = (Math.random() * 100).toFixed(2) + "vw";
            el.style.width = size.toFixed(1) + "px";
            el.style.height = size.toFixed(1) + "px";
            el.style.background = colors[i % colors.length];
            el.style.animationDuration = (14 + Math.random() * 16).toFixed(1) + "s";
            el.style.animationDelay = (-Math.random() * 24).toFixed(1) + "s";
            el.style.opacity = (0.3 + Math.random() * 0.35).toFixed(2);
            petalsHost.appendChild(el);
        }
    }

    /* Появление секций при скролле */
    var revealTargets = document.querySelectorAll(".about, .lyrics, .greeting");
    revealTargets.forEach(function (n) { n.classList.add("reveal"); });

    if ("IntersectionObserver" in window && !reduce) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        revealTargets.forEach(function (n) { io.observe(n); });
    } else {
        revealTargets.forEach(function (n) { n.classList.add("is-visible"); });
    }
})();
