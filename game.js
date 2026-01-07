// Sanskit: Word Roots Journey - Game Logic
// An interactive etymology education game

// ==========================================
// GAME STATE
// ==========================================
const GameState = {
    currentScreen: 'menu',
    isNewUser: true,
    student: {
        name: '',
        age: '',
        startDate: null
    },
    stats: {
        wordsLearned: 0,
        dayStreak: 0,
        totalScore: 0,
        gamesPlayed: 0,
        lastPlayed: null
    },
    pretest: {
        completed: false,
        score: 0,
        answers: [],
        timestamp: null
    },
    posttest: {
        completed: false,
        score: 0,
        answers: [],
        timestamp: null,
        unlocked: false
    },
    journey: {
        currentIndex: 0,
        words: [],
        score: 0
    },
    detective: {
        currentCase: 0,
        score: 0,
        cluesRevealed: 0
    },
    match: {
        score: 0,
        timeLeft: 60,
        timer: null,
        selectedModern: null,
        selectedSanskrit: null,
        matchedPairs: [],
        currentPairs: []
    },
    quiz: {
        currentQuestion: 0,
        questions: [],
        score: 0,
        streak: 0,
        bestStreak: 0,
        correctCount: 0
    }
};

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    loadAllData();
    initializeEventListeners();
    checkFirstTimeUser();
});

function loadAllData() {
    // Load student info
    const studentData = localStorage.getItem('sanskit_student');
    if (studentData) {
        const parsed = JSON.parse(studentData);
        GameState.student = { ...GameState.student, ...parsed };
        GameState.isNewUser = false;
    }
    
    // Load stats
    const saved = localStorage.getItem('sanskit_stats');
    if (saved) {
        const parsed = JSON.parse(saved);
        GameState.stats = { ...GameState.stats, ...parsed };
        
        // Check day streak
        if (GameState.stats.lastPlayed) {
            const lastPlayed = new Date(GameState.stats.lastPlayed);
            const today = new Date();
            const diffDays = Math.floor((today - lastPlayed) / (1000 * 60 * 60 * 24));
            if (diffDays > 1) {
                GameState.stats.dayStreak = 0;
            }
        }
    }
    
    // Load pre-test results
    const pretestData = localStorage.getItem('sanskit_pretest');
    if (pretestData) {
        GameState.pretest = JSON.parse(pretestData);
    }
    
    // Load post-test results
    const posttestData = localStorage.getItem('sanskit_posttest');
    if (posttestData) {
        GameState.posttest = JSON.parse(posttestData);
    }
    
    // Check if post-test should be unlocked
    checkPosttestUnlock();
}

function saveStats() {
    GameState.stats.lastPlayed = new Date().toISOString();
    localStorage.setItem('sanskit_stats', JSON.stringify(GameState.stats));
}

function saveStudent() {
    localStorage.setItem('sanskit_student', JSON.stringify(GameState.student));
}

function savePretest() {
    localStorage.setItem('sanskit_pretest', JSON.stringify(GameState.pretest));
}

function savePosttest() {
    localStorage.setItem('sanskit_posttest', JSON.stringify(GameState.posttest));
}

function checkFirstTimeUser() {
    if (GameState.isNewUser || !GameState.pretest.completed) {
        // Show welcome screen for new users
        navigateTo('welcome');
    } else {
        // Show menu for returning users
        navigateTo('menu');
        updateStatsDisplay();
        updateLearningProgress();
    }
}

function checkPosttestUnlock() {
    const wordsLearned = GameState.stats.wordsLearned || 0;
    const gamesPlayed = GameState.stats.gamesPlayed || 0;
    
    // Unlock post-test if: 10+ words learned AND 3+ games played
    GameState.posttest.unlocked = (wordsLearned >= 10 && gamesPlayed >= 3);
}

function updateStatsDisplay() {
    const wordsEl = document.getElementById('stat-words');
    const gamesEl = document.getElementById('stat-games');
    const scoreEl = document.getElementById('stat-score');
    const pretestEl = document.getElementById('stat-pretest');
    
    if (wordsEl) wordsEl.textContent = GameState.stats.wordsLearned || 0;
    if (gamesEl) gamesEl.textContent = GameState.stats.gamesPlayed || 0;
    if (scoreEl) scoreEl.textContent = GameState.stats.totalScore || 0;
    if (pretestEl) pretestEl.textContent = GameState.pretest.completed ? 
        `${GameState.pretest.score}/10` : '-';
}

function updateLearningProgress() {
    // Calculate progress percentage (based on words learned out of total available)
    const totalWords = getAllWords().length;
    const learned = GameState.stats.wordsLearned || 0;
    const percent = Math.min(100, Math.round((learned / totalWords) * 100));
    
    const percentEl = document.getElementById('learning-percent');
    const ringEl = document.getElementById('learning-progress-ring');
    
    if (percentEl) percentEl.textContent = `${percent}%`;
    if (ringEl) {
        // SVG circle has circumference of ~283 (2 * PI * 45)
        const offset = 283 - (283 * percent / 100);
        ringEl.style.strokeDashoffset = offset;
    }
    
    // Update post-test button state
    checkPosttestUnlock();
    const posttestBtn = document.getElementById('take-posttest');
    const statusEl = document.getElementById('assessment-status');
    const cardEl = document.getElementById('posttest-card');
    
    if (posttestBtn && statusEl) {
        if (GameState.posttest.completed) {
            statusEl.textContent = `Completed! Score: ${GameState.posttest.score}/10`;
            posttestBtn.textContent = 'View Certificate';
            posttestBtn.disabled = false;
            if (cardEl) cardEl.classList.add('unlocked');
        } else if (GameState.posttest.unlocked) {
            statusEl.textContent = 'You\'re ready! Take your final assessment.';
            posttestBtn.disabled = false;
            posttestBtn.textContent = 'Take Test';
            if (cardEl) cardEl.classList.add('unlocked');
        } else {
            const wordsNeeded = Math.max(0, 10 - (GameState.stats.wordsLearned || 0));
            const gamesNeeded = Math.max(0, 3 - (GameState.stats.gamesPlayed || 0));
            statusEl.textContent = `Learn ${wordsNeeded} more words and play ${gamesNeeded} more games`;
            posttestBtn.disabled = true;
        }
    }
    
    // Update requirement indicators
    const reqWords = document.getElementById('req-words');
    const reqGames = document.getElementById('req-games');
    
    if (reqWords) {
        if ((GameState.stats.wordsLearned || 0) >= 10) {
            reqWords.classList.add('met');
            reqWords.querySelector('.req-icon').textContent = '✓';
        }
    }
    if (reqGames) {
        if ((GameState.stats.gamesPlayed || 0) >= 3) {
            reqGames.classList.add('met');
            reqGames.querySelector('.req-icon').textContent = '✓';
        }
    }
}

// ==========================================
// EVENT LISTENERS
// ==========================================
function initializeEventListeners() {
    // Welcome screen
    document.getElementById('start-pretest')?.addEventListener('click', startPretestFlow);
    
    // Pre-test
    document.getElementById('pretest-start')?.addEventListener('click', beginPretest);
    document.getElementById('pretest-continue')?.addEventListener('click', () => {
        navigateTo('menu');
        updateStatsDisplay();
        updateLearningProgress();
    });
    
    // Post-test
    document.getElementById('take-posttest')?.addEventListener('click', handlePosttestClick);
    document.getElementById('posttest-start')?.addEventListener('click', beginPosttest);
    document.getElementById('view-certificate')?.addEventListener('click', () => navigateTo('certificate'));
    
    // Certificate
    document.getElementById('cert-back')?.addEventListener('click', () => navigateTo('menu'));
    document.getElementById('cert-download')?.addEventListener('click', downloadCertificate);
    
    // Mode selection buttons
    document.querySelectorAll('.mode-card').forEach(card => {
        card.addEventListener('click', () => {
            const mode = card.dataset.mode;
            navigateTo(mode);
        });
    });
    
    // Back buttons
    document.querySelectorAll('.btn-back').forEach(btn => {
        btn.addEventListener('click', () => navigateTo('menu'));
    });
    
    // Journey mode
    document.getElementById('journey-next')?.addEventListener('click', nextJourneyWord);
    
    // Detective mode
    document.getElementById('detective-submit')?.addEventListener('click', submitDetectiveGuess);
    document.getElementById('detective-next')?.addEventListener('click', nextDetectiveCase);
    document.getElementById('detective-answer')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') submitDetectiveGuess();
    });
    
    // Match mode
    document.getElementById('match-retry')?.addEventListener('click', () => startMatch());
    document.getElementById('match-menu')?.addEventListener('click', () => navigateTo('menu'));
    
    // Quiz mode
    document.getElementById('quiz-next')?.addEventListener('click', nextQuizQuestion);
    document.getElementById('quiz-continue')?.addEventListener('click', () => startQuiz());
    document.getElementById('quiz-menu')?.addEventListener('click', () => navigateTo('menu'));
    
    // Modal close
    document.querySelector('.modal-close')?.addEventListener('click', closeModal);
    document.getElementById('word-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'word-modal') closeModal();
    });
}

function handlePosttestClick() {
    if (GameState.posttest.completed) {
        navigateTo('certificate');
    } else {
        navigateTo('posttest');
    }
}

// ==========================================
// NAVIGATION
// ==========================================
function navigateTo(screen) {
    // Stop any running timers
    if (GameState.match.timer) {
        clearInterval(GameState.match.timer);
        GameState.match.timer = null;
    }
    if (GameState.detective.clueTimer) {
        clearInterval(GameState.detective.clueTimer);
        GameState.detective.clueTimer = null;
    }
    
    // Hide all screens
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    
    // Show target screen
    const targetScreen = document.getElementById(`screen-${screen}`);
    if (targetScreen) {
        targetScreen.classList.add('active');
        GameState.currentScreen = screen;
        
        // Initialize the game mode
        switch(screen) {
            case 'welcome':
                // Nothing special needed
                break;
            case 'pretest':
                initPretest();
                break;
            case 'posttest':
                initPosttest();
                break;
            case 'certificate':
                showCertificate();
                break;
            case 'journey':
                startJourney();
                break;
            case 'detective':
                startDetective();
                break;
            case 'match':
                startMatch();
                break;
            case 'quiz':
                startQuiz();
                break;
            case 'menu':
                updateStatsDisplay();
                updateLearningProgress();
                break;
        }
    }
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================
function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function getAllWords() {
    return [...WORD_DATA.english, ...WORD_DATA.chinese];
}

function showAchievement(title, desc) {
    const toast = document.getElementById('achievement-toast');
    toast.querySelector('.achievement-title').textContent = title;
    toast.querySelector('.achievement-desc').textContent = desc;
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 4000);
}

function markWordLearned(wordId) {
    const learned = JSON.parse(localStorage.getItem('sanskit_learned') || '[]');
    if (!learned.includes(wordId)) {
        learned.push(wordId);
        localStorage.setItem('sanskit_learned', JSON.stringify(learned));
        GameState.stats.wordsLearned = learned.length;
        saveStats();
        
        // Achievement checks
        if (learned.length === 1) {
            showAchievement('First Discovery!', 'You learned your first Sanskrit root');
        } else if (learned.length === 10) {
            showAchievement('Etymology Explorer', 'You\'ve learned 10 word origins!');
        } else if (learned.length === 25) {
            showAchievement('Word Archaeologist', '25 words discovered! Amazing progress!');
        }
    }
}

function addScore(points) {
    GameState.stats.totalScore += points;
    saveStats();
}

function incrementGamesPlayed() {
    GameState.stats.gamesPlayed = (GameState.stats.gamesPlayed || 0) + 1;
    saveStats();
    checkPosttestUnlock();
}

// ==========================================
// PRE-TEST MODE
// ==========================================
let pretestState = { current: 0, score: 0, answers: [] };

function startPretestFlow() {
    const nameInput = document.getElementById('student-name');
    const ageSelect = document.getElementById('student-age');
    
    const name = nameInput?.value.trim();
    const age = ageSelect?.value;
    
    if (!name) {
        nameInput.style.borderColor = 'var(--error)';
        return;
    }
    
    // Save student info
    GameState.student.name = name;
    GameState.student.age = age || 'not specified';
    GameState.student.startDate = new Date().toISOString();
    saveStudent();
    
    navigateTo('pretest');
}

function initPretest() {
    pretestState = { current: 0, score: 0, answers: [] };
    document.getElementById('pretest-intro')?.classList.remove('hidden');
    document.getElementById('pretest-question-area')?.classList.add('hidden');
    document.getElementById('pretest-complete')?.classList.add('hidden');
    document.getElementById('pretest-total').textContent = PRETEST_QUESTIONS.length;
}

function beginPretest() {
    document.getElementById('pretest-intro')?.classList.add('hidden');
    document.getElementById('pretest-question-area')?.classList.remove('hidden');
    showPretestQuestion();
}

function showPretestQuestion() {
    const q = PRETEST_QUESTIONS[pretestState.current];
    if (!q) return;
    
    document.getElementById('pretest-current').textContent = pretestState.current + 1;
    document.getElementById('pretest-question').textContent = q.question;
    
    const progress = (pretestState.current / PRETEST_QUESTIONS.length) * 100;
    document.getElementById('pretest-progress-fill').style.width = `${progress}%`;
    
    const optionsEl = document.getElementById('pretest-options');
    optionsEl.innerHTML = '';
    
    q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'test-option';
        btn.textContent = opt;
        btn.addEventListener('click', () => handlePretestAnswer(idx, q.correct));
        optionsEl.appendChild(btn);
    });
}

function handlePretestAnswer(selected, correct) {
    const isCorrect = selected === correct;
    if (isCorrect) pretestState.score++;
    pretestState.answers.push({ selected, correct, isCorrect });
    
    // Visual feedback
    const options = document.querySelectorAll('#pretest-options .test-option');
    options.forEach((opt, idx) => {
        opt.style.pointerEvents = 'none';
        if (idx === correct) opt.classList.add('correct');
        if (idx === selected && !isCorrect) opt.classList.add('incorrect');
    });
    
    setTimeout(() => {
        pretestState.current++;
        if (pretestState.current >= PRETEST_QUESTIONS.length) {
            completPretest();
        } else {
            showPretestQuestion();
        }
    }, 800);
}

function completPretest() {
    // Save results
    GameState.pretest.completed = true;
    GameState.pretest.score = pretestState.score;
    GameState.pretest.answers = pretestState.answers;
    GameState.pretest.timestamp = new Date().toISOString();
    GameState.isNewUser = false;
    savePretest();
    
    // Show completion
    document.getElementById('pretest-question-area')?.classList.add('hidden');
    document.getElementById('pretest-complete')?.classList.remove('hidden');
    document.getElementById('pretest-score').textContent = pretestState.score;
    document.getElementById('pretest-progress-fill').style.width = '100%';
    
    // Set message based on score
    const msgEl = document.getElementById('pretest-message');
    if (pretestState.score >= 8) {
        msgEl.textContent = "Impressive! You already know quite a bit. Let's deepen your knowledge!";
    } else if (pretestState.score >= 5) {
        msgEl.textContent = "Good start! There's much more to discover on your learning journey.";
    } else {
        msgEl.textContent = "Perfect starting point! You're about to discover fascinating word origins.";
    }
}

// ==========================================
// POST-TEST MODE
// ==========================================
let posttestState = { current: 0, score: 0, answers: [] };

function initPosttest() {
    posttestState = { current: 0, score: 0, answers: [] };
    document.getElementById('posttest-intro')?.classList.remove('hidden');
    document.getElementById('posttest-question-area')?.classList.add('hidden');
    document.getElementById('posttest-complete')?.classList.add('hidden');
    document.getElementById('posttest-total').textContent = POSTTEST_QUESTIONS.length;
    
    // Update requirement indicators
    updateLearningProgress();
}

function beginPosttest() {
    document.getElementById('posttest-intro')?.classList.add('hidden');
    document.getElementById('posttest-question-area')?.classList.remove('hidden');
    showPosttestQuestion();
}

function showPosttestQuestion() {
    const q = POSTTEST_QUESTIONS[posttestState.current];
    if (!q) return;
    
    document.getElementById('posttest-current').textContent = posttestState.current + 1;
    document.getElementById('posttest-question').textContent = q.question;
    
    const progress = (posttestState.current / POSTTEST_QUESTIONS.length) * 100;
    document.getElementById('posttest-progress-fill').style.width = `${progress}%`;
    
    const optionsEl = document.getElementById('posttest-options');
    optionsEl.innerHTML = '';
    
    q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'test-option';
        btn.textContent = opt;
        btn.addEventListener('click', () => handlePosttestAnswer(idx, q.correct));
        optionsEl.appendChild(btn);
    });
}

function handlePosttestAnswer(selected, correct) {
    const isCorrect = selected === correct;
    if (isCorrect) posttestState.score++;
    posttestState.answers.push({ selected, correct, isCorrect });
    
    // Visual feedback
    const options = document.querySelectorAll('#posttest-options .test-option');
    options.forEach((opt, idx) => {
        opt.style.pointerEvents = 'none';
        if (idx === correct) opt.classList.add('correct');
        if (idx === selected && !isCorrect) opt.classList.add('incorrect');
    });
    
    setTimeout(() => {
        posttestState.current++;
        if (posttestState.current >= POSTTEST_QUESTIONS.length) {
            completePosttest();
        } else {
            showPosttestQuestion();
        }
    }, 800);
}

function completePosttest() {
    // Save results
    GameState.posttest.completed = true;
    GameState.posttest.score = posttestState.score;
    GameState.posttest.answers = posttestState.answers;
    GameState.posttest.timestamp = new Date().toISOString();
    savePosttest();
    
    // Show completion with comparison
    document.getElementById('posttest-question-area')?.classList.add('hidden');
    document.getElementById('posttest-complete')?.classList.remove('hidden');
    document.getElementById('posttest-progress-fill').style.width = '100%';
    
    const preScore = GameState.pretest.score;
    const postScore = posttestState.score;
    
    document.getElementById('compare-pre').textContent = preScore;
    document.getElementById('compare-post').textContent = postScore;
    
    const improvement = preScore > 0 
        ? Math.round(((postScore - preScore) / preScore) * 100)
        : (postScore * 10);
    
    const improvementEl = document.getElementById('improvement-badge');
    if (improvement > 0) {
        improvementEl.textContent = `+${improvement}% Improvement!`;
        improvementEl.style.background = 'linear-gradient(135deg, var(--success), var(--jade))';
    } else if (improvement === 0) {
        improvementEl.textContent = 'Same Score';
        improvementEl.style.background = 'var(--gold)';
    } else {
        improvementEl.textContent = `${improvement}%`;
        improvementEl.style.background = 'var(--saffron)';
    }
    
    showAchievement('Assessment Complete!', `You scored ${postScore}/10`);
}

// ==========================================
// CERTIFICATE
// ==========================================
function showCertificate() {
    const name = GameState.student.name || 'Student';
    const preScore = GameState.pretest.score || 0;
    const postScore = GameState.posttest.score || 0;
    const wordsLearned = GameState.stats.wordsLearned || 0;
    
    document.getElementById('cert-name').textContent = name;
    document.getElementById('cert-pre-score').textContent = `${preScore}/10`;
    document.getElementById('cert-post-score').textContent = `${postScore}/10`;
    document.getElementById('cert-words-learned').textContent = wordsLearned;
    
    const improvement = preScore > 0 
        ? Math.round(((postScore - preScore) / preScore) * 100)
        : (postScore * 10);
    document.getElementById('cert-improvement').textContent = 
        improvement >= 0 ? `+${improvement}%` : `${improvement}%`;
    
    const date = new Date().toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
    });
    document.getElementById('cert-date').textContent = date;
}

function downloadCertificate() {
    // Create a simple text-based certificate for download
    const name = GameState.student.name || 'Student';
    const preScore = GameState.pretest.score || 0;
    const postScore = GameState.posttest.score || 0;
    const wordsLearned = GameState.stats.wordsLearned || 0;
    const date = new Date().toLocaleDateString();
    
    const certText = `
═══════════════════════════════════════════════════════════════
                    CERTIFICATE OF ACHIEVEMENT
                    Sanskrit Etymology Explorer
═══════════════════════════════════════════════════════════════

                    This is to certify that

                         ${name}

           has successfully completed the program

                  SANSKIT: WORD ROOTS JOURNEY

    demonstrating knowledge of Sanskrit etymology and its
         influence on English and Chinese languages.

═══════════════════════════════════════════════════════════════
                         RESULTS
═══════════════════════════════════════════════════════════════

    Pre-Test Score:    ${preScore}/10
    Post-Test Score:   ${postScore}/10
    Words Learned:     ${wordsLearned}
    Improvement:       +${Math.max(0, Math.round(((postScore - preScore) / Math.max(1, preScore)) * 100))}%

═══════════════════════════════════════════════════════════════
                    Date: ${date}
═══════════════════════════════════════════════════════════════
`;
    
    const blob = new Blob([certText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Sanskit_Certificate_${name.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showAchievement('Certificate Downloaded!', 'Share your achievement!');
}

// ==========================================
// WORD JOURNEY MODE
// ==========================================
function startJourney() {
    // Mix English and Chinese words, shuffle them
    const allWords = getAllWords();
    GameState.journey.words = shuffle(allWords).slice(0, 10);
    GameState.journey.currentIndex = 0;
    GameState.journey.score = 0;
    
    document.getElementById('journey-total').textContent = GameState.journey.words.length;
    showJourneyWord();
    
    // Track game session
    incrementGamesPlayed();
}

function showJourneyWord() {
    const word = GameState.journey.words[GameState.journey.currentIndex];
    if (!word) return;
    
    // Update progress
    document.getElementById('journey-current').textContent = GameState.journey.currentIndex + 1;
    
    // Display Sanskrit origin
    document.getElementById('journey-sanskrit').textContent = word.sanskrit;
    document.getElementById('journey-romanized').textContent = word.romanized;
    document.getElementById('journey-original-meaning').textContent = `"${word.originalMeaning}"`;
    
    // Create path visualization
    createJourneyPath(word);
    
    // Create question and options
    createJourneyQuestion(word);
    
    // Hide result area
    document.getElementById('journey-result').classList.add('hidden');
    document.querySelector('.journey-destination').classList.remove('hidden');
}

function createJourneyPath(word) {
    const pathNodes = document.getElementById('journey-path-nodes');
    pathNodes.innerHTML = '';
    
    word.journey.forEach((stop, index) => {
        const node = document.createElement('div');
        node.className = 'path-node' + (index === 0 ? ' active' : '');
        node.innerHTML = `
            <div class="path-node-dot"></div>
            <div class="path-node-label">${stop}</div>
        `;
        pathNodes.appendChild(node);
    });
}

function createJourneyQuestion(word) {
    const questionEl = document.getElementById('journey-question');
    const optionsEl = document.getElementById('journey-options');
    
    // Generate question
    if (word.language === 'Chinese') {
        questionEl.textContent = `Which modern Chinese word comes from this Sanskrit root?`;
    } else {
        questionEl.textContent = `Which modern English word comes from this Sanskrit root?`;
    }
    
    // Get wrong answers from same language
    const sameLanguageWords = word.language === 'Chinese' 
        ? WORD_DATA.chinese 
        : WORD_DATA.english;
    
    const wrongAnswers = shuffle(
        sameLanguageWords.filter(w => w.id !== word.id)
    ).slice(0, 3).map(w => ({
        word: w.modern,
        language: w.language,
        correct: false
    }));
    
    const options = shuffle([
        { word: word.modern, language: word.language, correct: true },
        ...wrongAnswers
    ]);
    
    optionsEl.innerHTML = '';
    options.forEach(option => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `
            <div class="option-word">${option.word}</div>
            <div class="option-language">${option.language}</div>
        `;
        btn.addEventListener('click', () => handleJourneyAnswer(btn, option.correct, word));
        optionsEl.appendChild(btn);
    });
}

function handleJourneyAnswer(btn, isCorrect, word) {
    // Disable all buttons
    document.querySelectorAll('.option-btn').forEach(b => {
        b.style.pointerEvents = 'none';
    });
    
    // Show correct/incorrect
    btn.classList.add(isCorrect ? 'correct' : 'incorrect');
    
    // Find and highlight correct answer if wrong
    if (!isCorrect) {
        document.querySelectorAll('.option-btn').forEach(b => {
            if (b.querySelector('.option-word').textContent === word.modern) {
                b.classList.add('correct');
            }
        });
    }
    
    // Animate path nodes
    const pathNodes = document.querySelectorAll('.path-node');
    pathNodes.forEach((node, index) => {
        setTimeout(() => {
            node.classList.add('active');
        }, index * 300);
    });
    
    // Show result after path animation
    setTimeout(() => {
        showJourneyResult(isCorrect, word);
    }, pathNodes.length * 300 + 500);
}

function showJourneyResult(isCorrect, word) {
    const resultEl = document.getElementById('journey-result');
    const iconEl = resultEl.querySelector('.result-icon');
    const textEl = resultEl.querySelector('.result-text');
    const explanationEl = resultEl.querySelector('.result-explanation');
    
    if (isCorrect) {
        iconEl.textContent = '✨';
        textEl.textContent = 'Correct!';
        GameState.journey.score += 100;
        addScore(100);
        markWordLearned(word.id);
    } else {
        iconEl.textContent = '📚';
        textEl.textContent = 'Not quite!';
    }
    
    explanationEl.innerHTML = `
        <strong>${word.sanskrit}</strong> (${word.romanized}) → <strong>${word.modern}</strong><br><br>
        ${word.culturalNote}
    `;
    
    // Hide destination, show result
    document.querySelector('.journey-destination').classList.add('hidden');
    resultEl.classList.remove('hidden');
    
    // Update button text if last word
    const nextBtn = document.getElementById('journey-next');
    if (GameState.journey.currentIndex >= GameState.journey.words.length - 1) {
        nextBtn.textContent = 'Complete Journey →';
    } else {
        nextBtn.textContent = 'Continue Journey →';
    }
}

function nextJourneyWord() {
    GameState.journey.currentIndex++;
    
    if (GameState.journey.currentIndex >= GameState.journey.words.length) {
        // Journey complete - show summary or go to menu
        showAchievement('Journey Complete!', `You earned ${GameState.journey.score} points`);
        navigateTo('menu');
    } else {
        showJourneyWord();
    }
}

// ==========================================
// ETYMOLOGY DETECTIVE MODE
// ==========================================
function startDetective() {
    GameState.detective.currentCase = 0;
    GameState.detective.score = 0;
    document.getElementById('detective-score').textContent = '0';
    showDetectiveCase();
    
    // Track game session
    incrementGamesPlayed();
}

function showDetectiveCase() {
    const caseData = DETECTIVE_CASES[GameState.detective.currentCase];
    if (!caseData) {
        showAchievement('Detective Master!', `You solved all cases! Score: ${GameState.detective.score}`);
        navigateTo('menu');
        return;
    }
    
    GameState.detective.cluesRevealed = 0;
    
    // Update case info
    document.getElementById('case-num').textContent = caseData.id;
    document.getElementById('case-title').textContent = caseData.title;
    
    // Clear and setup clues area
    const cluesEl = document.getElementById('detective-clues');
    cluesEl.innerHTML = '';
    
    // Reveal first clue immediately, then progressively
    revealNextClue();
    
    // Setup suspect words
    const suspectsEl = document.getElementById('suspect-words');
    suspectsEl.innerHTML = '';
    shuffle(caseData.suspects).forEach(word => {
        const btn = document.createElement('button');
        btn.className = 'suspect-word';
        btn.textContent = word;
        btn.addEventListener('click', () => selectSuspect(btn, word));
        suspectsEl.appendChild(btn);
    });
    
    // Clear input and hide reveal
    document.getElementById('detective-answer').value = '';
    document.getElementById('detective-reveal').classList.add('hidden');
    document.querySelector('.detective-input-area').classList.remove('hidden');
    
    // Setup clue reveal timer
    clearInterval(GameState.detective.clueTimer);
    GameState.detective.clueTimer = setInterval(() => {
        revealNextClue();
    }, 5000); // Reveal a new clue every 5 seconds
}

function revealNextClue() {
    const caseData = DETECTIVE_CASES[GameState.detective.currentCase];
    if (!caseData) return;
    
    if (GameState.detective.cluesRevealed >= caseData.clues.length) {
        clearInterval(GameState.detective.clueTimer);
        return;
    }
    
    const cluesEl = document.getElementById('detective-clues');
    const clueIndex = GameState.detective.cluesRevealed;
    
    const clueCard = document.createElement('div');
    clueCard.className = 'clue-card';
    clueCard.innerHTML = `
        <div class="clue-number">${clueIndex + 1}</div>
        <div class="clue-text">${caseData.clues[clueIndex]}</div>
    `;
    cluesEl.appendChild(clueCard);
    
    GameState.detective.cluesRevealed++;
}

function selectSuspect(btn, word) {
    // Deselect all
    document.querySelectorAll('.suspect-word').forEach(b => b.classList.remove('selected'));
    // Select this one
    btn.classList.add('selected');
    document.getElementById('detective-answer').value = word;
}

function submitDetectiveGuess() {
    const caseData = DETECTIVE_CASES[GameState.detective.currentCase];
    if (!caseData) return;
    
    clearInterval(GameState.detective.clueTimer);
    
    const answer = document.getElementById('detective-answer').value.toLowerCase().trim();
    const correctAnswer = caseData.answer.toLowerCase();
    
    // Check if answer matches (allow for Chinese characters too)
    const isCorrect = answer === correctAnswer || 
                      answer.includes(correctAnswer) ||
                      caseData.suspects.some(s => 
                          s.toLowerCase().includes(correctAnswer) && 
                          answer.includes(s.toLowerCase().split(' ')[0])
                      );
    
    const revealEl = document.getElementById('detective-reveal');
    const resultEl = revealEl.querySelector('.reveal-result');
    const storyEl = revealEl.querySelector('.reveal-story');
    
    // Calculate points based on clues revealed
    let points = 0;
    if (isCorrect) {
        points = Math.max(50, 200 - (GameState.detective.cluesRevealed - 1) * 50);
        GameState.detective.score += points;
        document.getElementById('detective-score').textContent = GameState.detective.score;
        addScore(points);
        
        // Mark the word as learned
        const wordData = getAllWords().find(w => w.id === caseData.answer);
        if (wordData) markWordLearned(wordData.id);
        
        resultEl.innerHTML = `🎉 Case Solved! +${points} points`;
        resultEl.style.color = 'var(--success)';
    } else {
        resultEl.innerHTML = `❌ Not quite! The answer was: <strong>${caseData.suspects.find(s => s.toLowerCase().includes(correctAnswer)) || correctAnswer}</strong>`;
        resultEl.style.color = 'var(--error)';
    }
    
    storyEl.innerHTML = `<strong>The Etymology Story:</strong><br><br>${caseData.story}`;
    
    // Hide input, show reveal
    document.querySelector('.detective-input-area').classList.add('hidden');
    revealEl.classList.remove('hidden');
    
    // Update button text
    const nextBtn = document.getElementById('detective-next');
    if (GameState.detective.currentCase >= DETECTIVE_CASES.length - 1) {
        nextBtn.textContent = 'Complete Investigation →';
    } else {
        nextBtn.textContent = 'Next Case →';
    }
}

function nextDetectiveCase() {
    GameState.detective.currentCase++;
    
    if (GameState.detective.currentCase >= DETECTIVE_CASES.length) {
        showAchievement('Master Detective!', `All cases solved! Total: ${GameState.detective.score} pts`);
        navigateTo('menu');
    } else {
        showDetectiveCase();
    }
}

// ==========================================
// QUICK MATCH MODE
// ==========================================
function startMatch() {
    // Reset state
    GameState.match.score = 0;
    GameState.match.timeLeft = 60;
    GameState.match.selectedModern = null;
    GameState.match.selectedSanskrit = null;
    GameState.match.matchedPairs = [];
    
    // Hide gameover screen
    document.getElementById('match-gameover').classList.add('hidden');
    
    // Update displays
    document.getElementById('match-score').textContent = '0';
    document.getElementById('match-timer').textContent = '60';
    document.getElementById('match-timer').classList.remove('low');
    document.getElementById('match-feedback').textContent = '';
    
    // Generate pairs
    generateMatchPairs();
    
    // Track game session
    incrementGamesPlayed();
    
    // Start timer
    if (GameState.match.timer) clearInterval(GameState.match.timer);
    GameState.match.timer = setInterval(updateMatchTimer, 1000);
}

function generateMatchPairs() {
    const allWords = shuffle(getAllWords()).slice(0, 6);
    GameState.match.currentPairs = allWords;
    
    // Create modern word cards
    const modernCardsEl = document.getElementById('modern-cards');
    modernCardsEl.innerHTML = '';
    
    shuffle(allWords).forEach(word => {
        const card = document.createElement('div');
        card.className = 'match-card';
        card.dataset.id = word.id;
        card.dataset.type = 'modern';
        card.innerHTML = `
            <div class="match-card-word">${word.modern}</div>
            <div class="match-card-sub">${word.language}</div>
        `;
        card.addEventListener('click', () => selectMatchCard(card, 'modern', word.id));
        modernCardsEl.appendChild(card);
    });
    
    // Create Sanskrit cards
    const sanskritCardsEl = document.getElementById('sanskrit-cards');
    sanskritCardsEl.innerHTML = '';
    
    shuffle(allWords).forEach(word => {
        const card = document.createElement('div');
        card.className = 'match-card';
        card.dataset.id = word.id;
        card.dataset.type = 'sanskrit';
        card.innerHTML = `
            <div class="match-card-word sanskrit">${word.sanskrit}</div>
            <div class="match-card-sub">${word.romanized}</div>
        `;
        card.addEventListener('click', () => selectMatchCard(card, 'sanskrit', word.id));
        sanskritCardsEl.appendChild(card);
    });
}

function selectMatchCard(card, type, wordId) {
    if (card.classList.contains('matched')) return;
    
    // Deselect previous selection of same type
    const container = type === 'modern' ? 'modern-cards' : 'sanskrit-cards';
    document.querySelectorAll(`#${container} .match-card`).forEach(c => {
        if (!c.classList.contains('matched')) {
            c.classList.remove('selected');
        }
    });
    
    // Select this card
    card.classList.add('selected');
    
    if (type === 'modern') {
        GameState.match.selectedModern = wordId;
    } else {
        GameState.match.selectedSanskrit = wordId;
    }
    
    // Check for match if both selected
    if (GameState.match.selectedModern && GameState.match.selectedSanskrit) {
        checkMatch();
    }
}

function checkMatch() {
    const modernId = GameState.match.selectedModern;
    const sanskritId = GameState.match.selectedSanskrit;
    
    const modernCard = document.querySelector(`#modern-cards .match-card[data-id="${modernId}"]`);
    const sanskritCard = document.querySelector(`#sanskrit-cards .match-card[data-id="${sanskritId}"]`);
    
    if (modernId === sanskritId) {
        // Correct match!
        modernCard.classList.remove('selected');
        sanskritCard.classList.remove('selected');
        modernCard.classList.add('matched');
        sanskritCard.classList.add('matched');
        
        GameState.match.matchedPairs.push(modernId);
        GameState.match.score += 100;
        document.getElementById('match-score').textContent = GameState.match.score;
        
        const feedback = document.getElementById('match-feedback');
        feedback.textContent = '✓ Correct! +100 points';
        feedback.className = 'match-feedback success';
        
        // Mark word as learned
        markWordLearned(modernId);
        addScore(100);
        
        // Check if all matched
        if (GameState.match.matchedPairs.length >= GameState.match.currentPairs.length) {
            // Generate new pairs
            setTimeout(() => {
                generateMatchPairs();
                feedback.textContent = 'New set! Keep going!';
            }, 1000);
        }
    } else {
        // Wrong match
        modernCard.classList.add('wrong');
        sanskritCard.classList.add('wrong');
        
        const feedback = document.getElementById('match-feedback');
        feedback.textContent = '✗ Try again!';
        feedback.className = 'match-feedback error';
        
        setTimeout(() => {
            modernCard.classList.remove('selected', 'wrong');
            sanskritCard.classList.remove('selected', 'wrong');
        }, 500);
    }
    
    // Reset selections
    GameState.match.selectedModern = null;
    GameState.match.selectedSanskrit = null;
}

function updateMatchTimer() {
    GameState.match.timeLeft--;
    const timerEl = document.getElementById('match-timer');
    timerEl.textContent = GameState.match.timeLeft;
    
    if (GameState.match.timeLeft <= 10) {
        timerEl.classList.add('low');
    }
    
    if (GameState.match.timeLeft <= 0) {
        endMatch();
    }
}

function endMatch() {
    clearInterval(GameState.match.timer);
    GameState.match.timer = null;
    
    // Show gameover
    document.getElementById('final-match-score').textContent = GameState.match.score;
    document.getElementById('matches-correct').textContent = GameState.match.matchedPairs.length;
    document.getElementById('match-gameover').classList.remove('hidden');
    
    if (GameState.match.score >= 500) {
        showAchievement('Speed Matcher!', 'You scored over 500 points!');
    }
}

// ==========================================
// QUIZ MASTER MODE
// ==========================================
function startQuiz() {
    // Reset state
    GameState.quiz.currentQuestion = 0;
    GameState.quiz.score = 0;
    GameState.quiz.streak = 0;
    GameState.quiz.bestStreak = 0;
    GameState.quiz.correctCount = 0;
    
    // Shuffle and select questions
    GameState.quiz.questions = shuffle(QUIZ_QUESTIONS).slice(0, 10);
    
    // Hide complete screen
    document.getElementById('quiz-complete').classList.add('hidden');
    
    // Show first question
    showQuizQuestion();
    
    // Track game session
    incrementGamesPlayed();
}

function showQuizQuestion() {
    const question = GameState.quiz.questions[GameState.quiz.currentQuestion];
    if (!question) return;
    
    // Update progress
    const progress = ((GameState.quiz.currentQuestion) / GameState.quiz.questions.length) * 100;
    document.getElementById('quiz-progress-fill').style.width = `${progress}%`;
    
    // Update level badge
    const levelBadge = document.getElementById('quiz-level');
    if (question.level === 1) {
        levelBadge.textContent = 'Level 1: Beginner';
        levelBadge.style.borderColor = 'var(--jade)';
        levelBadge.style.color = 'var(--jade-light)';
    } else if (question.level === 2) {
        levelBadge.textContent = 'Level 2: Intermediate';
        levelBadge.style.borderColor = 'var(--gold)';
        levelBadge.style.color = 'var(--gold-light)';
    } else {
        levelBadge.textContent = 'Level 3: Advanced';
        levelBadge.style.borderColor = 'var(--saffron)';
        levelBadge.style.color = 'var(--saffron)';
    }
    
    // Update question number
    document.getElementById('quiz-q-num').textContent = GameState.quiz.currentQuestion + 1;
    
    // Update question text
    document.getElementById('quiz-question').textContent = question.question;
    
    // Update word display
    const wordDisplay = document.getElementById('quiz-word-display');
    wordDisplay.textContent = question.word;
    wordDisplay.className = 'quiz-word-display ' + (question.wordClass || '');
    
    // Update streak
    document.getElementById('quiz-streak').textContent = GameState.quiz.streak;
    
    // Create options
    const optionsEl = document.getElementById('quiz-options');
    optionsEl.innerHTML = '';
    
    const letters = ['A', 'B', 'C', 'D'];
    const shuffledOptions = shuffle(question.options);
    
    shuffledOptions.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option';
        btn.innerHTML = `
            <div class="option-letter">${letters[index]}</div>
            <div class="option-content">
                <div class="option-main">${option.text}</div>
            </div>
        `;
        btn.addEventListener('click', () => handleQuizAnswer(btn, option.correct, question));
        optionsEl.appendChild(btn);
    });
    
    // Hide result
    document.getElementById('quiz-result').classList.add('hidden');
}

function handleQuizAnswer(btn, isCorrect, question) {
    // Disable all options
    document.querySelectorAll('.quiz-option').forEach(opt => {
        opt.style.pointerEvents = 'none';
    });
    
    // Show correct/incorrect
    btn.classList.add(isCorrect ? 'correct' : 'incorrect');
    
    // Find and highlight correct answer if wrong
    if (!isCorrect) {
        document.querySelectorAll('.quiz-option').forEach(opt => {
            const optText = opt.querySelector('.option-main').textContent;
            const correctOpt = question.options.find(o => o.correct);
            if (optText === correctOpt.text) {
                opt.classList.add('correct');
            }
        });
    }
    
    // Update streak and score
    if (isCorrect) {
        GameState.quiz.streak++;
        GameState.quiz.correctCount++;
        const points = 100 + (GameState.quiz.streak - 1) * 25; // Bonus for streaks
        GameState.quiz.score += points;
        addScore(points);
        
        if (GameState.quiz.streak > GameState.quiz.bestStreak) {
            GameState.quiz.bestStreak = GameState.quiz.streak;
        }
    } else {
        GameState.quiz.streak = 0;
    }
    
    document.getElementById('quiz-streak').textContent = GameState.quiz.streak;
    
    // Show result
    setTimeout(() => {
        showQuizResult(isCorrect, question);
    }, 500);
}

function showQuizResult(isCorrect, question) {
    const resultEl = document.getElementById('quiz-result');
    const badgeEl = resultEl.querySelector('.result-badge');
    const answerEl = document.getElementById('quiz-correct-answer');
    const etymologyEl = document.getElementById('quiz-etymology');
    
    if (isCorrect) {
        badgeEl.textContent = '🎉';
        const correctOpt = question.options.find(o => o.correct);
        answerEl.innerHTML = `<span style="color: var(--success)">Correct!</span> ${correctOpt.text}`;
    } else {
        badgeEl.textContent = '📖';
        const correctOpt = question.options.find(o => o.correct);
        answerEl.innerHTML = `The answer is: <strong>${correctOpt.text}</strong>`;
    }
    
    etymologyEl.textContent = question.etymology;
    
    resultEl.classList.remove('hidden');
    
    // Update button text
    const nextBtn = document.getElementById('quiz-next');
    if (GameState.quiz.currentQuestion >= GameState.quiz.questions.length - 1) {
        nextBtn.textContent = 'See Results →';
    } else {
        nextBtn.textContent = 'Next Question →';
    }
}

function nextQuizQuestion() {
    GameState.quiz.currentQuestion++;
    
    if (GameState.quiz.currentQuestion >= GameState.quiz.questions.length) {
        showQuizComplete();
    } else {
        showQuizQuestion();
    }
}

function showQuizComplete() {
    // Update final stats
    document.getElementById('quiz-correct-count').textContent = 
        `${GameState.quiz.correctCount} / ${GameState.quiz.questions.length}`;
    document.getElementById('quiz-best-streak').textContent = GameState.quiz.bestStreak;
    document.getElementById('quiz-score-earned').textContent = GameState.quiz.score;
    
    // Update progress bar to 100%
    document.getElementById('quiz-progress-fill').style.width = '100%';
    
    // Show complete screen
    document.getElementById('quiz-complete').classList.remove('hidden');
    
    // Achievement checks
    if (GameState.quiz.correctCount === GameState.quiz.questions.length) {
        showAchievement('Perfect Score!', 'You answered all questions correctly!');
    } else if (GameState.quiz.bestStreak >= 5) {
        showAchievement('On Fire!', `Amazing ${GameState.quiz.bestStreak} answer streak!`);
    }
}

// ==========================================
// MODAL FUNCTIONS
// ==========================================
function openWordModal(wordId) {
    const word = getAllWords().find(w => w.id === wordId);
    if (!word) return;
    
    document.getElementById('modal-sanskrit').textContent = word.sanskrit;
    document.getElementById('modal-romanized').textContent = word.romanized;
    document.getElementById('modal-meaning').textContent = word.originalMeaning;
    
    // Journey visualization
    const journeyEl = document.getElementById('modal-journey');
    journeyEl.innerHTML = word.journey.map((stop, i) => 
        `<span style="color: var(--gold)">${stop}</span>${i < word.journey.length - 1 ? ' → ' : ''}`
    ).join('');
    
    document.getElementById('modal-context').textContent = word.culturalNote;
    
    // Related words (same category)
    const related = getAllWords()
        .filter(w => w.category === word.category && w.id !== word.id)
        .slice(0, 3);
    
    const relatedEl = document.getElementById('modal-related');
    relatedEl.innerHTML = related.map(w => 
        `<span class="suspect-word" onclick="openWordModal('${w.id}')">${w.modern}</span>`
    ).join(' ');
    
    document.getElementById('word-modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('word-modal').classList.add('hidden');
}

// ==========================================
// KEYBOARD SHORTCUTS
// ==========================================
document.addEventListener('keydown', (e) => {
    // ESC to close modal or go back
    if (e.key === 'Escape') {
        if (!document.getElementById('word-modal').classList.contains('hidden')) {
            closeModal();
        } else if (GameState.currentScreen !== 'menu') {
            navigateTo('menu');
        }
    }
});

// Update day streak on first interaction
document.addEventListener('click', () => {
    const today = new Date().toDateString();
    const lastPlayed = GameState.stats.lastPlayed 
        ? new Date(GameState.stats.lastPlayed).toDateString() 
        : null;
    
    if (lastPlayed !== today) {
        if (lastPlayed === new Date(Date.now() - 86400000).toDateString()) {
            GameState.stats.dayStreak++;
        } else if (lastPlayed !== today) {
            GameState.stats.dayStreak = 1;
        }
        saveStats();
        updateStatsDisplay();
    }
}, { once: true });
