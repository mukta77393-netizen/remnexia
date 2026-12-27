

document.addEventListener("DOMContentLoaded", () => {
    const cdAudio = document.getElementById("music");
    const cdTitle = document.querySelector(".songtitle");
    const cdPlayButton = document.querySelector(".playpause-track");
    const cdSeek = document.querySelector(".seek_slider");
    const cdCurrent = document.querySelector(".current-time");
    const cdDuration = document.querySelector(".total-duration");

    if (!cdAudio || !cdTitle || !cdPlayButton || !cdSeek || !cdCurrent || !cdDuration) {
        console.error("CD player elements not found!");
        return;
    }

    const cdTracks = [
      
        { name: "telepatía - kali uchis (sped up_nightcore) ", path: "c:\\Users\\Lenovo\\Downloads\\neocities-site (1)\\music\\1214(1).MP3" }, // index 0
        { name: "Burak yeter - Tuesday ", path: "c:\\Users\\Lenovo\\Downloads\\neocities-site (1)\\music\\videoplayback.m4a" }, // index 1
        { name: "DIA DELÍCIA - NAKAMA (Official Music Video) ", path: "c:\\Users\\Lenovo\\Downloads\\neocities-site (1)\\music\\DIA DELÍCIA - NAKAMA (Official Music Video) - Nakama.mp3" },
        { name: "Wonder Girls - Tell me", path: "c:\\Users\\Lenovo\\Downloads\\neocities-site (1)\\music\\1214.MP3" },
        { name: "New Jeans Jersey Remix SLOWED - (Jiandro x Dxrkaii)", path: "c:\\Users\\Lenovo\\Downloads\\neocities-site (1)\\music\\New Jeans Jersey Remix SLOWED - (Jiandro x Dxrkaii).mp3" }
    ];

    let cdIndex = 0;

    function formatTime(seconds) {
        if (!Number.isFinite(seconds)) return "0:00";

        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60).toString().padStart(2, "0");

        return minutes + ":" + secs;
    }

    function updatePlayIcon(playing) {
        cdPlayButton.innerHTML = playing
            ? '<button><img src="https://files.catbox.moe/njer0s.png" class="controlimg"></button>'
            : '<button><img src="https://files.catbox.moe/w93riq.png" class="controlimg"></button>';
    }

    function loadTrack(index) {
        cdIndex = index;
        cdAudio.src = cdTracks[cdIndex].path;
        cdAudio.load();

        cdTitle.textContent =
            "playing " + (cdIndex + 1) + " of " + cdTracks.length + ": " + cdTracks[cdIndex].name;

        cdCurrent.textContent = "0:00";
        cdDuration.textContent = "0:00";
        cdSeek.value = 0;
        updatePlayIcon(false);
    }

    async function playTrack() {
        try {
            await cdAudio.play();
            updatePlayIcon(true);
        } catch (error) {
            console.error("Could not play song:", error);
        }
    }

    function pauseTrack() {
        cdAudio.pause();
        updatePlayIcon(false);
    }

    window.playpauseTrack = function () {
        if (cdAudio.paused) {
            playTrack();
        } else {
            pauseTrack();
        }
    };

    window.nextTrack = function () {
        loadTrack((cdIndex + 1) % cdTracks.length);
        playTrack();
    };

    window.prevTrack = function () {
        loadTrack((cdIndex - 1 + cdTracks.length) % cdTracks.length);
        playTrack();
    };

    window.seekTo = function () {
        if (Number.isFinite(cdAudio.duration)) {
            cdAudio.currentTime = cdAudio.duration * (cdSeek.value / 100);
        }
    };

    // Update timer and progress bar while playing
    cdAudio.addEventListener("timeupdate", () => {
        if (!Number.isFinite(cdAudio.duration)) return;

        cdSeek.value = (cdAudio.currentTime / cdAudio.duration) * 100;
        cdCurrent.textContent = formatTime(cdAudio.currentTime);
    });

    // Show total song duration once audio loads
    cdAudio.addEventListener("loadedmetadata", () => {
        cdDuration.textContent = formatTime(cdAudio.duration);
    });

    // Automatically play the next song
    cdAudio.addEventListener("ended", window.nextTrack);

    // Update icon if audio is paused or played
    cdAudio.addEventListener("pause", () => updatePlayIcon(false));
    cdAudio.addEventListener("play", () => updatePlayIcon(true));

    loadTrack(0);
});

