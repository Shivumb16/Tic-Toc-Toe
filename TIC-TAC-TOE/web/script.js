(function () {
  'use strict';

  const WINNING_COMBOS = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];

  function getEmptyCells(board) {
    const empty = [];
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) empty.push(i);
    }
    return empty;
  }

  function checkGameResult(board) {
    for (let i = 0; i < WINNING_COMBOS.length; i++) {
      const [a, b, c] = WINNING_COMBOS[i];
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { status: 'win', winner: board[a], line: [a, b, c] };
      }
    }
    if (board.every((cell) => cell !== null)) {
      return { status: 'draw', winner: null, line: null };
    }
    return { status: 'ongoing', winner: null, line: null };
  }

  function findWinningMove(board, symbol) {
    const empty = getEmptyCells(board);
    for (let i = 0; i < empty.length; i++) {
      const idx = empty[i];
      board[idx] = symbol;
      const res = checkGameResult(board);
      board[idx] = null;
      if (res.status === 'win' && res.winner === symbol) return idx;
    }
    return null;
  }

  function minimax(board, depth, isMaximizing, aiSymbol, humanSymbol) {
    const res = checkGameResult(board);
    if (res.status === 'win') return res.winner === aiSymbol ? 10 - depth : depth - 10;
    if (res.status === 'draw') return 0;

    const empty = getEmptyCells(board);
    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < empty.length; i++) {
        const idx = empty[i];
        board[idx] = aiSymbol;
        const score = minimax(board, depth + 1, false, aiSymbol, humanSymbol);
        board[idx] = null;
        if (score > bestScore) bestScore = score;
      }
      return bestScore;
    }
    let bestScore = Infinity;
    for (let i = 0; i < empty.length; i++) {
      const idx = empty[i];
      board[idx] = humanSymbol;
      const score = minimax(board, depth + 1, true, aiSymbol, humanSymbol);
      board[idx] = null;
      if (score < bestScore) bestScore = score;
    }
    return bestScore;
  }

  function getBestMove(board, aiSymbol) {
    const empty = getEmptyCells(board);
    if (empty.length === 9) {
      const openings = [0, 2, 4, 6, 8];
      return openings[Math.floor(Math.random() * openings.length)];
    }
    const humanSymbol = aiSymbol === 'X' ? 'O' : 'X';
    let bestScore = -Infinity;
    let bestMoves = [];
    for (let i = 0; i < empty.length; i++) {
      const idx = empty[i];
      board[idx] = aiSymbol;
      const score = minimax(board, 0, false, aiSymbol, humanSymbol);
      board[idx] = null;
      if (score > bestScore) {
        bestScore = score;
        bestMoves = [idx];
      } else if (score === bestScore) {
        bestMoves.push(idx);
      }
    }
    return bestMoves[Math.floor(Math.random() * bestMoves.length)];
  }

  function getComputerMove(board, aiSymbol, difficulty) {
    const empty = getEmptyCells(board);
    if (empty.length === 0) return null;
    const humanSymbol = aiSymbol === 'X' ? 'O' : 'X';
    const copy = board.slice();

    if (difficulty === 'easy') return empty[Math.floor(Math.random() * empty.length)];
    if (difficulty === 'medium') {
      const winMove = findWinningMove(copy, aiSymbol);
      if (winMove !== null) return winMove;
      if (Math.random() < 0.72) {
        const blockMove = findWinningMove(copy, humanSymbol);
        if (blockMove !== null) return blockMove;
      }
      if (copy[4] === null && Math.random() < 0.6) return 4;
      return empty[Math.floor(Math.random() * empty.length)];
    }
    return getBestMove(copy, aiSymbol);
  }

  class SoundFX {
    constructor() { this.ctx = null; }
    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    }
    playTone(freq, duration, type = 'sine', delay = 0, gainLevel = 0.12) {
      if (!state.soundEnabled) return;
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainLevel, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }
    playMoveX() { this.playTone(523.25, 0.11, 'triangle', 0, 0.14); }
    playMoveO() { this.playTone(392.0, 0.11, 'sine', 0, 0.14); }
    playWin() {
      this.playTone(523.25, 0.14, 'triangle', 0, 0.16);
      this.playTone(659.25, 0.14, 'triangle', 0.11, 0.16);
      this.playTone(783.99, 0.25, 'triangle', 0.22, 0.18);
    }
    playDraw() {
      this.playTone(349.23, 0.14, 'sine', 0, 0.12);
      this.playTone(311.13, 0.2, 'sine', 0.14, 0.12);
    }
    playClick() { this.playTone(640, 0.05, 'sine', 0, 0.06); }
  }

  const sfx = new SoundFX();
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  let confettiRaf = null;

  function launchConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    const colors = ['#3B82F6', '#EC4899', '#8B5CF6', '#F59E0B', '#10B981'];
    const pieces = Array.from({ length: 85 }, () => ({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 140,
      w: 8 + Math.random() * 6,
      h: 5 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 4,
      vy: 3 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    if (confettiRaf) cancelAnimationFrame(confettiRaf);
    const start = performance.now();
    function frame(now) {
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        confettiCtx.save();
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate(p.rot);
        confettiCtx.fillStyle = p.color;
        confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        confettiCtx.restore();
      });
      if (now - start < 2600) confettiRaf = requestAnimationFrame(frame);
      else confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
    confettiRaf = requestAnimationFrame(frame);
  }

  const STORAGE_KEY = 'ttt_ultimate_web_v1';
  const defaultState = {
    theme: 'light',
    soundEnabled: true,
    mode: 'ai',
    difficulty: 'medium',
    player1Name: 'Player 1',
    player2Name: 'Player 2',
    humanSymbol: 'X',
    scores: { X: 0, O: 0, draw: 0 },
    history: []
  };

  let state = loadState();
  let board = Array(9).fill(null);
  let currentPlayer = 'X';
  let gameResult = { status: 'ongoing', winner: null, line: null };
  let isAiThinking = false;
  let aiTimerId = null;
  let confirmCallback = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(defaultState),
        ...parsed,
        scores: { ...defaultState.scores, ...(parsed.scores || {}) },
        history: Array.isArray(parsed.history) ? parsed.history : []
      };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  function getPlayerDisplayNames() {
    if (state.mode === 'ai') {
      const human = state.player1Name.trim() || 'Player 1';
      return state.humanSymbol === 'X' ? { X: human, O: 'RoboMind AI' } : { X: 'RoboMind AI', O: human };
    }
    return { X: state.player1Name.trim() || 'Player 1', O: state.player2Name.trim() || 'Player 2' };
  }

  function getInitials(name) {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase() || 'P';
  }

  const viewHome = document.getElementById('view-home');
  const viewGame = document.getElementById('view-game');
  const navHome = document.getElementById('nav-home');
  const navGame = document.getElementById('nav-game');
  const cells = Array.from(document.querySelectorAll('.cell'));
  const diffPills = Array.from(document.querySelectorAll('.diff-pill'));
  const settingsModal = document.getElementById('settings-modal');
  const resultModal = document.getElementById('result-modal');
  const confirmModal = document.getElementById('confirm-modal');

  let draftMode = state.mode;
  let draftDiff = state.difficulty;
  let draftSymbol = state.humanSymbol;

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.getElementById('icon-moon').classList.toggle('hidden', state.theme === 'dark');
    document.getElementById('icon-sun').classList.toggle('hidden', state.theme === 'light');
  }

  function applySoundIcons() {
    document.getElementById('icon-sound-on').classList.toggle('hidden', !state.soundEnabled);
    document.getElementById('icon-sound-off').classList.toggle('hidden', state.soundEnabled);
  }

  function switchView(target) {
    viewHome.classList.toggle('active', target === 'home');
    viewGame.classList.toggle('active', target === 'game');
    navHome.classList.toggle('active', target === 'home');
    navGame.classList.toggle('active', target === 'game');
  }

  function createMarkSVG(player) {
    if (player === 'X') {
      return '<svg viewBox="0 0 64 64" class="mark-svg x" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"><line x1="16" y1="16" x2="48" y2="48"/><line x1="48" y1="16" x2="16" y2="48"/></svg>';
    }
    return '<svg viewBox="0 0 64 64" class="mark-svg o" fill="none" stroke="currentColor" stroke-width="8"><circle cx="32" cy="32" r="17"/></svg>';
  }

  function renderHomeSummary() {
    diffPills.forEach((pill) => pill.classList.toggle('active', pill.dataset.diff === state.difficulty));
    document.getElementById('home-p1-badge').textContent = 'X: ' + (state.player1Name || 'Player 1');
    document.getElementById('home-p2-badge').textContent = 'O: ' + (state.player2Name || 'Player 2');
    document.getElementById('home-history-count').textContent = String(state.history.length);
  }

  function renderScoreboard() {
    const names = getPlayerDisplayNames();
    const totalGames = state.scores.X + state.scores.O + state.scores.draw;
    document.getElementById('label-player-x').textContent = names.X;
    document.getElementById('label-player-o').textContent = names.O;
    document.getElementById('avatar-x').textContent = getInitials(names.X);
    document.getElementById('avatar-o').textContent = getInitials(names.O);
    document.getElementById('score-x').textContent = String(state.scores.X);
    document.getElementById('score-o').textContent = String(state.scores.O);
    document.getElementById('score-draw').textContent = String(state.scores.draw);
    document.getElementById('total-games-badge').textContent = 'Games: ' + totalGames;
    document.getElementById('arena-mode-badge').textContent =
      state.mode === 'ai'
        ? 'Single Player · ' + state.difficulty.charAt(0).toUpperCase() + state.difficulty.slice(1)
        : 'Two Player';

    const turnBanner = document.getElementById('turn-banner');
    const turnText = document.getElementById('turn-text');
    const cardX = document.getElementById('score-card-x');
    const cardO = document.getElementById('score-card-o');

    if (gameResult.status === 'ongoing') {
      turnBanner.classList.toggle('turn-o', currentPlayer === 'O');
      cardX.classList.toggle('active-turn', currentPlayer === 'X');
      cardO.classList.toggle('active-turn', currentPlayer === 'O');
      turnText.textContent = isAiThinking
        ? names[currentPlayer] + ' is thinking...'
        : names[currentPlayer] + "'s Turn (" + currentPlayer + ')';
    } else if (gameResult.status === 'win') {
      turnBanner.classList.toggle('turn-o', gameResult.winner === 'O');
      cardX.classList.toggle('active-turn', gameResult.winner === 'X');
      cardO.classList.toggle('active-turn', gameResult.winner === 'O');
      turnText.textContent = names[gameResult.winner] + ' Won!';
    } else {
      cardX.classList.remove('active-turn');
      cardO.classList.remove('active-turn');
      turnText.textContent = 'Round Ended in a Draw';
    }
  }

  function renderBoard() {
    cells.forEach((cell, idx) => {
      const val = board[idx];
      cell.className = 'cell';
      if (val) {
        if (cell.dataset.mark !== val) {
          cell.innerHTML = createMarkSVG(val);
          cell.dataset.mark = val;
        }
        cell.classList.add('occupied');
      } else {
        cell.innerHTML = '';
        delete cell.dataset.mark;
      }
      if (gameResult.status !== 'ongoing' || isAiThinking) cell.classList.add('locked');
      if (gameResult.status === 'win' && gameResult.line && gameResult.line.includes(idx)) {
        cell.classList.add(gameResult.winner === 'X' ? 'win-x' : 'win-o');
      }
    });

    const inlineResult = document.getElementById('inline-result');
    if (gameResult.status === 'ongoing') {
      inlineResult.classList.add('hidden');
    } else {
      const names = getPlayerDisplayNames();
      document.getElementById('inline-result-text').textContent =
        gameResult.status === 'win' ? `${names[gameResult.winner]} Wins!` : "It's a Draw!";
      inlineResult.classList.remove('hidden');
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderHistory() {
    const container = document.getElementById('history-list');
    if (state.history.length === 0) {
      container.innerHTML = '<p class="empty-history">No matches played yet. Start a round to record history!</p>';
      return;
    }
    container.innerHTML = state.history
      .map(
        (item) => `
          <div class="history-item">
            <div>
              <strong>${escapeHtml(item.summary)}</strong>
              <div class="history-meta">${escapeHtml(item.modeLabel)} · ${item.moves} moves · ${escapeHtml(item.time)}</div>
            </div>
            <span class="${item.winner === 'X' ? 'text-x' : item.winner === 'O' ? 'text-o' : 'muted'} font-bold">${escapeHtml(item.badge)}</span>
          </div>
        `
      )
      .join('');
  }

  function startRound() {
    if (aiTimerId) clearTimeout(aiTimerId);
    board = Array(9).fill(null);
    currentPlayer = 'X';
    gameResult = { status: 'ongoing', winner: null, line: null };
    isAiThinking = false;
    resultModal.classList.add('hidden');
    renderBoard();
    renderScoreboard();
    maybeTriggerAiMove();
  }

  function maybeTriggerAiMove() {
    if (state.mode !== 'ai' || gameResult.status !== 'ongoing') return;
    const aiSymbol = state.humanSymbol === 'X' ? 'O' : 'X';
    if (currentPlayer !== aiSymbol) return;
    isAiThinking = true;
    renderBoard();
    renderScoreboard();
    aiTimerId = setTimeout(() => {
      isAiThinking = false;
      const moveIdx = getComputerMove(board, aiSymbol, state.difficulty);
      if (moveIdx !== null) applyMove(moveIdx);
    }, 420);
  }

  function applyMove(index) {
    if (board[index] !== null || gameResult.status !== 'ongoing') return;
    board[index] = currentPlayer;
    if (currentPlayer === 'X') sfx.playMoveX();
    else sfx.playMoveO();
    gameResult = checkGameResult(board);
    if (gameResult.status !== 'ongoing') {
      finalizeRound();
    } else {
      currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
      renderBoard();
      renderScoreboard();
      maybeTriggerAiMove();
    }
  }

  function finalizeRound() {
    const names = getPlayerDisplayNames();
    const movesCount = board.filter((c) => c !== null).length;
    if (gameResult.status === 'win') {
      state.scores[gameResult.winner] += 1;
      sfx.playWin();
      launchConfetti();
    } else {
      state.scores.draw += 1;
      sfx.playDraw();
    }
    state.history.unshift({
      id: Date.now(),
      summary:
        gameResult.status === 'win'
          ? `${names[gameResult.winner]} defeated ${names[gameResult.winner === 'X' ? 'O' : 'X']}`
          : `${names.X} tied with ${names.O}`,
      modeLabel: state.mode === 'ai' ? `vs AI (${state.difficulty})` : 'Two Player',
      moves: movesCount,
      winner: gameResult.winner || 'draw',
      badge: gameResult.status === 'win' ? `${gameResult.winner} Won` : 'Draw',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    if (state.history.length > 25) state.history.length = 25;
    saveState();
    renderBoard();
    renderScoreboard();
    renderHistory();
    renderHomeSummary();
    setTimeout(showResultModal, 520);
  }

  function showResultModal() {
    const names = getPlayerDisplayNames();
    document.getElementById('result-badge').textContent = gameResult.status === 'win' ? '★' : 'VS';
    document.getElementById('result-title').textContent =
      gameResult.status === 'win' ? `${names[gameResult.winner]} Wins!` : "It's a Draw!";
    document.getElementById('result-subtitle').textContent =
      gameResult.status === 'win'
        ? `Victory with ${gameResult.winner} in three in a row!`
        : 'Well matched! Play another round to break the tie.';
    document.getElementById('res-label-x').textContent = names.X;
    document.getElementById('res-label-o').textContent = names.O;
    document.getElementById('res-score-x').textContent = String(state.scores.X);
    document.getElementById('res-score-o').textContent = String(state.scores.O);
    document.getElementById('res-score-draw').textContent = String(state.scores.draw);
    resultModal.classList.remove('hidden');
  }

  function openConfirm(title, message, onConfirm) {
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    confirmCallback = onConfirm;
    confirmModal.classList.remove('hidden');
  }

  function openSettings() {
    draftMode = state.mode;
    draftDiff = state.difficulty;
    draftSymbol = state.humanSymbol;
    document.getElementById('input-p1-name').value = state.player1Name;
    document.getElementById('input-p2-name').value = state.player2Name;
    document.getElementById('toggle-sound-check').checked = state.soundEnabled;
    document.getElementById('toggle-dark-check').checked = state.theme === 'dark';
    syncSettingsUI();
    settingsModal.classList.remove('hidden');
  }

  function syncSettingsUI() {
    document.querySelectorAll('[data-setting-mode]').forEach((b) => b.classList.toggle('active', b.dataset.settingMode === draftMode));
    document.querySelectorAll('[data-setting-diff]').forEach((b) => b.classList.toggle('active', b.dataset.settingDiff === draftDiff));
    document.querySelectorAll('[data-setting-symbol]').forEach((b) => b.classList.toggle('active', b.dataset.settingSymbol === draftSymbol));
    document.getElementById('settings-diff-field').classList.toggle('hidden', draftMode !== 'ai');
    document.getElementById('field-p2-name').classList.toggle('hidden', draftMode === 'ai');
  }

  document.getElementById('brand-home-trigger').addEventListener('click', () => switchView('home'));
  navHome.addEventListener('click', () => switchView('home'));
  navGame.addEventListener('click', () => { switchView('game'); renderBoard(); renderScoreboard(); });
  document.getElementById('nav-settings-btn').addEventListener('click', openSettings);
  document.getElementById('btn-sound-toggle').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    applySoundIcons();
  });
  document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    saveState();
    applyTheme();
  });
  diffPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      state.difficulty = pill.dataset.diff;
      saveState();
      renderHomeSummary();
      renderScoreboard();
    });
  });
  document.getElementById('btn-start-game').addEventListener('click', () => { switchView('game'); startRound(); });
  document.getElementById('btn-play-single').addEventListener('click', () => { state.mode = 'ai'; saveState(); switchView('game'); startRound(); });
  document.getElementById('btn-play-two').addEventListener('click', () => { state.mode = 'pvp'; saveState(); switchView('game'); startRound(); });
  document.getElementById('btn-home-settings').addEventListener('click', openSettings);
  document.getElementById('btn-about-settings').addEventListener('click', openSettings);
  document.getElementById('btn-about-history').addEventListener('click', () => { switchView('game'); document.getElementById('history-section').scrollIntoView({ behavior: 'smooth' }); });

  cells.forEach((cell) => {
    cell.addEventListener('click', () => {
      if (isAiThinking || gameResult.status !== 'ongoing') return;
      applyMove(Number(cell.dataset.index));
    });
  });

  document.getElementById('btn-new-game').addEventListener('click', startRound);
  document.getElementById('btn-restart-game').addEventListener('click', () => {
    openConfirm('Restart Current Round?', 'Clear all moves on the current board without resetting scores?', startRound);
  });
  document.getElementById('btn-reset-scores').addEventListener('click', () => {
    openConfirm('Reset All Scores?', 'Reset Player X wins, Player O wins, and Draws to 0?', () => {
      state.scores = { X: 0, O: 0, draw: 0 };
      saveState();
      startRound();
    });
  });
  document.getElementById('btn-clear-history').addEventListener('click', () => {
    if (state.history.length === 0) return;
    openConfirm('Clear Match History?', 'Remove all saved match records?', () => {
      state.history = [];
      saveState();
      renderHistory();
      renderHomeSummary();
    });
  });
  document.getElementById('btn-game-settings').addEventListener('click', openSettings);
  document.getElementById('btn-back-home').addEventListener('click', () => switchView('home'));
  document.getElementById('btn-show-result-popup').addEventListener('click', showResultModal);

  document.querySelectorAll('[data-setting-mode]').forEach((b) => b.addEventListener('click', () => { draftMode = b.dataset.settingMode; syncSettingsUI(); }));
  document.querySelectorAll('[data-setting-diff]').forEach((b) => b.addEventListener('click', () => { draftDiff = b.dataset.settingDiff; syncSettingsUI(); }));
  document.querySelectorAll('[data-setting-symbol]').forEach((b) => b.addEventListener('click', () => { draftSymbol = b.dataset.settingSymbol; syncSettingsUI(); }));
  document.getElementById('btn-close-settings').addEventListener('click', () => settingsModal.classList.add('hidden'));
  document.getElementById('btn-cancel-settings').addEventListener('click', () => settingsModal.classList.add('hidden'));

  document.getElementById('settings-form').addEventListener('submit', (e) => {
    e.preventDefault();
    state.player1Name = document.getElementById('input-p1-name').value.trim() || 'Player 1';
    state.player2Name = document.getElementById('input-p2-name').value.trim() || 'Player 2';
    state.mode = draftMode;
    state.difficulty = draftDiff;
    state.humanSymbol = draftSymbol;
    state.soundEnabled = document.getElementById('toggle-sound-check').checked;
    state.theme = document.getElementById('toggle-dark-check').checked ? 'dark' : 'light';
    saveState();
    applyTheme();
    applySoundIcons();
    renderHomeSummary();
    settingsModal.classList.add('hidden');
    startRound();
  });

  document.getElementById('btn-modal-play-again').addEventListener('click', startRound);
  document.getElementById('btn-modal-view-board').addEventListener('click', () => resultModal.classList.add('hidden'));
  document.getElementById('btn-modal-home').addEventListener('click', () => { resultModal.classList.add('hidden'); switchView('home'); });
  document.getElementById('btn-confirm-cancel').addEventListener('click', () => { confirmModal.classList.add('hidden'); confirmCallback = null; });
  document.getElementById('btn-confirm-ok').addEventListener('click', () => {
    confirmModal.classList.add('hidden');
    if (typeof confirmCallback === 'function') confirmCallback();
    confirmCallback = null;
  });

  const splashEl = document.getElementById('splash-intro');
  const skipSplashBtn = document.getElementById('btn-skip-splash');
  let splashTimerId = null;

  function dismissSplash() {
    if (!splashEl || splashEl.classList.contains('hidden')) return;
    if (splashTimerId) clearTimeout(splashTimerId);
    splashEl.classList.add('fade-out');
    setTimeout(() => {
      splashEl.classList.add('hidden');
    }, 450);
  }

  if (splashEl) {
    splashTimerId = setTimeout(dismissSplash, 8000);
    if (skipSplashBtn) skipSplashBtn.addEventListener('click', dismissSplash);
  }

  applyTheme();
  applySoundIcons();
  renderHomeSummary();
  renderHistory();
  renderBoard();
  renderScoreboard();
})();
