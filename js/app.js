// ========== app.js ==========
// Main application controller

(function() {
    'use strict';

    // DOM References
    const passageDisplay = document.getElementById('passageDisplay');
    const typingArea = document.getElementById('typingArea');
    const wpmDisplay = document.getElementById('wpmDisplay');
    const accuracyDisplay = document.getElementById('accuracyDisplay');
    const timeDisplay = document.getElementById('timeDisplay');
    const startBtn = document.getElementById('startBtn');
    const restartBtn = document.getElementById('restartBtn');
    const resultsContainer = document.getElementById('resultsContainer');
    const personalBestSpan = document.getElementById('bestWpm');

    const diffBtns = document.querySelectorAll('#difficultyGroup .btn');
    const modeBtns = document.querySelectorAll('#modeGroup .btn');

    // Application State
    const appState = {
        difficulty: 'easy',
        mode: 'timed',
        passage: '',
        isRunning: false,
        isComplete: false,
        isFinished: false,
        personalBest: null
    };

    // ====== Initialize ======
    function init() {
        // Load personal best
        appState.personalBest = StorageModule.getPersonalBest();
        updatePersonalBestDisplay();

        // Load initial passage
        loadNewPassage();

        // Setup event listeners
        setupEventListeners();

        // Focus typing area
        typingArea.focus();
        updateStatsUI(0, 100);
    }

    // ====== Passage Management ======
    function loadNewPassage() {
        const passageObj = PassagesModule.getRandomPassage(appState.difficulty);
        appState.passage = passageObj.text;
        TypingModule.renderPassage(appState.passage, passageDisplay);
        TypingModule.onStatsUpdate(updateStatsUI);
        resultsContainer.classList.add('hidden');
        appState.isComplete = false;
        appState.isFinished = false;
    }

    // ====== Stats UI ======
    function updateStatsUI(stats) {
        if (!stats) {
            const s = TypingModule.getStats();
            const elapsed = TimerModule.getElapsed();
            const { wpm, accuracy } = ResultsModule.calculateStats(
                s.correctChars, s.incorrectChars, elapsed
            );
            wpmDisplay.textContent = wpm;
            accuracyDisplay.textContent = Math.round(accuracy) + '%';
            return;
        }

        const elapsed = TimerModule.getElapsed();
        const { wpm, accuracy } = ResultsModule.calculateStats(
            stats.correctChars, stats.incorrectChars, elapsed
        );
        wpmDisplay.textContent = wpm;
        accuracyDisplay.textContent = Math.round(accuracy) + '%';
    }

    function updatePersonalBestDisplay() {
        if (appState.personalBest !== null && appState.personalBest > 0) {
            personalBestSpan.textContent = appState.personalBest;
        } else {
            personalBestSpan.textContent = '—';
        }
    }

    // ====== Timer Callback ======
    function onTimerTick(elapsed) {
        const secs = Math.floor(elapsed);
        const mins = Math.floor(secs / 60);
        const displaySec = secs % 60;
        timeDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(displaySec).padStart(2, '0')}`;
        updateStatsUI(TypingModule.getStats());

        // Check timed mode completion
        if (appState.mode === 'timed' && elapsed >= 60) {
            endTest();
        }
    }

    // ====== Start Test ======
    function startTest() {
        if (appState.isRunning) return;
        if (appState.isComplete) {
            resetTest(false);
        }

        // Ensure passage is loaded
        if (!appState.passage) {
            loadNewPassage();
        }

        // Reset typing state
        TypingModule.resetTyping();
        TimerModule.reset();
        TimerModule.onTick(onTimerTick);

        // Start timer
        TimerModule.start();
        appState.isRunning = true;
        appState.isComplete = false;
        appState.isFinished = false;

        startBtn.disabled = true;
        resultsContainer.classList.add('hidden');
        typingArea.focus();
        updateStatsUI(TypingModule.getStats());
    }

    // ====== End Test ======
    function endTest() {
        if (appState.isFinished) return;
        appState.isFinished = true;
        appState.isComplete = true;
        appState.isRunning = false;

        TimerModule.stop();
        startBtn.disabled = true;

        // Remove cursor
        const charEls = TypingModule.getCharElements();
        charEls.forEach(el => el.classList.remove('current'));

        const stats = TypingModule.getStats();
        const elapsed = TimerModule.getElapsed();
        const resultStats = ResultsModule.calculateStats(
            stats.correctChars, stats.incorrectChars, elapsed
        );

        // Check personal best
        let isNewBest = false;
        let isBaseline = false;

        if (appState.personalBest === null || appState.personalBest === 0) {
            isBaseline = true;
            isNewBest = true;
            appState.personalBest = resultStats.wpm;
            StorageModule.setPersonalBest(resultStats.wpm);
            updatePersonalBestDisplay();
        } else if (resultStats.wpm > appState.personalBest) {
            isNewBest = true;
            appState.personalBest = resultStats.wpm;
            StorageModule.setPersonalBest(resultStats.wpm);
            updatePersonalBestDisplay();
        }

        // Display results
        resultsContainer.classList.remove('hidden');
        const restartBtnResults = ResultsModule.displayResults(
            resultsContainer, resultStats, isNewBest, isBaseline
        );

        if (restartBtnResults) {
            restartBtnResults.addEventListener('click', () => resetTest(false));
        }

        // Launch confetti if new best
        if (isNewBest && resultStats.wpm > 0) {
            launchConfetti();
        }
    }

    // ====== Reset Test ======
    function resetTest(keepPassage = false) {
        TimerModule.stop();
        TimerModule.reset();
        appState.isRunning = false;
        appState.isComplete = false;
        appState.isFinished = false;
        startBtn.disabled = false;

        resultsContainer.classList.add('hidden');
        resultsContainer.innerHTML = '';

        timeDisplay.textContent = '00:00';
        wpmDisplay.textContent = '0';
        accuracyDisplay.textContent = '100%';

        if (!keepPassage) {
            loadNewPassage();
        } else {
            TypingModule.resetTyping();
            TypingModule.updateCursor();
        }

        typingArea.focus();
    }

    // ====== Keyboard Handler ======
    function handleKeyDown(e) {
        if (appState.isComplete || appState.isFinished) return;

        // Start test on first keystroke if not running
        if (!appState.isRunning && !appState.isComplete) {
            startTest();
            // Process the key after start
            setTimeout(() => {
                processKey(e);
            }, 10);
            return;
        }

        processKey(e);
    }

    function processKey(e) {
        const key = e.key;
        if (key === 'Backspace') {
            e.preventDefault();
            TypingModule.handleKeyPress(key, endTest);
            updateStatsUI(TypingModule.getStats());
            return;
        }

        if (key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey) return;
        e.preventDefault();

        TypingModule.handleKeyPress(key, endTest);
        updateStatsUI(TypingModule.getStats());
    }

    // ====== Confetti ======
    function launchConfetti() {
        const canvas = document.getElementById('confetti-canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const pieces = Array.from({ length: 180 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            w: Math.random() * 8 + 4,
            h: Math.random() * 6 + 3,
            color: ['#f4c95d','#4ade80','#f87171','#60a5fa','#c084fc','#f9a8d4'][Math.floor(Math.random()*6)],
            vx: (Math.random() - 0.5) * 2.5,
            vy: Math.random() * 3 + 2,
            rot: Math.random() * 360,
            rotSpeed: (Math.random() - 0.5) * 8,
        }));

        let frameId = null;
        let startTime = Date.now();

        function draw() {
            const elapsed = (Date.now() - startTime) / 1000;
            if (elapsed > 4) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                cancelAnimationFrame(frameId);
                return;
            }
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            pieces.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.06;
                p.rot += p.rotSpeed;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot * Math.PI / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
                ctx.restore();
            });
            frameId = requestAnimationFrame(draw);
        }
        draw();
    }

    // ====== Event Listeners ======
    function setupEventListeners() {
        // Difficulty buttons
        diffBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (appState.isRunning) return;
                diffBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                appState.difficulty = btn.dataset.diff;
                resetTest(false);
            });
        });

        // Mode buttons
        modeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (appState.isRunning) return;
                modeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                appState.mode = btn.dataset.mode;
                resetTest(false);
            });
        });

        // Start button
        startBtn.addEventListener('click', startTest);

        // Restart button
        restartBtn.addEventListener('click', () => resetTest(false));

        // Keyboard events
        typingArea.addEventListener('keydown', handleKeyDown);

        // Click on typing area to focus
        typingArea.addEventListener('click', () => {
            typingArea.focus();
        });

        // Handle window resize for confetti
        window.addEventListener('resize', () => {
            const canvas = document.getElementById('confetti-canvas');
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });
    }

    // ====== Initialize App ======
    document.addEventListener('DOMContentLoaded', init);
})();