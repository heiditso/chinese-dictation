(function () {
  "use strict";

  const STORAGE_KEY = "p1_chinese_dictation_v1";

  const BADGE_DEFS = [
    { id: "first_20", icon: "🌟", name: "識字小星星", desc: "累積滿 20 分" },
    { id: "stroke_1", icon: "✏️", name: "神筆小畫家", desc: "完成筆順練習" },
    { id: "solve_5", icon: "🧩", name: "部件小達人", desc: "拼對 5 個詞語" },
    { id: "perfect_round", icon: "🏆", name: "全對挑戰王", desc: "一輪全部拼對" }
  ];

  const DEFAULT_LEADERBOARD = [
    { name: "陳小文", avatar: "🦁", score: 120, solved: 10 },
    { name: "林心怡", avatar: "🐰", score: 95, solved: 8 },
    { name: "張子軒", avatar: "🐶", score: 70, solved: 6 }
  ];

  let state = loadState();

  // 目前溫習／遊戲進度
  let currentDeck = null;
  let currentWordCards = [];
  let wordIndex = 0;
  let speechRate = 0.72;
  let activeCharIdx = 0;
  let hanziWriterInstance = null;
  let isFreeDrawMode = false;
  let listenedWordsSession = new Set();

  // 遊戲狀態
  let gameSlots = []; // { charIdx, partIdx, expected, placedTileId, el }
  let gameTiles = []; // { id, text, used }
  let activeSlotIndex = 0;
  let comboCount = 1;
  let roundEarnedScore = 0;
  let roundMistakeCount = 0;
  let currentWordMistake = false;
  let isCheckingGame = false;

  // 家長鎖題目
  let gateExpectedAnswer = 12;

  // === 初始化 ===
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          player: parsed.player || { name: "小樂", avatar: "🐼", score: 0, solved: 0, strokesDone: 0 },
          badges: parsed.badges || [],
          customDecks: parsed.customDecks || [],
          customWordsMeta: parsed.customWordsMeta || {},
          leaderboard: parsed.leaderboard || [...DEFAULT_LEADERBOARD],
          geminiKey: parsed.geminiKey || ""
        };
      }
    } catch (e) {
      console.warn("讀取紀錄失敗，使用預設資料", e);
    }
    return {
      player: { name: "小樂", avatar: "🐼", score: 0, solved: 0, strokesDone: 0 },
      badges: [],
      customDecks: [],
      customWordsMeta: {},
      leaderboard: [...DEFAULT_LEADERBOARD],
      geminiKey: ""
    };
  }

  function saveState() {
    syncPlayerToLeaderboard();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("儲存失敗", e);
    }
  }

  function syncPlayerToLeaderboard() {
    const { name, avatar, score, solved } = state.player;
    const idx = state.leaderboard.findIndex(item => item.isMe || item.name === name);
    const meEntry = { name, avatar, score, solved, isMe: true };
    if (idx >= 0) {
      state.leaderboard[idx] = meEntry;
    } else {
      state.leaderboard.push(meEntry);
    }
    state.leaderboard.sort((a, b) => b.score - a.score);
  }

  // === 溫和音效（Web Audio API，不需外部音檔） ===
  function playChime(type = "success") {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const notes = type === "success"
        ? [523.25, 659.25, 783.99] // C5 E5 G5
        : type === "tap"
        ? [440]
        : [260, 220];

      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type === "wrong" ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.12, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.26);
      });
    } catch (_) {}
  }

  // === 畫面切換 ===
  function showView(viewId) {
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    document.getElementById(viewId).classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateHeaderUI() {
    document.getElementById("player-avatar").textContent = state.player.avatar;
    document.getElementById("player-name-display").textContent = state.player.name;
    document.getElementById("total-score-display").textContent = state.player.score;
  }

  function addScore(points) {
    state.player.score += points;
    checkBadges();
    saveState();
    updateHeaderUI();
  }

  function checkBadges() {
    const unlock = (id) => {
      if (!state.badges.includes(id)) state.badges.push(id);
    };
    if (state.player.score >= 20) unlock("first_20");
    if (state.player.strokesDone >= 1) unlock("stroke_1");
    if (state.player.solved >= 5) unlock("solve_5");
  }

  // === 主頁渲染 ===
  function renderHome() {
    updateHeaderUI();
    const allDecks = [...state.customDecks, ...window.DEFAULT_DECKS];
    const grid = document.getElementById("decks-grid");
    grid.innerHTML = "";

    allDecks.forEach(deck => {
      const btn = document.createElement("button");
      btn.className = "deck-card";
      btn.innerHTML = `
        <div class="deck-top">
          <span class="deck-icon">${deck.icon || "📘"}</span>
          <span class="deck-count">${deck.words.length} 個詞語</span>
        </div>
        <div class="deck-title">${escapeHtml(deck.title)}</div>
        <div class="deck-preview-words">${deck.words.map(escapeHtml).join("・")}</div>
        <span class="deck-start-pill">開始溫習 ▶️</span>
      `;
      btn.addEventListener("click", () => startDeck(deck));
      grid.appendChild(btn);
    });

    const badgesRow = document.getElementById("badges-row");
    badgesRow.innerHTML = "";
    BADGE_DEFS.forEach(b => {
      const earned = state.badges.includes(b.id);
      const div = document.createElement("div");
      div.className = `badge-item ${earned ? "earned" : ""}`;
      div.innerHTML = `
        <span class="badge-item-icon">${b.icon}</span>
        <div>
          <div class="badge-item-name">${b.name}</div>
          <div class="badge-item-desc">${b.desc}</div>
        </div>
      `;
      badgesRow.appendChild(div);
    });
  }

  function startDeck(deck) {
    currentDeck = deck;
    currentWordCards = deck.words.map(w =>
      window.buildWordCard(w, state.customWordsMeta[w] || null)
    );
    wordIndex = 0;
    roundEarnedScore = 0;
    roundMistakeCount = 0;
    comboCount = 1;
    renderStudyCard();
    showView("view-study");
  }

  // === 溫習卡邏輯 ===
  function renderStudyCard() {
    const card = currentWordCards[wordIndex];
    if (!card) return;

    document.getElementById("study-progress").textContent = `${wordIndex + 1} / ${currentWordCards.length}`;
    document.getElementById("study-illustration").innerHTML = card.svg;
    document.getElementById("study-word-title").textContent = card.word;
    document.getElementById("study-meaning").textContent = card.meaning;
    document.getElementById("study-example").textContent = card.example;

    // 切換字元筆順頁籤
    activeCharIdx = 0;
    renderCharTabs(card);
    loadStrokeChar(card.chars[0].char);
  }

  function renderCharTabs(card) {
    const tabs = document.getElementById("stroke-char-tabs");
    tabs.innerHTML = "";
    card.chars.forEach((cObj, idx) => {
      const btn = document.createElement("button");
      btn.className = `char-tab ${idx === activeCharIdx ? "active" : ""}`;
      btn.textContent = cObj.char;
      btn.addEventListener("click", () => {
        activeCharIdx = idx;
        document.querySelectorAll(".char-tab").forEach((el, i) => el.classList.toggle("active", i === idx));
        loadStrokeChar(cObj.char);
      });
      tabs.appendChild(btn);
    });
  }

  // === 粵普朗讀（Web Speech API） ===
  function speakText(text, langType, awardListen = false) {
    if (!("speechSynthesis" in window)) {
      alert("您的瀏覽器暫不支援語音朗讀功能");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();

    if (langType === "yue") {
      utter.lang = "zh-HK";
      const hkVoice = voices.find(v =>
        v.lang.toLowerCase().includes("zh-hk") ||
        v.lang.toLowerCase().includes("yue") ||
        v.name.includes("Cantonese") ||
        v.name.includes("香港")
      );
      if (hkVoice) utter.voice = hkVoice;
    } else {
      utter.lang = "zh-TW";
      const cmnVoice = voices.find(v =>
        v.lang.toLowerCase().includes("zh-tw") ||
        v.lang.toLowerCase().includes("zh-cn") ||
        v.name.includes("Mandarin") ||
        v.name.includes("國語") ||
        v.name.includes("普通話")
      );
      if (cmnVoice) utter.voice = cmnVoice;
    }

    utter.rate = speechRate;
    utter.pitch = 1.05;
    window.speechSynthesis.speak(utter);

    if (awardListen && currentWordCards[wordIndex]) {
      const key = `${currentWordCards[wordIndex].word}-${langType}`;
      if (!listenedWordsSession.has(key)) {
        listenedWordsSession.add(key);
        addScore(2);
      }
    }
  }

  // Preload voices on iOS/Chrome
  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  }

  // === 筆順動畫與米字格手寫 ===
  function loadStrokeChar(char) {
    const target = document.getElementById("hanzi-target");
    const canvas = document.getElementById("fallback-canvas");
    const status = document.getElementById("stroke-status");

    target.innerHTML = "";
    hanziWriterInstance = null;

    if (isFreeDrawMode || typeof window.HanziWriter === "undefined") {
      activateFallbackCanvas(char, isFreeDrawMode ? "自由描紅模式：用手指跟著描寫吧！" : "離線米字格描紅模式：用手指跟著寫！");
      return;
    }

    canvas.classList.remove("active");
    target.style.display = "block";
    status.textContent = `正在載入「${char}」筆順...`;

    try {
      hanziWriterInstance = window.HanziWriter.create("hanzi-target", char, {
        width: 240,
        height: 240,
        padding: 18,
        showOutline: true,
        showCharacter: true,
        strokeAnimationSpeed: 1,
        delayBetweenStrokes: 260,
        strokeColor: "#1E293B",
        outlineColor: "#CBD5E1",
        drawingColor: "#FF7A59",
        drawingWidth: 18,
        onLoadCharDataSuccess: () => {
          status.textContent = "點「看筆順」看示範，或點「筆順挑戰」自己寫！";
        },
        onLoadCharDataError: () => {
          activateFallbackCanvas(char, "已切換米字格描紅板，用手指寫寫看！");
        }
      });
    } catch (e) {
      activateFallbackCanvas(char, "已切換米字格描紅板，用手指寫寫看！");
    }
  }

  function activateFallbackCanvas(char, message) {
    const target = document.getElementById("hanzi-target");
    const canvas = document.getElementById("fallback-canvas");
    target.style.display = "none";
    canvas.classList.add("active");
    document.getElementById("stroke-status").textContent = message;
    drawGhostCharOnCanvas(char);
  }

  function drawGhostCharOnCanvas(char) {
    const canvas = document.getElementById("fallback-canvas");
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.fillStyle = "rgba(148, 163, 184, 0.3)";
    ctx.font = "bold 170px 'PingFang HK', 'PingFang TC', 'Microsoft JhengHei', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(char, canvas.width / 2, canvas.height / 2 + 8);
    ctx.restore();
  }

  function setupFallbackDrawing() {
    const canvas = document.getElementById("fallback-canvas");
    const ctx = canvas.getContext("2d");
    let drawing = false;

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches ? e.touches[0] : e;
      return {
        x: (touch.clientX - rect.left) * (canvas.width / rect.width),
        y: (touch.clientY - rect.top) * (canvas.height / rect.height)
      };
    };

    const start = (e) => {
      if (!canvas.classList.contains("active")) return;
      e.preventDefault();
      drawing = true;
      const p = getPos(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.strokeStyle = "#FF7A59";
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    };

    const move = (e) => {
      if (!drawing) return;
      e.preventDefault();
      const p = getPos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };

    const end = () => {
      drawing = false;
    };

    canvas.addEventListener("pointerdown", start);
    canvas.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
  }

  // === 部件配對遊戲邏輯 ===
  function startGameRound() {
    wordIndex = 0;
    comboCount = 1;
    roundEarnedScore = 0;
    roundMistakeCount = 0;
    renderGameQuestion();
    showView("view-game");
  }

  function renderGameQuestion() {
    const card = currentWordCards[wordIndex];
    if (!card) return;
    isCheckingGame = false;
    currentWordMistake = false;

    document.getElementById("game-progress").textContent = `${wordIndex + 1} / ${currentWordCards.length}`;
    document.getElementById("combo-pill").textContent = `🔥 連擊 x${comboCount}`;
    document.getElementById("game-illustration").innerHTML = card.svg;
    document.getElementById("game-meaning-hint").textContent = `提示：${card.meaning}`;
    document.getElementById("game-feedback").textContent = "點下面方塊，放進發光的格子裡！";

    const slotsWrap = document.getElementById("target-word-slots");
    slotsWrap.innerHTML = "";
    gameSlots = [];
    const correctParts = [];

    card.chars.forEach((charObj, cIdx) => {
      const puzzleBox = document.createElement("div");
      puzzleBox.className = "char-puzzle-box";
      puzzleBox.innerHTML = `
        <span class="char-struct-tag">${charObj.label}</span>
        <div class="char-ghost">${escapeHtml(charObj.char)}</div>
      `;

      const grid = document.createElement("div");
      grid.className = `char-slots-grid struct-${charObj.struct}`;

      charObj.parts.forEach((part, pIdx) => {
        const slotIndex = gameSlots.length;
        const slotEl = document.createElement("button");
        slotEl.type = "button";
        slotEl.className = "part-slot";
        slotEl.setAttribute("aria-label", `第 ${cIdx + 1} 個字的第 ${pIdx + 1} 個部件格`);

        slotEl.addEventListener("click", () => handleSlotClick(slotIndex));
        grid.appendChild(slotEl);

        gameSlots.push({
          charIdx: cIdx,
          partIdx: pIdx,
          expected: part,
          placedTileId: null,
          el: slotEl
        });
        correctParts.push(part);
      });

      puzzleBox.appendChild(grid);
      slotsWrap.appendChild(puzzleBox);
    });

    // 準備選項方塊（正確部件 + 2～3 個干擾部件）
    const distractorCount = Math.min(3, Math.max(2, Math.floor(correctParts.length / 2) + 1));
    const availableDistractors = window.DISTRACTOR_PARTS.filter(d => !correctParts.includes(d));
    shuffleArray(availableDistractors);
    const chosenDistractors = availableDistractors.slice(0, distractorCount);

    const allParts = [...correctParts, ...chosenDistractors];
    shuffleArray(allParts);

    gameTiles = allParts.map((text, idx) => ({
      id: `tile-${idx}`,
      text,
      used: false
    }));

    activeSlotIndex = 0;
    renderPartsTray();
    updateSlotHighlights();
  }

  function renderPartsTray() {
    const tray = document.getElementById("parts-tray");
    tray.innerHTML = "";
    gameTiles.forEach(tile => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `part-tile ${tile.used ? "used" : ""}`;
      btn.textContent = tile.text;
      btn.addEventListener("click", () => handleTileClick(tile.id));
      tray.appendChild(btn);
    });
  }

  function updateSlotHighlights() {
    gameSlots.forEach((slot, idx) => {
      slot.el.classList.toggle("active-slot", idx === activeSlotIndex && !slot.placedTileId);
      if (slot.placedTileId) {
        const tile = gameTiles.find(t => t.id === slot.placedTileId);
        slot.el.textContent = tile ? tile.text : "";
        slot.el.classList.add("filled");
      } else {
        slot.el.textContent = "";
        slot.el.classList.remove("filled");
      }
    });
  }

  function handleSlotClick(slotIdx) {
    if (isCheckingGame) return;
    const slot = gameSlots[slotIdx];
    // 若格子已有部件，點一下退回下方
    if (slot.placedTileId) {
      const tile = gameTiles.find(t => t.id === slot.placedTileId);
      if (tile) tile.used = false;
      slot.placedTileId = null;
      slot.el.classList.remove("wrong-shake");
      activeSlotIndex = slotIdx;
      playChime("tap");
      renderPartsTray();
      updateSlotHighlights();
      return;
    }
    activeSlotIndex = slotIdx;
    updateSlotHighlights();
  }

  function handleTileClick(tileId) {
    if (isCheckingGame) return;
    const tile = gameTiles.find(t => t.id === tileId);
    if (!tile || tile.used) return;

    // 找出目前指定格或下一個空格
    let targetIdx = activeSlotIndex;
    if (gameSlots[targetIdx]?.placedTileId) {
      targetIdx = gameSlots.findIndex(s => !s.placedTileId);
    }
    if (targetIdx < 0) return;

    tile.used = true;
    gameSlots[targetIdx].placedTileId = tile.id;
    gameSlots[targetIdx].el.classList.remove("wrong-shake");
    playChime("tap");

    // 自動跳到下一個空格，讓小一只要連續點擊就完成
    const nextEmpty = gameSlots.findIndex(s => !s.placedTileId);
    activeSlotIndex = nextEmpty >= 0 ? nextEmpty : targetIdx;

    renderPartsTray();
    updateSlotHighlights();

    if (nextEmpty === -1) {
      verifyGameAnswer();
    }
  }

  function verifyGameAnswer() {
    isCheckingGame = true;
    let allCorrect = true;

    gameSlots.forEach(slot => {
      const tile = gameTiles.find(t => t.id === slot.placedTileId);
      const isRight = tile && tile.text === slot.expected;
      if (!isRight) {
        allCorrect = false;
        slot.el.classList.add("wrong-shake");
      } else {
        slot.el.classList.add("solved");
      }
    });

    if (allCorrect) {
      const bonus = (!currentWordMistake ? 5 : 0) + (comboCount > 1 ? 3 : 0);
      const earned = 10 + bonus;
      roundEarnedScore += earned;
      state.player.solved += 1;
      addScore(earned);
      comboCount += 1;
      playChime("success");

      const word = currentWordCards[wordIndex].word;
      document.getElementById("game-feedback").textContent = `🎉 太棒了！拼出「${word}」獲得 +${earned} 分！`;
      speakText(word, "yue", false);

      setTimeout(() => {
        if (wordIndex + 1 < currentWordCards.length) {
          wordIndex += 1;
          renderGameQuestion();
        } else {
          finishGameRound();
        }
      }, 1250);
    } else {
      currentWordMistake = true;
      roundMistakeCount += 1;
      comboCount = 1;
      document.getElementById("combo-pill").textContent = `🔥 連擊 x1`;
      playChime("wrong");
      document.getElementById("game-feedback").textContent = "橘色框框可以再換一個試試看，加油！";

      // 只退回放錯的方塊，保留答對的部分，減少小一挫敗感
      setTimeout(() => {
        gameSlots.forEach(slot => {
          const tile = gameTiles.find(t => t.id === slot.placedTileId);
          if (!tile || tile.text !== slot.expected) {
            if (tile) tile.used = false;
            slot.placedTileId = null;
          }
        });
        activeSlotIndex = gameSlots.findIndex(s => !s.placedTileId);
        isCheckingGame = false;
        renderPartsTray();
        updateSlotHighlights();
      }, 650);
    }
  }

  function finishGameRound() {
    if (roundMistakeCount === 0 && !state.badges.includes("perfect_round")) {
      state.badges.push("perfect_round");
      saveState();
    }
    document.getElementById("celebrate-summary").textContent =
      `你完成了「${currentDeck.title}」全部 ${currentWordCards.length} 個詞語的部件拼字！`;
    document.getElementById("celebrate-earned").textContent = roundEarnedScore;
    document.getElementById("modal-celebrate").classList.remove("hidden");
  }

  // === 龍虎榜 ===
  function renderLeaderboard() {
    syncPlayerToLeaderboard();
    document.getElementById("lb-my-avatar").textContent = state.player.avatar;
    document.getElementById("lb-my-name").textContent = state.player.name;
    document.getElementById("lb-my-score").textContent = state.player.score;
    document.getElementById("lb-my-solved").textContent = state.player.solved;

    const list = document.getElementById("leaderboard-list");
    list.innerHTML = "";
    state.leaderboard.forEach((row, idx) => {
      const div = document.createElement("div");
      div.className = `lb-row ${row.isMe ? "is-me" : ""}`;
      div.innerHTML = `
        <div class="lb-left">
          <span class="lb-rank">${idx + 1}</span>
          <span class="lb-avatar">${row.avatar}</span>
          <span class="lb-name">${escapeHtml(row.name)} ${row.isMe ? "(我)" : ""}</span>
        </div>
        <div class="lb-score">⭐ ${row.score} 分（${row.solved} 詞）</div>
      `;
      list.appendChild(div);
    });
  }

  // === 家長輸入與即時拆字預覽 ===
  function parseInputWords(rawText) {
    return rawText
      .split(/[\s,，、;；\n]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0 && /[\u4e00-\u9fff]/.test(s))
      .slice(0, 15);
  }

  function renderDecomposePreview() {
    const raw = document.getElementById("words-textarea").value;
    const words = parseInputWords(raw);
    const list = document.getElementById("live-decompose-preview");
    list.innerHTML = "";

    if (words.length === 0) {
      list.innerHTML = `<div class="parent-desc">在左邊輸入詞語後，這裡會即時顯示每個字的部件拆解結果！</div>`;
      return;
    }

    words.forEach(w => {
      const card = window.buildWordCard(w, state.customWordsMeta[w]);
      const row = document.createElement("div");
      row.className = "preview-word-row";
      const chipsHtml = card.chars
        .map(c => `<span class="preview-char-chip">${escapeHtml(c.char)} = ${c.parts.map(escapeHtml).join(" ＋ ")}（${c.label}）</span>`)
        .join("");
      row.innerHTML = `
        <span class="preview-word-title">${escapeHtml(w)}</span>
        <div class="preview-parts-badges">${chipsHtml}</div>
      `;
      list.appendChild(row);
    });
  }

  async function enrichWordsWithGeminiIfConfigured(words) {
    const key = document.getElementById("gemini-key-input").value.trim();
    state.geminiKey = key;
    saveState();

    if (!key) return;
    const unknownWords = words.filter(w => !window.WORD_LIBRARY[w] && !state.customWordsMeta[w]);
    if (unknownWords.length === 0) return;

    const btn = document.getElementById("btn-save-and-play");
    const oldText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "✨ AI 正在為新詞語生成解釋與例句...";

    try {
      const prompt = `請為香港小學一年級學生解釋以下繁體中文詞語，每個詞語回傳 JSON 陣列物件：{ "word": "...", "meaning": "15字內淺白解釋", "example": "貼近小學生日常的短例句", "emoji": "一個最貼切的emoji" }。詞語列表：${unknownWords.join("、")}。只回傳純 JSON 陣列，不要多餘文字。`;
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const items = JSON.parse(text);
          if (Array.isArray(items)) {
            items.forEach(item => {
              if (item.word) {
                state.customWordsMeta[item.word] = {
                  meaning: item.meaning,
                  example: item.example,
                  emoji: item.emoji || "🌟"
                };
              }
            });
            saveState();
          }
        }
      }
    } catch (err) {
      console.warn("AI 補充失敗，改用本地自動拆字與圖卡：", err);
    } finally {
      btn.disabled = false;
      btn.textContent = oldText;
    }
  }

  // === 家長鎖（Apple 兒童 App 友善設計） ===
  function openParentGate() {
    const a = Math.floor(Math.random() * 4) + 2; // 2..5
    const b = Math.floor(Math.random() * 4) + 2; // 2..5
    gateExpectedAnswer = a * b;
    document.getElementById("gate-question").textContent = `${a} × ${b} = ?`;
    document.getElementById("gate-answer").value = "";
    document.getElementById("gate-error").textContent = "";
    document.getElementById("modal-gate").classList.remove("hidden");
    setTimeout(() => document.getElementById("gate-answer").focus(), 100);
  }

  // === 工具函式 ===
  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // === 綁定所有事件 ===
  function bindEvents() {
    // 頂部導覽
    document.getElementById("btn-home").addEventListener("click", () => {
      renderHome();
      showView("view-home");
    });

    document.getElementById("btn-leaderboard").addEventListener("click", () => {
      renderLeaderboard();
      showView("view-leaderboard");
    });

    document.getElementById("btn-lb-back").addEventListener("click", () => {
      renderHome();
      showView("view-home");
    });

    document.getElementById("btn-parent-mode").addEventListener("click", openParentGate);
    document.getElementById("btn-quick-custom").addEventListener("click", openParentGate);

    // 家長鎖彈窗
    document.getElementById("btn-gate-cancel").addEventListener("click", () => {
      document.getElementById("modal-gate").classList.add("hidden");
    });

    document.getElementById("btn-gate-confirm").addEventListener("click", () => {
      const val = Number(document.getElementById("gate-answer").value.trim());
      if (val === gateExpectedAnswer) {
        document.getElementById("modal-gate").classList.add("hidden");
        document.getElementById("gemini-key-input").value = state.geminiKey || "";
        renderDecomposePreview();
        showView("view-parent");
      } else {
        document.getElementById("gate-error").textContent = "答案不對喔，請再算一下！";
      }
    });

    document.getElementById("gate-answer").addEventListener("keydown", (e) => {
      if (e.key === "Enter") document.getElementById("btn-gate-confirm").click();
    });

    // 玩家換名字彈窗
    document.getElementById("btn-edit-player").addEventListener("click", () => {
      document.getElementById("input-player-name").value = state.player.name;
      document.querySelectorAll(".avatar-opt").forEach(b => {
        b.classList.toggle("active", b.dataset.av === state.player.avatar);
      });
      document.getElementById("modal-player").classList.remove("hidden");
    });

    document.querySelectorAll(".avatar-opt").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".avatar-opt").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    document.getElementById("btn-player-cancel").addEventListener("click", () => {
      document.getElementById("modal-player").classList.add("hidden");
    });

    document.getElementById("btn-player-save").addEventListener("click", () => {
      const newName = document.getElementById("input-player-name").value.trim() || "小樂";
      const activeAv = document.querySelector(".avatar-opt.active")?.dataset.av || "🐼";
      state.player.name = newName;
      state.player.avatar = activeAv;
      saveState();
      updateHeaderUI();
      document.getElementById("modal-player").classList.add("hidden");
    });

    // 溫習卡按鈕
    document.getElementById("btn-study-back").addEventListener("click", () => {
      renderHome();
      showView("view-home");
    });

    document.querySelectorAll(".btn-speed").forEach(btn => {
      btn.addEventListener("click", () => {
        speechRate = Number(btn.dataset.rate);
        document.querySelectorAll(".btn-speed").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    document.getElementById("btn-speak-yue").addEventListener("click", () => {
      speakText(currentWordCards[wordIndex].word, "yue", true);
    });
    document.getElementById("btn-speak-cmn").addEventListener("click", () => {
      speakText(currentWordCards[wordIndex].word, "cmn", true);
    });
    document.getElementById("btn-ex-yue").addEventListener("click", () => {
      speakText(currentWordCards[wordIndex].example, "yue", false);
    });
    document.getElementById("btn-ex-cmn").addEventListener("click", () => {
      speakText(currentWordCards[wordIndex].example, "cmn", false);
    });

    document.getElementById("btn-prev-word").addEventListener("click", () => {
      if (wordIndex > 0) {
        wordIndex -= 1;
        renderStudyCard();
      }
    });

    document.getElementById("btn-next-word").addEventListener("click", () => {
      if (wordIndex + 1 < currentWordCards.length) {
        wordIndex += 1;
        renderStudyCard();
      } else {
        startGameRound();
      }
    });

    document.getElementById("btn-go-game").addEventListener("click", startGameRound);

    // 筆順按鈕
    document.getElementById("btn-animate-stroke").addEventListener("click", () => {
      const char = currentWordCards[wordIndex].chars[activeCharIdx].char;
      isFreeDrawMode = false;
      if (hanziWriterInstance) {
        document.getElementById("fallback-canvas").classList.remove("active");
        document.getElementById("hanzi-target").style.display = "block";
        document.getElementById("stroke-status").textContent = `正在示範「${char}」的筆順...`;
        hanziWriterInstance.animateCharacter();
      } else {
        loadStrokeChar(char);
      }
    });

    document.getElementById("btn-quiz-stroke").addEventListener("click", () => {
      const char = currentWordCards[wordIndex].chars[activeCharIdx].char;
      isFreeDrawMode = false;
      if (hanziWriterInstance) {
        document.getElementById("fallback-canvas").classList.remove("active");
        document.getElementById("hanzi-target").style.display = "block";
        document.getElementById("stroke-status").textContent = `請跟著格子寫出「${char}」！`;
        hanziWriterInstance.quiz({
          onMistake: () => {
            document.getElementById("stroke-status").textContent = "筆畫方向或順序有點不同，再試一次！";
          },
          onComplete: () => {
            playChime("success");
            state.player.strokesDone += 1;
            addScore(5);
            document.getElementById("stroke-status").textContent = `🎉 寫對了！「${char}」完成，+5 分！`;
          }
        });
      } else {
        activateFallbackCanvas(char, "自由描紅：寫完可以按其他功能繼續溫習！");
      }
    });

    document.getElementById("btn-free-draw").addEventListener("click", () => {
      isFreeDrawMode = true;
      const char = currentWordCards[wordIndex].chars[activeCharIdx].char;
      activateFallbackCanvas(char, "自由描紅板：用手指或觸控筆慢慢練習！");
    });

    document.getElementById("btn-clear-draw").addEventListener("click", () => {
      const char = currentWordCards[wordIndex].chars[activeCharIdx].char;
      if (document.getElementById("fallback-canvas").classList.contains("active")) {
        drawGhostCharOnCanvas(char);
      } else if (hanziWriterInstance) {
        loadStrokeChar(char);
      }
    });

    // 遊戲按鈕
    document.getElementById("btn-game-back").addEventListener("click", () => {
      wordIndex = 0;
      renderStudyCard();
      showView("view-study");
    });

    document.getElementById("btn-game-speak-yue").addEventListener("click", () => {
      speakText(currentWordCards[wordIndex].word, "yue", false);
    });
    document.getElementById("btn-game-speak-cmn").addEventListener("click", () => {
      speakText(currentWordCards[wordIndex].word, "cmn", false);
    });

    document.getElementById("btn-toggle-peek").addEventListener("click", () => {
      document.querySelectorAll(".char-puzzle-box").forEach(box => box.classList.toggle("peek-on"));
    });

    // 結算彈窗
    document.getElementById("btn-celebrate-home").addEventListener("click", () => {
      document.getElementById("modal-celebrate").classList.add("hidden");
      renderHome();
      showView("view-home");
    });

    document.getElementById("btn-celebrate-lb").addEventListener("click", () => {
      document.getElementById("modal-celebrate").classList.add("hidden");
      renderLeaderboard();
      showView("view-leaderboard");
    });

    // 家長區
    document.getElementById("btn-parent-back").addEventListener("click", () => {
      renderHome();
      showView("view-home");
    });

    document.getElementById("words-textarea").addEventListener("input", renderDecomposePreview);

    document.querySelectorAll(".chip-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.getElementById("words-textarea").value = btn.dataset.sample;
        renderDecomposePreview();
      });
    });

    document.getElementById("btn-save-and-play").addEventListener("click", async () => {
      const title = document.getElementById("deck-title-input").value.trim() || "今日默書練習";
      const words = parseInputWords(document.getElementById("words-textarea").value);
      if (words.length === 0) {
        alert("請先輸入至少一個中文詞語（例如：陽光, 花朵）");
        return;
      }

      await enrichWordsWithGeminiIfConfigured(words);

      const newDeck = {
        id: "custom-" + Date.now(),
        title,
        icon: "🌟",
        words
      };
      state.customDecks.unshift(newDeck);
      saveState();
      startDeck(newDeck);
    });
  }

  // === 啟動 ===
  setupFallbackDrawing();
  bindEvents();
  renderHome();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
})();
