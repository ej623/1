/* Emoji party v1.2
   - Dancing Unicode emojis across the page
   - Editable message
   - Generated music: no external assets
   - Initial autoplay attempt
   - Play / Stop music button
   - Close with × or Escape

   Diagnostics:
     window.emojiParty.getAudioStatus()

   Stop everything:
     window.emojiParty.stop()
*/

(function () {
  "use strict";

  const settings = {
    message: "greetings from rene", // Use \n for a new line.
    emojis: ["🕺", "💃", "🥳", "😎", "🎉", "🎶", "✨", "🔥"],
    count: 64,
    bpm: 124,
    volume: 0.18, // 0 (silent) to 1.
    music: true,
    debug: true // Set false to suppress console diagnostics.
  };

  // Replace any previous instance.
  if (
    window.emojiParty &&
    typeof window.emojiParty.stop === "function"
  ) {
    window.emojiParty.stop();
  }

  let host, musicButton, musicStatus;
  let frame = 0;
  let audio, source;
  let audioDeadline = 0;
  let stopped = false;

  const audioReport = {
    version: "1.2",
    phase: "not-attempted",
    reason: "Startup has not run yet.",
    lastContextState: null,
    lastCurrentTime: null,
    sampleRate: null,
    hadPageInteractionAtAttempt: null,
    errorName: null,
    errorMessage: null
  };

  const api = {
    stop: stop,
    getAudioStatus: getAudioStatus
  };

  window.emojiParty = api;

  function getAudioStatus() {
    return Object.assign({}, audioReport, {
      contextOpen: !!audio,
      currentContextState: audio ? audio.state : null,
      currentTime: audio ? audio.currentTime : null,
      volume: settings.volume
    });
  }

  function reportAudio(phase, reason, error) {
    audioReport.phase = phase;
    audioReport.reason = reason;

    if (audio) {
      audioReport.lastContextState = audio.state;
      audioReport.lastCurrentTime = audio.currentTime;
      audioReport.sampleRate = audio.sampleRate;
    }

    audioReport.errorName = error
      ? String(error.name || "Error")
      : null;

    audioReport.errorMessage = error
      ? String(error.message || error)
      : null;

    updateMusicControls();

    if (settings.debug && window.console && window.console.info) {
      window.console.info("[emojiParty v1.2]", getAudioStatus());
    }
  }

  function updateMusicControls() {
    if (!musicButton) return;

    const supported = !!(
      window.AudioContext || window.webkitAudioContext
    );

    const playing = (
      !!audio &&
      audio.state === "running" &&
      !!source
    );

    musicButton.disabled = !settings.music || !supported;
    musicButton.textContent = playing
      ? "■ Stop music"
      : "▶ Play music";

    musicButton.style.opacity = musicButton.disabled
      ? "0.55"
      : "1";

    let text = "Click Play music to start sound.";

    if (!settings.music) {
      text = "Music is disabled.";
    } else if (!supported) {
      text = "Audio is unavailable in this browser.";
    } else if (playing) {
      text = "Music playing";
    } else if (audioReport.phase === "starting") {
      text = "Starting music…";
    } else if (audioReport.phase === "music-stopped") {
      text = "Music stopped";
    } else if (audioReport.phase === "interrupted") {
      text = "Audio paused. Click Play music to restart.";
    } else if (audioReport.errorMessage) {
      text = "Could not start audio. Click Play music to retry.";
    }

    if (musicStatus.textContent !== text) {
      musicStatus.textContent = text;
    }
  }

  function element(tag, parent, styles, text) {
    const node = document.createElement(tag);

    Object.assign(node.style, styles);

    if (text !== undefined) {
      node.textContent = text;
    }

    parent.appendChild(node);
    return node;
  }

  function stopAudio() {
    clearTimeout(audioDeadline);

    if (source) {
      try {
        source.stop();
      } catch (e) {
        // Already stopped.
      }

      source.disconnect();
      source = null;
    }

    if (audio) {
      const context = audio;
      audio = null;

      context.onstatechange = null;

      try {
        const closing = context.close();

        if (closing && closing.catch) {
          closing.catch(function () {});
        }
      } catch (e) {
        // Audio is optional.
      }
    }

    updateMusicControls();
  }

  function toggleMusic() {
    if (stopped) return;

    if (audio && audio.state === "running") {
      reportAudio(
        "music-stopped",
        "Music was stopped with its button."
      );

      stopAudio();
    } else {
      // Runs directly inside the real click/tap handler.
      tryMusic(true);
    }
  }

  function stop() {
    if (stopped) return;

    stopped = true;

    cancelAnimationFrame(frame);
    document.removeEventListener("DOMContentLoaded", start);
    document.removeEventListener("keydown", onKey);

    reportAudio(
      "stopped",
      "The effect was closed or replaced."
    );

    stopAudio();

    if (host) {
      host.remove();
    }

    if (window.emojiParty === api) {
      delete window.emojiParty;
    }
  }

  function onKey(event) {
    if (event.key === "Escape") {
      stop();
    }
  }

  // Generate a four-bar music loop entirely in memory.
  function musicBuffer(context) {
    const rate = 22050;
    const beat = 60 / settings.bpm;
    const tau = Math.PI * 2;

    const buffer = context.createBuffer(
      1,
      Math.ceil(16 * beat * rate),
      rate
    );

    const samples = buffer.getChannelData(0);

    const roots = [45, 41, 48, 43];

    const chords = [
      [69, 72, 76, 79],
      [65, 69, 72, 76],
      [67, 72, 76, 79],
      [67, 71, 74, 79]
    ];

    const pattern = [0, 1, 2, 1, 3, 2, 1, 2];

    function hz(note) {
      return 440 * Math.pow(2, (note - 69) / 12);
    }

    function mix(at, duration, wave) {
      const offset = Math.round(at * rate);

      const length = Math.min(
        Math.round(duration * rate),
        samples.length - offset
      );

      for (let i = 0; i < length; i++) {
        const t = i / rate;

        const fade = Math.max(
          0,
          Math.min(
            1,
            t / 0.004,
            (length - 1 - i) / (rate * 0.012)
          )
        );

        samples[offset + i] += wave(t) * fade;
      }
    }

    for (let step = 0; step < 32; step++) {
      const at = step * beat / 2;
      const bar = Math.floor(step / 8);

      const melody = hz(
        chords[bar][pattern[step % 8]]
      );

      // Melody.
      mix(at, beat * 0.44, function (t) {
        return 0.17 * (
          Math.sin(tau * melody * t) +
          0.25 * Math.sin(tau * melody * 2 * t)
        ) * Math.exp(-9 * t);
      });

      // Hi-hat.
      mix(at, 0.045, function (t) {
        return 0.09 *
          (Math.random() * 2 - 1) *
          Math.exp(-75 * t);
      });

      if (step % 2 === 0) {
        const bass = hz(roots[bar]);

        // Bass.
        mix(at, beat * 0.8, function (t) {
          return 0.28 *
            Math.sin(tau * bass * t) *
            Math.exp(-7 * t);
        });

        // Kick drum.
        mix(at, 0.25, function (t) {
          return 0.65 * Math.sin(
            tau * (
              48 * t +
              2.7 * (1 - Math.exp(-40 * t))
            )
          ) * Math.exp(-18 * t);
        });
      }

      // Snare.
      if (step % 8 === 2 || step % 8 === 6) {
        mix(at, 0.12, function (t) {
          return 0.2 *
            (Math.random() * 2 - 1) *
            Math.exp(-25 * t);
        });
      }
    }

    // Normalize to avoid clipping.
    let peak = 1;

    for (let i = 0; i < samples.length; i++) {
      peak = Math.max(peak, Math.abs(samples[i]));
    }

    for (let i = 0; i < samples.length; i++) {
      samples[i] *= 0.9 / peak;
    }

    return buffer;
  }

  function tryMusic(fromButton) {
    const Audio = (
      window.AudioContext ||
      window.webkitAudioContext
    );

    if (stopped) return;

    if (!settings.music) {
      reportAudio(
        "disabled",
        "Music is disabled in settings."
      );
      return;
    }

    if (!Audio) {
      reportAudio(
        "unsupported",
        "This environment does not expose Web Audio."
      );
      return;
    }

    // Close the previous attempt without awaiting close().
    // A button-triggered replacement must stay in the click handler.
    stopAudio();

    audioReport.lastContextState = null;
    audioReport.lastCurrentTime = null;
    audioReport.sampleRate = null;

    audioReport.hadPageInteractionAtAttempt =
      navigator.userActivation
        ? navigator.userActivation.hasBeenActive
        : null;

    try {
      // Let the browser choose its output sample rate.
      audio = new Audio();
      const context = audio;

      function observeState() {
        // Ignore callbacks from an older audio attempt.
        if (stopped || audio !== context) return;

        if (context.state === "running") {
          clearTimeout(audioDeadline);

          if (audioReport.phase !== "running") {
            reportAudio(
              "running",
              "The context is running. Audibility still depends on mute and output settings."
            );
          } else {
            updateMusicControls();
          }
        } else if (audioReport.phase === "running") {
          reportAudio(
            "interrupted",
            "Audio was suspended or interrupted. Use Play music to restart."
          );
        } else {
          updateMusicControls();
        }
      }

      context.onstatechange = observeState;

      reportAudio(
        fromButton ? "starting" : "attempting",
        fromButton
          ? "Starting audio directly from the music button."
          : "Attempting autoplay. The music button remains available."
      );

      // Call resume synchronously inside the click handler,
      // before generating the music buffer.
      const attempt = context.resume();

      if (attempt && attempt.then) {
        attempt.then(
          observeState,
          function (error) {
            if (stopped || audio !== context) return;

            reportAudio(
              "resume-error",
              "AudioContext.resume() rejected.",
              error
            );

            stopAudio();
          }
        );
      }

      const gain = audio.createGain();

      gain.gain.value = Math.max(
        0,
        Math.min(1, settings.volume)
      );

      gain.connect(audio.destination);

      source = audio.createBufferSource();
      source.buffer = musicBuffer(audio);
      source.loop = true;
      source.connect(gain);
      source.start(0);

      if (context.state === "running") {
        observeState();
      } else {
        // Blocked autoplay can leave resume() pending indefinitely.
        audioDeadline = setTimeout(function () {
          if (stopped || audio !== context) return;

          if (context.state === "running") {
            observeState();
          } else {
            reportAudio(
              "gave-up",
              "Audio did not start. Use Play music to try again."
            );

            stopAudio();
          }
        }, fromButton ? 3000 : 1000);
      }
    } catch (e) {
      reportAudio(
        "setup-error",
        "Audio initialization or startup failed.",
        e
      );

      stopAudio();
    }
  }

  function start() {
    if (stopped) return;

    host = element("div", document.documentElement, {
      all: "initial",
      position: "fixed",
      top: "0",
      left: "0",
      width: "100%",
      height: "100%",
      zIndex: "2147483647",
      pointerEvents: "none",
      overflow: "hidden",
      userSelect: "none",
      webkitUserSelect: "none",
      fontFamily: "system-ui, -apple-system, sans-serif"
    });

    host.setAttribute("data-emoji-party", "");

    // Isolate the overlay from the website's normal styling.
    const root = host.attachShadow
      ? host.attachShadow({ mode: "open" })
      : host;

    const layer = element("div", root, {});
    layer.setAttribute("aria-hidden", "true");

    const count = Math.min(
      settings.count,
      Math.max(
        18,
        Math.round(innerWidth * innerHeight / 15000)
      )
    );

    const columns = Math.ceil(
      Math.sqrt(
        count * innerWidth / Math.max(1, innerHeight)
      )
    );

    const rows = Math.ceil(count / columns);
    const dancers = [];

    for (let i = 0; i < count; i++) {
      const node = element("span", layer, {
        position: "absolute",
        display: "block",
        lineHeight: "1",

        left: (
          (
            i % columns +
            0.25 +
            Math.random() * 0.5
          ) / columns * 100
        ) + "%",

        top: (
          (
            Math.floor(i / columns) +
            0.3 +
            Math.random() * 0.4
          ) / rows * 100
        ) + "%",

        fontFamily:
          '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif',

        fontSize: (28 + Math.random() * 30) + "px",
        transform: "translate(-50%, -50%)",
        willChange: "transform"
      }, settings.emojis[i % settings.emojis.length]);

      dancers.push({
        node: node,
        phase: Math.random() * Math.PI * 2
      });
    }

    if (settings.message) {
      element("div", root, {
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: "translate(-50%, -50%)",
        boxSizing: "border-box",
        width: "86%",
        maxWidth: "900px",
        padding: "24px",
        color: "white",
        background: "rgba(12, 14, 25, 0.88)",
        borderRadius: "18px",
        fontSize: "clamp(22px, 5vw, 64px)",
        fontWeight: "800",
        lineHeight: "1.15",
        textAlign: "center",
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
        maxHeight: "75%",
        overflow: "hidden",
        boxShadow: "0 12px 50px rgba(0,0,0,.25)"
      }, settings.message);
    }

    // Music controls.
    const controls = element("div", root, {
      position: "absolute",
      left: "50%",
      bottom: "24px",
      transform: "translateX(-50%)",
      textAlign: "center",
      boxSizing: "border-box",
      maxWidth: "90%",
      padding: "12px 18px",
      background: "rgba(12,14,25,.92)",
      borderRadius: "14px",
      color: "white",
      boxShadow: "0 6px 24px rgba(0,0,0,.25)"
    });

    musicButton = element("button", controls, {
      pointerEvents: "auto",
      cursor: "pointer",
      minHeight: "44px",
      padding: "12px 22px",
      background: "white",
      color: "#151725",
      border: "0",
      borderRadius: "9px",
      font: "700 16px/1.2 system-ui, sans-serif"
    }, "▶ Play music");

    musicButton.type = "button";
    musicButton.addEventListener("click", toggleMusic);

    musicStatus = element("div", controls, {
      marginTop: "8px",
      font: "13px/1.4 system-ui, sans-serif"
    }, "Click Play music to start sound.");

    musicStatus.setAttribute("role", "status");
    musicStatus.setAttribute("aria-live", "polite");

    updateMusicControls();

    // Close everything.
    const close = element("button", root, {
      position: "absolute",
      right: "12px",
      top: "12px",
      width: "44px",
      height: "44px",
      pointerEvents: "auto",
      cursor: "pointer",
      background: "rgba(12,14,25,.88)",
      color: "white",
      border: "1px solid rgba(255,255,255,.4)",
      borderRadius: "50%",
      font: "28px/1 system-ui, sans-serif",
      padding: "0"
    }, "×");

    close.type = "button";
    close.title = "Close (Esc)";
    close.setAttribute("aria-label", "Stop emoji party");

    close.addEventListener("click", stop);
    document.addEventListener("keydown", onKey);

    function dance(time) {
      if (stopped) return;

      const clock =
        time / (60000 / settings.bpm) * Math.PI;

      dancers.forEach(function (dancer) {
        const sway = Math.sin(clock + dancer.phase);
        const hop = Math.abs(sway);

        dancer.node.style.transform =
          "translate(-50%, -50%) translate3d(" +
          (sway * 14) + "px," +
          (-hop * 26) + "px,0) rotate(" +
          (sway * 18) + "deg) scale(" +
          (1 + hop * 0.08) + ")";
      });

      frame = requestAnimationFrame(dance);
    }

    // Respect reduced-motion preferences.
    if (
      !window.matchMedia ||
      !window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      frame = requestAnimationFrame(dance);
    }

    // Try autoplay once; the button remains available if blocked.
    tryMusic(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      start,
      { once: true }
    );
  } else {
    start();
  }
})();
