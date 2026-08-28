// ========== typing.js ==========
// Handles keyboard input, character comparison, cursor movement

const TypingModule = (function() {
    let charElements = [];
    let expectedChars = [];
    let currentIndex = 0;
    let correctChars = 0;
    let incorrectChars = 0;
    let totalKeystrokes = 0;
    let isComplete = false;
    let callbacks = {};

    function init(passageText) {
        expectedChars = passageText.split('');
        charElements = [];
        currentIndex = 0;
        correctChars = 0;
        incorrectChars = 0;
        totalKeystrokes = 0;
        isComplete = false;
    }

    function renderPassage(passageText, container) {
        container.innerHTML = '';
        const chars = passageText.split('');
        expectedChars = chars;
        charElements = [];
        chars.forEach((ch, idx) => {
            const span = document.createElement('span');
            span.className = 'char untyped';
            span.textContent = ch === ' ' ? '\u00A0' : ch;
            span.dataset.idx = idx;
            container.appendChild(span);
            charElements.push(span);
        });
        currentIndex = 0;
        if (charElements.length) {
            charElements[0].classList.add('current');
        }
    }

    function markChar(index, isCorrect) {
        const el = charElements[index];
        if (!el) return;
        el.classList.remove('untyped', 'correct', 'incorrect');
        el.classList.add(isCorrect ? 'correct' : 'incorrect');
    }

    function updateCursor() {
        charElements.forEach(el => el.classList.remove('current'));
        if (currentIndex < charElements.length) {
            charElements[currentIndex].classList.add('current');
        }
    }

    function handleKeyPress(key, onComplete) {
        if (isComplete) return false;
        if (key === 'Backspace') {
            if (currentIndex > 0) {
                const prevIdx = currentIndex - 1;
                const prevEl = charElements[prevIdx];
                const wasCorrect = prevEl.classList.contains('correct');
                const wasIncorrect = prevEl.classList.contains('incorrect');
                if (wasCorrect) {
                    correctChars = Math.max(0, correctChars - 1);
                } else if (wasIncorrect) {
                    incorrectChars = Math.max(0, incorrectChars - 1);
                }
                totalKeystrokes = Math.max(0, totalKeystrokes - 1);
                prevEl.className = 'char untyped';
                currentIndex = prevIdx;
                updateCursor();
                if (callbacks.onStatsUpdate) {
                    callbacks.onStatsUpdate(getStats());
                }
                return true;
            }
            return false;
        }

        if (key.length !== 1) return false;

        const expected = expectedChars[currentIndex];
        if (expected === undefined) {
            return false;
        }

        const isCorrect = key === expected;
        markChar(currentIndex, isCorrect);
        if (isCorrect) {
            correctChars++;
        } else {
            incorrectChars++;
        }
        totalKeystrokes++;
        currentIndex++;

        updateCursor();

        if (callbacks.onStatsUpdate) {
            callbacks.onStatsUpdate(getStats());
        }

        // Check if passage is complete
        if (currentIndex >= expectedChars.length) {
            isComplete = true;
            if (onComplete) {
                onComplete();
            }
            return true;
        }

        return true;
    }

    function getStats() {
        return {
            correctChars,
            incorrectChars,
            totalKeystrokes,
            currentIndex,
            totalChars: expectedChars.length,
            isComplete
        };
    }

    function getCharElements() {
        return charElements;
    }

    function getCurrentIndex() {
        return currentIndex;
    }

    function getExpectedChars() {
        return expectedChars;
    }

    function onStatsUpdate(callback) {
        callbacks.onStatsUpdate = callback;
    }

    function resetTyping() {
        charElements.forEach(el => {
            el.className = 'char untyped';
        });
        currentIndex = 0;
        correctChars = 0;
        incorrectChars = 0;
        totalKeystrokes = 0;
        isComplete = false;
        if (charElements.length) {
            charElements[0].classList.add('current');
        }
        if (callbacks.onStatsUpdate) {
            callbacks.onStatsUpdate(getStats());
        }
    }

    return {
        init,
        renderPassage,
        handleKeyPress,
        getStats,
        getCharElements,
        getCurrentIndex,
        getExpectedChars,
        onStatsUpdate,
        resetTyping,
        updateCursor
    };
})();