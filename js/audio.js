(function () {
  const audioEl = document.getElementById("bgMusic");
  const toggleBtn = document.getElementById("musicToggle");
  const pill = document.getElementById("musicPill");
  const stateLabel = document.getElementById("musicState");
  const artistLabel = document.querySelector(".music-artist");

  let isPlaying = false;
  let usingFallback = false;
  let audioCtx = null;
  let fallbackTimer = null;

  function setUI(playing, fallbackMode = false) {
    isPlaying = playing;
    pill.classList.toggle("is-playing", playing);
    toggleBtn.setAttribute("aria-pressed", String(playing));
    stateLabel.textContent = playing ? "PAUSE" : "PLAY";
    if (artistLabel) {
      artistLabel.textContent = fallbackMode ? "Add about-you.mp3" : "The 1975";
    }
  }

  // Must be called synchronously inside a user tap/click for iPhone Safari
  function ensureAudioContext() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Audible dreamy synth fallback if assets/music/about-you.mp3 is not added yet
  function startFallbackPad() {
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const chords = [
      [220.0, 277.18, 329.63, 415.3], // A maj7
      [246.94, 311.13, 369.99, 440.0], // B6
      [164.81, 246.94, 329.63, 415.3], // E maj7
      [185.0, 277.18, 329.63, 415.3] // F#m9
    ];
    let idx = 0;

    function playChord() {
      if (!isPlaying || !usingFallback) return;
      const now = ctx.currentTime;
      const freqs = chords[idx % chords.length];
      idx++;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1100, now);
      filter.connect(ctx.destination);

      freqs.forEach((f) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.08, now + 0.55);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

        osc.connect(gain);
        gain.connect(filter);
        osc.start(now);
        osc.stop(now + 3.5);
      });
    }

    stopFallbackPad();
    usingFallback = true;
    playChord();
    fallbackTimer = setInterval(playChord, 3200);
  }

  function stopFallbackPad() {
    usingFallback = false;
    if (fallbackTimer) {
      clearInterval(fallbackTimer);
      fallbackTimer = null;
    }
  }

  async function play() {
    if (isPlaying) return;
    // Unlock WebAudio synchronously while inside user gesture (required on iPhone)
    ensureAudioContext();

    try {
      audioEl.volume = 0.75;
      await audioEl.play();
      stopFallbackPad();
      setUI(true, false);
    } catch (_) {
      // No MP3 placed in assets/music/about-you.mp3 yet -> play audible synth fallback
      setUI(true, true);
      startFallbackPad();
    }
  }

  function pause() {
    if (!isPlaying) return;
    audioEl.pause();
    stopFallbackPad();
    setUI(false, false);
  }

  toggleBtn.addEventListener("click", () => {
    if (isPlaying) pause();
    else play();
  });

  window.MusicPlayer = { play, pause };
})();
