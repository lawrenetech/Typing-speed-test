// ========== passages.js ==========
// Handles passage selection and management

const PassagesModule = (function() {
    // Embedded passages (in a real app, these would be loaded from data.json)
    const PASSAGES = [
        { id: 1, difficulty: 'easy', text: 'Learning to type quickly and accurately takes consistent practice.' },
        { id: 2, difficulty: 'easy', text: 'The quick brown fox jumps over the lazy dog.' },
        { id: 3, difficulty: 'easy', text: 'Practice makes perfect when it comes to typing speed.' },
        { id: 4, difficulty: 'medium', text: 'Technology continues to transform the way people communicate, work, and learn.' },
        { id: 5, difficulty: 'medium', text: 'Developing skill requires patience and a willingness to learn from mistakes.' },
        { id: 6, difficulty: 'medium', text: 'The human mind is capable of remarkable feats when fully engaged.' },
        { id: 7, difficulty: 'hard', text: 'Developing exceptional typing proficiency requires concentration, precision, consistency, and deliberate practice.' },
        { id: 8, difficulty: 'hard', text: 'Cognitive fluency and muscle memory are intertwined in the art of touch typing.' },
        { id: 9, difficulty: 'hard', text: 'Mastering the keyboard involves both speed and accuracy, a balance of skill and focus.' }
    ];

    function getRandomPassage(difficulty) {
        const filtered = PASSAGES.filter(p => p.difficulty === difficulty);
        if (!filtered.length) return PASSAGES[0];
        return filtered[Math.floor(Math.random() * filtered.length)];
    }

    function getAllPassages() {
        return PASSAGES;
    }

    return {
        getRandomPassage,
        getAllPassages
    };
})();