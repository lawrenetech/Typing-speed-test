// ========== storage.js ==========
// Handles LocalStorage operations for personal best

const StorageModule = (function() {
    const STORAGE_KEY = 'typingPersonalBest';

    function getPersonalBest() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const val = JSON.parse(raw);
                return typeof val === 'number' ? val : null;
            }
            return null;
        } catch (_) {
            return null;
        }
    }

    function setPersonalBest(wpm) {
        if (typeof wpm !== 'number' || wpm <= 0) return false;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(wpm));
        return true;
    }

    function clearPersonalBest() {
        localStorage.removeItem(STORAGE_KEY);
    }

    return {
        getPersonalBest,
        setPersonalBest,
        clearPersonalBest
    };
})();