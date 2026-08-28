// ========== results.js ==========
// Handles results calculation and display

const ResultsModule = (function() {
    function calculateStats(correctChars, incorrectChars, elapsedSeconds) {
        const total = correctChars + incorrectChars;
        const accuracy = total > 0 ? (correctChars / total) * 100 : 100;
        const minutes = elapsedSeconds / 60;
        const wpm = minutes > 0 ? Math.round((correctChars / 5) / minutes) : 0;
        return { correct: correctChars, incorrect: incorrectChars, total, accuracy, wpm };
    }

    function displayResults(container, stats, isNewBest, isBaseline) {
        const { wpm, accuracy, correct, incorrect, total } = stats;
        
        let celebrationHtml = '';
        if (isNewBest) {
            celebrationHtml = `<div class="celebration"><i class="fas fa-trophy"></i> ${isBaseline ? '🎉 Baseline Established!' : '🎉 High Score Smashed!'}</div>`;
        }

        container.innerHTML = `
            <div class="results-card">
                <h2>${isNewBest ? '🌟 New Record!' : 'Test Complete'}</h2>
                ${celebrationHtml}
                <div class="big-score">${wpm} <span style="font-size:1rem;font-weight:400;color:var(--muted)">WPM</span></div>
                <div class="results-grid">
                    <div class="result-item"><div class="r-label">Accuracy</div><div class="r-value">${Math.round(accuracy)}%</div></div>
                    <div class="result-item"><div class="r-label">Characters</div><div class="r-value">${total}</div></div>
                    <div class="result-item"><div class="r-label">Correct</div><div class="r-value" style="color:var(--success)">${correct}</div></div>
                    <div class="result-item"><div class="r-label">Incorrect</div><div class="r-value" style="color:var(--error)">${incorrect}</div></div>
                </div>
                <button class="btn btn-primary" id="resultsRestartBtn"><i class="fas fa-redo"></i> Restart Test</button>
            </div>
        `;

        return document.getElementById('resultsRestartBtn');
    }

    return {
        calculateStats,
        displayResults
    };
})();