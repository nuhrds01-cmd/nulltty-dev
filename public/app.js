(() => {
  const THEMES = ["dracula", "tokyo", "catppuccin", "gruvbox"];
  const THEME_LABELS = {
    dracula: "dracula",
    tokyo: "tokyo-night",
    catppuccin: "catppuccin",
    gruvbox: "gruvbox",
  };
  const STORAGE_KEY = "nulltty.theme";

  function applyTheme(name) {
    const valid = THEMES.includes(name) ? name : "gruvbox";
    document.documentElement.setAttribute("data-theme", valid);
    try {
      localStorage.setItem(STORAGE_KEY, valid);
    } catch (_) {}

    document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
      btn.setAttribute(
        "aria-pressed",
        String(btn.getAttribute("data-theme-pick") === valid)
      );
    });

    const cycle = document.getElementById("theme-cycle-label");
    if (cycle) cycle.textContent = THEME_LABELS[valid];
    return valid;
  }

  let initial = "gruvbox";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && THEMES.includes(saved)) initial = saved;
  } catch (_) {}
  applyTheme(initial);

  document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(btn.getAttribute("data-theme-pick"));
    });
  });

  const cycleBtn = document.getElementById("theme-cycle");
  if (cycleBtn) {
    cycleBtn.addEventListener("click", () => {
      const current =
        document.documentElement.getAttribute("data-theme") || "gruvbox";
      const next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
      applyTheme(next);
    });
  }

  // Background track controller ("Midnight Access Granted")
  const SOUND_KEY = "nulltty.sound";
  const TRACK_NAME = "Midnight Access Granted";
  const bgAudio = new Audio("/audio/midnight-access-granted.m4a");
  bgAudio.loop = true;
  bgAudio.preload = "metadata";
  bgAudio.volume = 0.35;

  let savedSound = null;
  try {
    savedSound = localStorage.getItem(SOUND_KEY);
  } catch (_) {}
  let userMuted = savedSound === "off";

  const soundBtns = document.querySelectorAll("#sound-toggle");

  function isSoundPlaying() {
    return !bgAudio.paused && !bgAudio.muted;
  }

  function syncSoundUI() {
    const on = isSoundPlaying();
    soundBtns.forEach((btn) => {
      btn.setAttribute("data-sound", on ? "on" : "off");
      btn.setAttribute("aria-pressed", String(on));
      btn.setAttribute(
        "aria-label",
        on ? "Mute background track" : "Play background track"
      );
      const label = btn.querySelector(".sound-label");
      if (label) label.textContent = on ? "sound: on" : "sound: off";
    });
  }

  function onFirstGesture(e) {
    if (e.target && e.target.closest && e.target.closest("#sound-toggle")) {
      return;
    }
    if (!userMuted) {
      startAudio();
    }
  }

  function removeUnlockListeners() {
    document.removeEventListener("pointerdown", onFirstGesture);
    document.removeEventListener("keydown", onFirstGesture);
  }

  async function startAudio() {
    userMuted = false;
    bgAudio.muted = false;
    try {
      localStorage.setItem(SOUND_KEY, "on");
    } catch (_) {}
    try {
      await bgAudio.play();
      removeUnlockListeners();
    } catch (_) {
      // Autoplay blocked until next user gesture
    }
    syncSoundUI();
  }

  function muteAudio() {
    userMuted = true;
    removeUnlockListeners();
    bgAudio.pause();
    bgAudio.muted = true;
    try {
      localStorage.setItem(SOUND_KEY, "off");
    } catch (_) {}
    syncSoundUI();
  }

  function toggleAudio() {
    if (isSoundPlaying()) {
      muteAudio();
    } else {
      startAudio();
    }
  }

  bgAudio.addEventListener("play", syncSoundUI);
  bgAudio.addEventListener("pause", syncSoundUI);
  bgAudio.addEventListener("volumechange", syncSoundUI);

  soundBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleAudio();
    });
  });

  syncSoundUI();
  if (!userMuted) {
    document.addEventListener("pointerdown", onFirstGesture);
    document.addEventListener("keydown", onFirstGesture);
    startAudio();
  }

  // Modal helpers
  function openModal(id) {
    const el = document.getElementById(id);
    if (el && typeof el.showModal === "function") el.showModal();
  }

  function closeModal(el) {
    if (el && el.open) el.close();
  }

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal(btn.getAttribute("data-open-modal"));
    });
  });

  document.querySelectorAll("dialog.modal").forEach((dlg) => {
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) closeModal(dlg);
    });
    dlg.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(dlg));
    });
  });

  // Copy buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy");
      if (!text) return;
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "copied";
        setTimeout(() => {
          btn.textContent = orig;
        }, 1400);
      } catch (_) {
        btn.textContent = "copy failed";
        setTimeout(() => {
          btn.textContent = orig;
        }, 1400);
      }
    });
  });

  // Interactive CLI (only on home page)
  const cliForm = document.getElementById("cli-form");
  const cliInput = document.getElementById("cli-input");
  const cliOutput = document.getElementById("cli-output");

  if (!cliForm || !cliInput || !cliOutput) return;

  function appendLine(text, cls = "") {
    const div = document.createElement("div");
    div.className = "cli-entry";
    if (cls) {
      const span = document.createElement("span");
      span.className = cls;
      span.textContent = text;
      div.appendChild(span);
    } else {
      div.textContent = text;
    }
    cliOutput.appendChild(div);
    cliOutput.scrollTop = cliOutput.scrollHeight;
  }

  function runCommand(raw) {
    const input = raw.trim();
    if (!input) return;
    appendLine(`$ ${input}`, "echo");

    const parts = input.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = (parts[1] || "").toLowerCase();

    switch (cmd) {
      case "help":
        appendLine(
          "commands: whoami | ls | veneer | titrate | beta | theme <dracula|tokyo|catppuccin|gruvbox> | mute | unmute | x | privacy | support | contact | clear"
        );
        break;
      case "whoami":
        appendLine(
          "nulltty.dev — independent native software studio (iOS, Android, macOS, Linux, Windows)"
        );
        break;
      case "ls":
        appendLine(
          "drwxr-xr-x  veneer/   (macOS 14+ · v1.2.0 shipped)\ndrwxr-xr-x  titrate/  (Android & iOS · closed beta)",
          "ok"
        );
        break;
      case "veneer":
        appendLine("opening veneer release notes & install info...", "ok");
        openModal("modal-veneer");
        break;
      case "titrate":
      case "beta":
        appendLine("opening titrate beta & feature overview...", "ok");
        openModal("modal-titrate");
        break;
      case "theme": {
        const alias = arg === "tokyo-night" ? "tokyo" : arg;
        if (!alias) {
          const cur = document.documentElement.getAttribute("data-theme");
          appendLine(`active theme: ${cur}. options: ${THEMES.join(", ")}`);
        } else if (THEMES.includes(alias)) {
          applyTheme(alias);
          appendLine(`switched theme -> ${THEME_LABELS[alias]}`, "ok");
        } else {
          appendLine(
            `unknown theme "${arg}". try: dracula, tokyo, catppuccin, gruvbox`,
            "err"
          );
        }
        break;
      }
      case "privacy":
        window.location.href = "/privacy";
        break;
      case "support":
        window.location.href = "/support";
        break;
      case "x":
      case "twitter":
        appendLine("opening https://x.com/script_kiddie ...", "ok");
        window.open("https://x.com/script_kiddie", "_blank", "noopener,noreferrer");
        break;
      case "contact":
        appendLine("email: hello@nulltty.dev · github: github.com/nuhrds01-cmd · x: @script_kiddie (https://x.com/script_kiddie)", "ok");
        break;
      case "mute":
        muteAudio();
        appendLine(`sound off — muted "${TRACK_NAME}" (type "unmute" or click sound toggle)`, "ok");
        break;
      case "unmute":
        startAudio();
        appendLine(`sound on — playing "${TRACK_NAME}"`, "ok");
        break;
      case "sound":
      case "audio":
      case "music": {
        if (arg === "off" || arg === "mute" || arg === "stop") {
          muteAudio();
          appendLine(`sound off — muted "${TRACK_NAME}"`, "ok");
        } else if (arg === "on" || arg === "unmute" || arg === "play") {
          startAudio();
          appendLine(`sound on — playing "${TRACK_NAME}"`, "ok");
        } else {
          const willPlay = !isSoundPlaying();
          toggleAudio();
          appendLine(
            willPlay
              ? `sound on — playing "${TRACK_NAME}"`
              : `sound off — muted "${TRACK_NAME}"`,
            "ok"
          );
        }
        break;
      }
      case "clear":
        cliOutput.innerHTML = "";
        break;
      default:
        appendLine(`command not found: ${cmd} (type "help")`, "warn");
    }
  }

  cliForm.addEventListener("submit", (e) => {
    e.preventDefault();
    runCommand(cliInput.value);
    cliInput.value = "";
  });

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA";
    if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      cliInput.focus();
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      cliInput.focus();
    }
  });
})();
