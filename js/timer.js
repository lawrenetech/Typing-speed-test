// ========== timer.js ==========
// Handles timer functionality

const TimerModule = (function() {
    let timerInterval = null;
    let startTime = null;
    let elapsedSeconds = 0;
    let isRunning = false;
    let callbacks = {};

    function start(callback) {
        if (isRunning) return;
        if (callback) callbacks.onTick = callback;
        startTime = Date.now() - elapsedSeconds * 1000;
        isRunning = true;
        timerInterval = setInterval(() => {
            const now = Date.now();
            elapsedSeconds = (now - startTime) / 1000;
            if (callbacks.onTick) {
                callbacks.onTick(elapsedSeconds);
            }
        }, 150);
    }

    function stop() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
        isRunning = false;
    }

    function reset() {
        stop();
        elapsedSeconds = 0;
        isRunning = false;
        if (callbacks.onTick) {
            callbacks.onTick(0);
        }
    }

    function getElapsed() {
        return elapsedSeconds;
    }

    function isTimerRunning() {
        return isRunning;
    }

    function onTick(callback) {
        callbacks.onTick = callback;
    }

    return {
        start,
        stop,
        reset,
        getElapsed,
        isTimerRunning,
        onTick
    };
})();