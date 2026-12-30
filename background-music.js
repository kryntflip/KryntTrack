/* KryntTrack background music
 * Audio file: assets/audio/background-music.mp3
 * Loaded only after the authenticated dashboard has started.
 */
(function () {
  "use strict";

  if (window.KryntBackgroundMusic) return;

  const AUDIO_SRC = "assets/audio/background-music.mp3";
  const PREF_KEY = "kryntTrackBackgroundMusicEnabled";
  let audio = null;
  let initialized = false;

  function status(message) {
    const node = document.getElementById("musicStatus");
    const overviewStatus = document.getElementById("overviewMusicStatus");
    if (node) node.textContent = message;
    if (overviewStatus) overviewStatus.textContent = message;
    const playing = Boolean(audio && !audio.paused && !audio.ended);
    document.querySelectorAll(".kt-music-visualizer").forEach(el => el.classList.toggle("is-playing", playing));
    const toggleButton = document.getElementById("overviewMusicToggle");
    const toggleIcon = document.getElementById("overviewMusicToggleIcon");
    if (toggleButton && toggleIcon) {
      toggleButton.setAttribute("aria-label", playing ? "Pause music" : "Play music");
      toggleButton.title = playing ? "Pause music" : "Play music";
      toggleIcon.innerHTML = playing
        ? '<path d="M7 5h4v14H7zM15 5h4v14h-4z" fill="currentColor"/>'
        : '<path d="M8 5v14l11-7z" fill="currentColor"/>';
    }
    document.dispatchEvent(new CustomEvent("krynt-music-state", { detail: { playing, message } }));
  }

  function getAudio() {
    if (audio) return audio;
    audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.35;
    audio.addEventListener("playing", () => status("Background music is playing."));
    audio.addEventListener("pause", () => {
      if (localStorage.getItem(PREF_KEY) === "off") status("Music is off.");
    });
    audio.addEventListener("error", () => status("Music file not found. Upload background-music.mp3 to assets/audio."));
    return audio;
  }

  async function play() {
    localStorage.setItem(PREF_KEY, "on");
    const player = getAudio();
    try {
      await player.play();
      status("Background music is playing.");
      return true;
    } catch (error) {
      status("Your browser blocked autoplay. Music will start automatically after your first tap or interaction.");
      return false;
    }
  }

  function pause() {
    if (audio) audio.pause();
    status("Music is paused. Press Play to continue.");
  }

  function off() {
    localStorage.setItem(PREF_KEY, "off");
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    status("Music is off.");
  }

  function bindOverviewControls() {
    const toggleButton = document.getElementById("overviewMusicToggle");
    const offButton = document.getElementById("overviewMusicOff");
    if (toggleButton) toggleButton.addEventListener("click", () => {
      if (audio && !audio.paused) pause();
      else play();
    });
    if (offButton) offButton.addEventListener("click", off);
    status(audio && !audio.paused ? "Now playing" : (localStorage.getItem(PREF_KEY) === "off" ? "Music is off." : "Ready to play"));
  }

  function initialize() {
    if (initialized) return;
    initialized = true;
    const playButton = document.getElementById("musicPlayButton");
    const pauseButton = document.getElementById("musicPauseButton");
    const offButton = document.getElementById("musicOffButton");
    if (playButton) playButton.addEventListener("click", play);
    if (pauseButton) pauseButton.addEventListener("click", pause);
    if (offButton) offButton.addEventListener("click", off);

    if (localStorage.getItem(PREF_KEY) === "off") {
      status("Music is off.");
      return;
    }

    // Attempt autoplay immediately after the authenticated dashboard loads.
    // If the browser blocks sound autoplay, start automatically on the user's first interaction.
    play();
    const startAfterInteraction = () => {
      if (localStorage.getItem(PREF_KEY) === "off") return;
      if (!audio || audio.paused) play();
      document.removeEventListener("pointerdown", startAfterInteraction, true);
      document.removeEventListener("touchstart", startAfterInteraction, true);
      document.removeEventListener("keydown", startAfterInteraction, true);
    };
    document.addEventListener("pointerdown", startAfterInteraction, true);
    document.addEventListener("touchstart", startAfterInteraction, true);
    document.addEventListener("keydown", startAfterInteraction, true);
  }

  window.KryntBackgroundMusic = { play, pause, off };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();