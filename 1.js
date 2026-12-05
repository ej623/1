/* Emoji party v1.3
by RFE
*/

(function () {
  "use strict";

  const settings = {
    message: "YOU'VE BEEN\nVIBE-HACKED.", // Replace with your message.

    punchlines: [
      "Your productivity has left the chat.",
      "Your firewall has joined the dance floor.",
      "Installing questionable dance moves...",
      "Your browser is a nightclub now.",
      "Recovery code: CTRL + ALT + DANCE."
    ],

    emojis: ["🕺", "💃", "🥳", "😎", "🎉", "🎶", "✨", "🔥"],
    count: 64,
    bpm: 124,
    volume: 0.18,
    music: true,
    debug: true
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
  let animateMessage = function () {};

  const audioReport = {
    version: "1.3",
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
      window.console.info("[emojiParty v1.3]", getAudioStatus());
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

    musicButton.style.opacity = musicButton.disabled ? "0.55" : "1";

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

  function makeHackedMessage(root, reducedMotion) {
    const mono =
      'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

    const stage = element("div", root, {
      position: "absolute",
      top: "64px",
      bottom: "160px",
      left: "18px",
      right: "18px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    });

    const panel = element("section", stage, {
      position: "relative",
      boxSizing: "border-box",
      width: "100%",
      maxWidth: "760px",
      maxHeight: "100%",
      overflow: "auto",
      pointerEvents: "auto",
      padding: "clamp(16px, 3vw, 28px)",
      border: "1px solid #78ff99",
      borderRadius: "4px",
      color: "#a5ffba",
      backgroundColor: "rgba(3, 12, 8, .96)",
      backgroundImage:
        "repeating-linear-gradient(0deg, " +
        "rgba(120,255,153,.035) 0px, " +
        "rgba(120,255,153,.035) 1px, " +
        "transparent 1px, transparent 4px)",
      boxShadow:
        "0 0 42px rgba(80,255,130,.18), " +
        "0 20px 70px rgba(0,0,0,.65)",
      fontFamily: mono
    });

    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", "Party takeover");
    panel.tabIndex = 0;

    const header = element("div", panel, {
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "space-between",
      gap: "10px",
      alignItems: "center",
      paddingBottom: "14px",
      borderBottom: "1px solid #234732",
      fontSize: "11px",
      letterSpacing: "1px"
    });

    element(
      "span",
      header,
      {},
      "PARTY://SYSTEM OVERRIDE"
    );

    const badge = element("span", header, {
      color: "#ffb8cb",
      border: "1px solid #75404e",
      padding: "4px 7px"
    }, "INTRUSION DETECTED");

    const terminal = element("pre", panel, {
      margin: "16px 0",
      height: "6.4em",
      overflow: "hidden",
      whiteSpace: "pre-wrap",
      overflowWrap: "anywhere",
      fontFamily: mono,
      fontSize: "clamp(10px, 1.6vw, 13px)",
      lineHeight: "1.6",
      color: "#83c995"
    }, "> establishing suspicious dance connection... ▌");

    terminal.setAttribute("aria-hidden", "true");

    const title = element("h2", panel, {
      margin: "14px 0",
      minHeight: "2.2em",
      color: "#effff2",
      whiteSpace: "pre-wrap",
      overflowWrap: "anywhere",
      fontFamily: mono,
      fontWeight: "900",
      fontSize: "clamp(23px, 5.7vw, 60px)",
      lineHeight: "1.1",
      letterSpacing: "-1px",
      textShadow: "2px 0 #ff4d9d, -2px 0 #38e8ff",
      transformOrigin: "50% 50%"
    }, "UNAUTHORIZED\nDANCE MOVES");

    // Keep the accessible heading stable during visual scrambling.
    title.setAttribute("aria-label", String(settings.message));

    const caption = element("div", panel, {
      minHeight: "2.8em",
      margin: "0 0 14px",
      color: "#b3c9b9",
      fontSize: "clamp(12px, 1.8vw, 15px)",
      lineHeight: "1.4"
    }, "Please remain calm. The emojis have a plan.");

    const progressLabel = element("div", panel, {
      marginBottom: "7px",
      color: "#78ff99",
      fontSize: "11px",
      letterSpacing: "1px"
    }, "VIBE TRANSFER: 0%");

    progressLabel.setAttribute("aria-hidden", "true");

    const track = element("div", panel, {
      height: "4px",
      background: "#193623",
      overflow: "hidden"
    });

    track.setAttribute("aria-hidden", "true");

    const bar = element("div", track, {
      height: "100%",
      background: "linear-gradient(90deg, #39d97b, #b5ff5c)",
      transform: "scaleX(0)",
      transformOrigin: "left center"
    });

    element("div", panel, {
      marginTop: "12px",
      color: "#739a7e",
      fontSize: "10px",
      letterSpacing: "1px"
    }, "CTRL + ALT + DANCE  //  ESC = RESTORE BORING MODE");

    // Preserve emoji and other combined characters during typing.
    const segmenter = window.Intl && Intl.Segmenter
      ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
      : null;

    function letters(text) {
      return segmenter
        ? Array.from(
            segmenter.segment(String(text)),
            function (part) { return part.segment; }
          )
        : Array.from(String(text));
    }

    function write(node, text) {
      if (node.textContent !== text) {
        node.textContent = text;
      }
    }

    const lines = [
      "> unauthorized dance moves detected",
      "[OK] Serious mode disabled",
      "[OK] Rhythm privileges escalated",
      "[WARN] Firewall distracted by emojis",
      "[DONE] Page successfully party-hacked."
    ];

    const logChars = lines.map(letters);
    const message = String(settings.message);
    const messageChars = letters(message);

    const jokes = (
      settings.punchlines.length
        ? settings.punchlines
        : ["CTRL + ALT + DANCE."]
    ).map(letters);

    const charTime = 19;
    const linePause = 300;
    const revealTime = 850;

    const bootTime = logChars.reduce(function (sum, line) {
      return sum + line.length * charTime + linePause;
    }, 0);

    const noise = "#%&?▓▒░<>/01";

    function grantAccess() {
      write(badge, "ACCESS GRANTED");
      badge.style.color = "#a5ffba";
      badge.style.borderColor = "#467a52";
    }

    // Show the finished state immediately for reduced-motion users.
    if (reducedMotion) {
      terminal.textContent = lines.slice(-4).join("\n");
      title.textContent = message;
      caption.textContent = jokes[0].join("");
      progressLabel.textContent =
        "VIBE TRANSFER: 100% — PARTY MODE ENABLED";
      bar.style.transform = "scaleX(1)";
      grantAccess();

      return function () {};
    }

    let began = null;
    let lastTextUpdate = -Infinity;
    let lastPercent = -1;
    let granted = false;
    let revealedFinal = false;

    return function (time) {
      if (began === null) {
        began = time;
      }

      const elapsed = time - began;
      const finished = elapsed >= bootTime + revealTime;

      // Small, occasional text displacement; no fullscreen flashing.
      const glitch = (
        finished &&
        (elapsed - bootTime - revealTime) % 5300 > 5110
      );

      title.style.transform =
        "translate(" + (glitch ? 3 : 0) + "px," +
        (Math.sin(elapsed / 780) * 2) + "px) " +
        "skewX(" + (glitch ? -2 : 0) + "deg)";

      title.style.textShadow = glitch
        ? "-5px 0 #ff4d9d, 5px 0 #38e8ff"
        : "2px 0 #ff4d9d, -2px 0 #38e8ff";

      // Text updates do not need to run at the full display frame rate.
      if (time - lastTextUpdate < 45) return;
      lastTextUpdate = time;

      const percent = Math.min(
        100,
        Math.floor(elapsed / bootTime * 100)
      );

      if (percent !== lastPercent) {
        lastPercent = percent;

        progressLabel.textContent =
          "VIBE TRANSFER: " + percent + "%" +
          (percent === 100 ? " — PARTY MODE ENABLED" : "");

        bar.style.transform = "scaleX(" + percent / 100 + ")";
      }

      if (elapsed < bootTime) {
        let remaining = elapsed;
        const visible = [];

        for (let i = 0; i < logChars.length; i++) {
          const duration =
            logChars[i].length * charTime + linePause;

          if (remaining >= duration) {
            visible.push(lines[i]);
            remaining -= duration;
          } else {
            const count = Math.min(
              logChars[i].length,
              Math.floor(remaining / charTime)
            );

            visible.push(
              logChars[i].slice(0, count).join("") + " ▌"
            );

            break;
          }
        }

        write(terminal, visible.slice(-4).join("\n"));
      } else {
        if (!granted) {
          granted = true;
          grantAccess();
          write(terminal, lines.slice(-4).join("\n"));
        }

        if (finished && !revealedFinal) {
          revealedFinal = true;
          write(title, message);
        } else if (!finished) {
          const revealed = Math.floor(
            (elapsed - bootTime) / revealTime * messageChars.length
          );

          write(
            title,
            messageChars.map(function (char, index) {
              return index < revealed || /\s/.test(char)
                ? char
                : noise[Math.floor(Math.random() * noise.length)];
            }).join("")
          );
        }

        if (finished) {
          const jokeClock = elapsed - bootTime - revealTime;

          const joke = jokes[
            Math.floor(jokeClock / 4200) % jokes.length
          ];

          const shown = Math.min(
            joke.length,
            Math.floor(jokeClock % 4200 / 24)
          );

          write(
            caption,
            joke.slice(0, shown).join("") +
            (shown < joke.length ? " ▌" : "")
          );
        }
      }
    };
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
      // Stay inside the actual click/tap handler.
      tryMusic(true);
    }
  }

  function stop() {
    if (stopped) return;

    stopped = true;

    cancelAnimationFrame(frame);
    animateMessage = function () {};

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

    // Do not await closure: a manual attempt must remain in the click task.
    stopAudio();

    audioReport.lastContextState = null;
    audioReport.lastCurrentTime = null;
    audioReport.sampleRate = null;

    audioReport.hadPageInteractionAtAttempt =
      navigator.userActivation
        ? navigator.userActivation.hasBeenActive
        : null;

    try {
      audio = new Audio();
      const context = audio;

      function observeState() {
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

      // Resume directly from the click/tap before generating the buffer.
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
      fontFamily: "system-ui, -apple-system, sans-serif",
      background: "rgba(0, 7, 3, .22)"
    });

    host.setAttribute("data-emoji-party", "");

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

    const reducedMotion = !!(
      window.matchMedia &&
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    );

    if (settings.message) {
      animateMessage = makeHackedMessage(root, reducedMotion);
    }

    const controls = element("div", root, {
      position: "absolute",
      left: "50%",
      bottom: "24px",
      transform: "translateX(-50%)",
      textAlign: "center",
      boxSizing: "border-box",
      width: "90%",
      maxWidth: "420px",
      padding: "12px 18px",
      background: "rgba(3,12,8,.95)",
      border: "1px solid #315740",
      borderRadius: "4px",
      color: "#b3c9b9",
      boxShadow: "0 6px 24px rgba(0,0,0,.25)"
    });

    musicButton = element("button", controls, {
      pointerEvents: "auto",
      cursor: "pointer",
      minHeight: "44px",
      padding: "12px 22px",
      background: "#a5ffba",
      color: "#041008",
      whiteSpace: "nowrap",
      border: "0",
      borderRadius: "3px",
      font: "700 16px/1.2 ui-monospace, monospace"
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

      animateMessage(time);
      frame = requestAnimationFrame(dance);
    }

    if (!reducedMotion) {
      frame = requestAnimationFrame(dance);
    }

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
