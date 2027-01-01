(function () {
  const terminalElement = document.getElementById("terminal");
  const statusElement = document.getElementById("status");
  const shellInfoElement = document.getElementById("shell-info");
  const learningPanel = document.getElementById("learning-panel");
  const helpPanel = document.getElementById("help-panel");
  const learningLessonsEl = document.getElementById("learning-lessons");
  const toastEl = document.getElementById("toast");

  const socket = io({
    transports: ["websocket"],
  });

  let sessionId = null;
  let lessons = [];
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2000);
  }

  const isMobile = window.innerWidth < 640;

  const fitAddon = new FitAddon.FitAddon();
  const term = new Terminal({
    cursorBlink: true,
    cursorStyle: "block",
    fontFamily: '"JetBrains Mono", Consolas, "Cascadia Mono", monospace',
    fontSize: isMobile ? 12 : 14,
    lineHeight: 1.3,
    allowTransparency: true,
    theme: {
      background: "#04070f",
      foreground: "#e2e8f0",
      cursor: "#38bdf8",
      selectionBackground: "rgba(56, 189, 248, 0.28)",
      black: "#04070f",
      red: "#fb7185",
      green: "#34d399",
      yellow: "#fbbf24",
      blue: "#60a5fa",
      magenta: "#c084fc",
      cyan: "#38bdf8",
      white: "#f1f5f9",
      brightBlack: "#64748b",
      brightRed: "#fda4af",
      brightGreen: "#6ee7b7",
      brightYellow: "#fde68a",
      brightBlue: "#93c5fd",
      brightMagenta: "#d8b4fe",
      brightCyan: "#7dd3fc",
      brightWhite: "#ffffff",
    },
  });

  term.loadAddon(fitAddon);
  term.open(terminalElement);
  fitTerminal();
  term.focus();

  const handleResize = debounce(() => {
    fitTerminal();
    sendResize();
  }, 100);

  window.addEventListener("resize", handleResize);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", handleResize);
  }

  term.onData((data) => {
    socket.emit("terminal:input", data);
  });

  // Virtual shortcut keys for mobile & quick access
  document.querySelectorAll(".qkey").forEach((btn) => {
    btn.addEventListener("click", () => {
      const raw = btn.getAttribute("data-send") || "";
      const decoded = raw
        .replace(/\\t/g, "\t")
        .replace(/\\n/g, "\r")
        .replace(/\\u0003/g, "\u0003")
        .replace(/\\u001b/g, "\u001b");
      socket.emit("terminal:input", decoded);
      term.focus();
    });
  });

  let lastPasteTime = 0;

  term.attachCustomKeyEventHandler((e) => {
    if (e.ctrlKey && e.key === "c" && e.type === "keydown") {
      const selection = term.getSelection();
      if (selection && selection.length > 0) {
        navigator.clipboard?.writeText(selection);
        showToast("Selection copied");
        return false;
      }
      return true;
    }

    if (e.ctrlKey && e.key === "v" && e.type === "keydown") {
      e.preventDefault();
      e.stopPropagation();
      const now = Date.now();
      if (now - lastPasteTime < 200) return false;
      lastPasteTime = now;

      navigator.clipboard
        .readText()
        .then((text) => {
          if (text && text.length > 0) {
            socket.emit("terminal:input", text.replace(/\r\n/g, "\n"));
          }
        })
        .catch(() => {});
      return false;
    }

    if (e.ctrlKey && e.key === "a" && e.type === "keydown") {
      term.selectAll();
      return false;
    }

    return true;
  });

  socket.on("connect", () => {
    setStatus("Connecting...", "connecting");
    socket.emit("session:init", {
      sessionId: getSessionId(),
      cols: term.cols,
      rows: term.rows,
    });
  });

  socket.on("disconnect", () => {
    setStatus("Disconnected", "error");
    term.write("\r\n[Connection lost]\r\n");
  });

  socket.on("terminal:output", (data) => {
    term.write(data);
  });

  socket.on("session:ready", ({ sessionId: sid, shell, platform, fullAccess }) => {
    sessionId = sid;
    localStorage.setItem("ver-linux-session-id", sessionId);
    setStatus(fullAccess ? "Connected" : "Sandboxed", "normal");
    shellInfoElement.textContent = `${shell} · ${platform}`;
    term.focus();
    sendResize();
    loadLearningMode();
  });

  socket.on("terminal:error", ({ message }) => {
    setStatus("Error", "error");
    term.writeln("");
    term.writeln(`Error: ${message}`);
  });

  document.getElementById("btn-copy")?.addEventListener("click", async () => {
    const selection = term.getSelection();
    let text = selection;
    if (!text) {
      const buf = term.buffer.active;
      const lines = [];
      for (let i = 0; i < buf.length; i++) {
        const line = buf.getLine(i);
        if (line) lines.push(line.translateToString(true));
      }
      text = lines.join("\n").trim();
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast(selection ? "Copied selection" : "Copied terminal output");
    } catch {
      showToast("Copy unavailable");
    }
  });

  document.getElementById("btn-clear")?.addEventListener("click", () => {
    term.clear();
    socket.emit("terminal:input", "clear\r");
    term.focus();
  });

  document.getElementById("btn-learning")?.addEventListener("click", () => togglePanel(learningPanel));
  document.getElementById("btn-help")?.addEventListener("click", () => togglePanel(helpPanel));
  document.getElementById("close-learning")?.addEventListener("click", () => learningPanel.classList.add("hidden"));
  document.getElementById("close-help")?.addEventListener("click", () => helpPanel.classList.add("hidden"));

  function togglePanel(panel) {
    const wasHidden = panel.classList.contains("hidden");
    learningPanel.classList.add("hidden");
    helpPanel.classList.add("hidden");
    if (wasHidden) panel.classList.remove("hidden");
  }

  async function loadLearningMode() {
    try {
      const response = await fetch("/api/learning/lessons");
      lessons = await response.json();
      const progressResponse = await fetch(`/api/learning/progress/${sessionId}`);
      const progress = await progressResponse.json();
      renderLessons(lessons, progress);
    } catch (err) {
      console.error("Failed to load learning mode:", err);
    }
  }

  function renderLessons(list, progress) {
    learningLessonsEl.innerHTML = "";
    list.forEach((lesson, index) => {
      const isCompleted = progress.completedLessons.includes(lesson.id);
      const isCurrent = index === progress.currentLesson || (!isCompleted && index === 0);
      const item = document.createElement("div");
      item.className =
        "lesson-item" + (isCompleted ? " completed" : "") + (isCurrent ? " current" : "");
      item.innerHTML = `
        <div class="lesson-title">
          <span class="lesson-order">${index + 1}</span>
          ${lesson.title}
        </div>
        <div class="lesson-desc">${lesson.description}</div>
        <div class="lesson-hint">
          <strong>Hint:</strong> ${lesson.hint}
        </div>
      `;
      item.addEventListener("click", () => {
        item.classList.toggle("expanded");
        if (!isCompleted) {
          socket.emit("learning:hint", { lessonId: lesson.id });
        }
      });
      learningLessonsEl.appendChild(item);
    });
  }

  function fitTerminal() {
    try {
      fitAddon.fit();
    } catch {
      // ignore initial layout race
    }
  }

  function sendResize() {
    socket.emit("terminal:resize", { cols: term.cols, rows: term.rows });
  }

  function setStatus(message, type = "normal") {
    statusElement.textContent = message;
    statusElement.className = "status";
    if (type === "connecting") statusElement.classList.add("connecting");
    else if (type === "error") statusElement.classList.add("error");
  }

  function getSessionId() {
    return localStorage.getItem("ver-linux-session-id");
  }

  function debounce(fn, wait) {
    let timeoutId;
    return function debounced() {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(fn, wait);
    };
  }
})();
