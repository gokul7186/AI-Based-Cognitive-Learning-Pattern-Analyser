// Quiz Application with Enhanced Questions
const API_BASE_URL = 'http://127.0.0.1:8000/api';

let currentStudent = '';
let currentQuestion = 0;
let questionStartTime = 0;
let quizData = [];
let timer = null;

// Distraction Detection Variables
let isPageVisible = true;
let lastActivityTime = Date.now();
let distractionStartTime = null;
let inactivityTimer = null;
let currentQuestionDistractions = [];
const INACTIVITY_THRESHOLD = 15000; // 15 seconds
const EXCESSIVE_TIME_THRESHOLD = 60000; // 60 seconds

// Enhanced Quiz Questions - Multiple topics and difficulty levels
const questions = [
    // Logic & Problem Solving
    {
        id: 1,
        question: "If all Bloops are Razzles and all Razzles are Lazzles, are all Bloops definitely Lazzles?",
        options: ["Yes", "No", "Sometimes", "Cannot be determined"],
        correct: 0,
        category: "Logic",
        difficulty: "Medium"
    },
    {
        id: 2,
        question: "A farmer has 17 sheep. All but 9 die. How many sheep are left?",
        options: ["8", "9", "17", "None"],
        correct: 1,
        category: "Logic",
        difficulty: "Medium"
    },
    
    // Mathematics & Reasoning
    {
        id: 3,
        question: "What is the next number in the sequence: 2, 6, 12, 20, 30, ?",
        options: ["38", "40", "42", "44"],
        correct: 2,
        category: "Mathematics",
        difficulty: "Hard"
    },
    {
        id: 4,
        question: "If you buy a shirt for $97 and sell it for $120, what is your profit percentage (approximately)?",
        options: ["20%", "23%", "24%", "25%"],
        correct: 2,
        category: "Mathematics",
        difficulty: "Medium"
    },
    
    // Pattern Recognition
    {
        id: 5,
        question: "Which word does NOT belong: Apple, Orange, Carrot, Banana, Grape?",
        options: ["Apple", "Orange", "Carrot", "Banana"],
        correct: 2,
        category: "Pattern Recognition",
        difficulty: "Easy"
    },
    {
        id: 6,
        question: "Complete the analogy: Book is to Reading as Fork is to ___?",
        options: ["Eating", "Cooking", "Kitchen", "Spoon"],
        correct: 0,
        category: "Verbal Reasoning",
        difficulty: "Easy"
    },
    
    // Critical Thinking
    {
        id: 7,
        question: "A clock shows 3:15. What is the angle between the hour and minute hands?",
        options: ["0°", "7.5°", "15°", "22.5°"],
        correct: 1,
        category: "Critical Thinking",
        difficulty: "Hard"
    },
    {
        id: 8,
        question: "Which number should replace the question mark: 5, 10, 20, 40, ?",
        options: ["60", "70", "80", "100"],
        correct: 2,
        category: "Pattern Recognition",
        difficulty: "Easy"
    },
    
    // Science & Technology
    {
        id: 9,
        question: "Which of these is NOT a programming paradigm?",
        options: ["Object-Oriented", "Functional", "Declarative", "Sequential"],
        correct: 3,
        category: "Technology",
        difficulty: "Medium"
    },
    {
        id: 10,
        question: "In binary code, what is 1010 in decimal?",
        options: ["8", "10", "12", "16"],
        correct: 1,
        category: "Technology",
        difficulty: "Medium"
    },
    
    // Memory & Processing
    {
        id: 11,
        question: "RACECAR spelled backwards is:",
        options: ["RACECAR", "RACECRA", "CARACER", "ECARCAR"],
        correct: 0,
        category: "Memory",
        difficulty: "Easy"
    },
    {
        id: 12,
        question: "Which number is both a perfect square and a perfect cube?",
        options: ["16", "36", "64", "100"],
        correct: 2,
        category: "Mathematics",
        difficulty: "Hard"
    },
    
    // Analytical Reasoning
    {
        id: 13,
        question: "If 5 machines can produce 5 widgets in 5 minutes, how long would it take 100 machines to produce 100 widgets?",
        options: ["5 minutes", "20 minutes", "100 minutes", "500 minutes"],
        correct: 0,
        category: "Analytical Reasoning",
        difficulty: "Hard"
    },
    {
        id: 14,
        question: "What comes next: J, F, M, A, M, ?",
        options: ["J", "A", "S", "N"],
        correct: 0,
        category: "Pattern Recognition",
        difficulty: "Medium"
    },
    
    // Visual-Spatial
    {
        id: 15,
        question: "If you fold a square paper twice and cut a corner, how many holes will there be when unfolded?",
        options: ["1", "2", "3", "4"],
        correct: 3,
        category: "Visual-Spatial",
        difficulty: "Hard"
    }
];

// Randomize and select questions for each quiz session
let selectedQuestions = [];

// ========== DISTRACTION DETECTION SYSTEM ==========

// Initialize distraction detection on page load
document.addEventListener('DOMContentLoaded', () => {
    initDistractionDetection();
});

function initDistractionDetection() {
    // Track page visibility (tab switches)
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Track window blur/focus
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    
    // Track user activity (mouse movement, clicks, keyboard)
    document.addEventListener('mousemove', updateActivity);
    document.addEventListener('click', updateActivity);
    document.addEventListener('keypress', updateActivity);
    
    // Start inactivity monitoring
    startInactivityMonitoring();
}

function handleVisibilityChange() {
    if (document.hidden) {
        // Student switched to another tab
        isPageVisible = false;
        distractionStartTime = Date.now();
        showDistractionAlert('🔔 Tab Switch Detected', 'Please stay focused on the quiz!');
    } else {
        // Student came back to the quiz
        isPageVisible = true;
        if (distractionStartTime) {
            const duration = (Date.now() - distractionStartTime) / 1000;
            logDistraction('TAB_SWITCH', duration);
            distractionStartTime = null;
        }
        hideDistractionAlert();
    }
}

function handleWindowBlur() {
    if (!document.hidden && currentQuestion < selectedQuestions.length) {
        // Window lost focus but tab is still visible (clicked outside browser)
        distractionStartTime = Date.now();
        showDistractionAlert('⚠️ Window Lost Focus', 'Please return to the quiz!');
    }
}

function handleWindowFocus() {
    if (distractionStartTime && !document.hidden) {
        const duration = (Date.now() - distractionStartTime) / 1000;
        logDistraction('WINDOW_BLUR', duration);
        distractionStartTime = null;
        hideDistractionAlert();
    }
}

function updateActivity() {
    lastActivityTime = Date.now();
}

function startInactivityMonitoring() {
    if (inactivityTimer) clearInterval(inactivityTimer);
    
    inactivityTimer = setInterval(() => {
        const timeSinceActivity = Date.now() - lastActivityTime;
        
        // Only check during active quiz
        if (currentQuestion < selectedQuestions.length && currentQuestion >= 0) {
            if (timeSinceActivity > INACTIVITY_THRESHOLD && isPageVisible) {
                showDistractionAlert('😴 Inactivity Detected', 'No movement detected. Are you still there?');
                logDistraction('INACTIVITY', INACTIVITY_THRESHOLD / 1000);
                lastActivityTime = Date.now(); // Reset to avoid spam
            }
            
            // Check for excessive time on one question
            const timeOnQuestion = Date.now() - questionStartTime;
            if (timeOnQuestion > EXCESSIVE_TIME_THRESHOLD && questionStartTime > 0) {
                const hasLoggedExcessiveTime = currentQuestionDistractions.includes('EXCESSIVE_TIME');
                if (!hasLoggedExcessiveTime) {
                    showDistractionAlert('⏰ Taking Too Long', 'Consider moving to the next question!');
                    logDistraction('EXCESSIVE_TIME', timeOnQuestion / 1000);
                    currentQuestionDistractions.push('EXCESSIVE_TIME');
                }
            }
        }
    }, 5000); // Check every 5 seconds
}

async function logDistraction(type, duration) {
    if (!currentStudent || currentQuestion >= selectedQuestions.length) return;
    
    const q = selectedQuestions[currentQuestion];
    
    try {
        await fetch(`${API_BASE_URL}/behavioral/distractions/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                student_name: currentStudent,
                question_id: q.id,
                distraction_type: type,
                duration: duration
            })
        });
        
        console.log(`Distraction logged: ${type} for ${duration.toFixed(1)}s`);
    } catch (error) {
        console.error('Error logging distraction:', error);
    }
}

function showDistractionAlert(title, message) {
    let alertBox = document.getElementById('distraction-alert');
    
    if (!alertBox) {
        alertBox = document.createElement('div');
        alertBox.id = 'distraction-alert';
        alertBox.className = 'distraction-alert';
        document.body.appendChild(alertBox);
    }
    
    alertBox.innerHTML = `
        <div class="distraction-alert-content">
            <div class="distraction-alert-title">${title}</div>
            <div class="distraction-alert-message">${message}</div>
        </div>
    `;
    alertBox.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        if (isPageVisible && document.hasFocus()) {
            hideDistractionAlert();
        }
    }, 5000);
}

function hideDistractionAlert() {
    const alertBox = document.getElementById('distraction-alert');
    if (alertBox) {
        alertBox.style.display = 'none';
    }
}

// ========== END DISTRACTION DETECTION ==========

function startQuiz() {
    const name = document.getElementById('studentName').value.trim();
    
    if (!name) {
        alert('Please enter your name!');
        return;
    }
    
    currentStudent = name;
    
    // Select 10 random questions from the pool
    selectedQuestions = [...questions].sort(() => Math.random() - 0.5).slice(0, 10);
    
    document.getElementById('student-input-section').style.display = 'none';
    document.getElementById('quiz-section').style.display = 'block';
    
    currentQuestion = 0;
    quizData = [];
    showQuestion();
}

function showQuestion() {
    if (currentQuestion >= selectedQuestions.length) {
        finishQuiz();
        return;
    }
    
    const q = selectedQuestions[currentQuestion];
    document.getElementById('question-number').textContent = `Question ${currentQuestion + 1} of ${selectedQuestions.length}`;
    document.getElementById('question-text').textContent = q.question;
    document.getElementById('progress').style.width = `${((currentQuestion + 1) / selectedQuestions.length) * 100}%`;
    
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';
    
    q.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = option;
        btn.onclick = () => selectAnswer(index);
        optionsContainer.appendChild(btn);
    });
    
    // Start timer
    questionStartTime = Date.now();
    let elapsed = 0;
    timer = setInterval(() => {
        elapsed = Math.floor((Date.now() - questionStartTime) / 1000);
        document.getElementById('timer').textContent = elapsed;
    }, 100);
    
    // Reset distraction tracking for new question
    currentQuestionDistractions = [];
    lastActivityTime = Date.now();
    hideDistractionAlert();
}

async function selectAnswer(selectedIndex) {
    clearInterval(timer);
    
    const q = selectedQuestions[currentQuestion];
    const responseTime = (Date.now() - questionStartTime) / 1000;
    const isCorrect = selectedIndex === q.correct;
    
    // Visual feedback
    const buttons = document.querySelectorAll('.option-btn');
    buttons[selectedIndex].classList.add(isCorrect ? 'correct' : 'incorrect');
    buttons[q.correct].classList.add('correct');
    
    // Disable all buttons
    buttons.forEach(btn => btn.disabled = true);
    
    // Record behavior
    const behaviorData = {
        student_name: currentStudent,
        question_id: q.id,
        response_time: responseTime,
        retry_count: 0,
        is_correct: isCorrect,
        mistake_type: isCorrect ? '' : `incorrect_answer_${q.category}`
    };
    
    quizData.push(behaviorData);
    
    // Save to backend
    try {
        await fetch(`${API_BASE_URL}/behavioral/behaviors/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(behaviorData)
        });
    } catch (error) {
        console.error('Error saving behavior:', error);
    }
    
    // Next question after delay
    setTimeout(() => {
        currentQuestion++;
        
        // Show brain break every 5 questions (but not at the end)
        if (currentQuestion % 5 === 0 && currentQuestion < selectedQuestions.length) {
            showBrainBreak();
        } else {
            showQuestion();
        }
    }, 1500);
}

async function finishQuiz() {
    // Stop distraction monitoring
    if (inactivityTimer) clearInterval(inactivityTimer);
    hideDistractionAlert();
    
    document.getElementById('quiz-section').style.display = 'none';
    document.getElementById('results-section').style.display = 'block';
    
    const correctCount = quizData.filter(d => d.is_correct).length;
    const accuracy = (correctCount / quizData.length) * 100;
    const avgTime = quizData.reduce((sum, d) => sum + d.response_time, 0) / quizData.length;
    
    document.getElementById('score').textContent = `${correctCount}/${quizData.length}`;
    document.getElementById('accuracy').textContent = `${accuracy.toFixed(1)}%`;
    document.getElementById('avgTime').textContent = `${avgTime.toFixed(1)}s`;
    
    // Fetch and display distraction analysis
    try {
        const distractionResponse = await fetch(`${API_BASE_URL}/behavioral/distractions/analyze_distractions/?student_name=${currentStudent}`);
        const distractionData = await distractionResponse.json();
        
        if (distractionData.total_distractions > 0) {
            document.getElementById('focusScore').textContent = `${distractionData.focus_score}/100`;
            document.getElementById('distractionCount').textContent = distractionData.total_distractions;
        } else {
            document.getElementById('focusScore').textContent = '100/100';
            document.getElementById('distractionCount').textContent = '0';
        }
    } catch (error) {
        console.error('Error fetching distraction data:', error);
        document.getElementById('focusScore').textContent = 'N/A';
        document.getElementById('distractionCount').textContent = '0';
    }
    
    // Analyze pattern
    try {
        const response = await fetch(`${API_BASE_URL}/behavioral/behaviors/analyze_student/?student_name=${currentStudent}`);
        const data = await response.json();
        
        if (data.pattern_type) {
            let patternName = {
                'QUICK': '⚡ Quick Learner',
                'METHODICAL': '🎯 Methodical Learner',
                'STRUGGLING': '📚 Needs Support',
                'VISUAL': '👁️ Visual Learner'
            }[data.pattern_type] || data.pattern_type;
            
            document.getElementById('pattern').textContent = patternName;
        }
    } catch (error) {
        console.error('Error analyzing pattern:', error);
        document.getElementById('pattern').textContent = 'Analysis pending...';
    }
}

function viewDashboard() {
    window.location.href = `/dashboard?student=${currentStudent}`;
}

async function getRecommendations() {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics/recommendations/generate_recommendations/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ student_name: currentStudent })
        });
        
        const data = await response.json();
        
        if (data.recommendations) {
            alert(`✅ Recommendations generated! View them in the dashboard.`);
            viewDashboard();
        }
    } catch (error) {
        console.error('Error generating recommendations:', error);
        alert('Please complete more activities to get personalized recommendations.');
    }
}

// ====================================
// BRAIN BREAK FUNCTIONS
// ====================================

function showBrainBreak() {
    document.getElementById('quiz-section').style.display = 'none';
    document.getElementById('brain-break-section').style.display = 'block';
    
    // Initialize memory game
    initMemoryGame();
    // Load a fun fact
    loadNewFact();
}

function continueLearning() {
    document.getElementById('brain-break-section').style.display = 'none';
    document.getElementById('quiz-section').style.display = 'block';
    showQuestion();
}

function switchBreakGame(game) {
    // Hide all games
    document.querySelectorAll('.break-game').forEach(g => g.classList.remove('active'));
    document.querySelectorAll('.break-tab').forEach(t => t.classList.remove('active'));
    
    // Show selected game
    document.getElementById(`${game}-game`).classList.add('active');
    event.target.classList.add('active');
}

// Memory Game
let memoryCards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;

const memorySymbols = ['🧠', '🎯', '🚀', '⭐', '💡', '🎨', '🔮', '🌈'];

function initMemoryGame() {
    // Reset game state
    matchedPairs = 0;
    moves = 0;
    flippedCards = [];
    
    // Create pairs
    const symbols = memorySymbols.slice(0, 4);
    memoryCards = [...symbols, ...symbols].sort(() => Math.random() - 0.5);
    
    const container = document.getElementById('memory-cards');
    container.innerHTML = '';
    
    memoryCards.forEach((symbol, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.index = index;
        card.dataset.symbol = symbol;
        card.innerHTML = '<div class="memory-card-inner"><div class="memory-card-front">?</div><div class="memory-card-back">' + symbol + '</div></div>';
        card.onclick = () => flipCard(index);
        container.appendChild(card);
    });
    
    updateMemoryStats();
}

function flipCard(index) {
    const card = document.querySelector(`[data-index="${index}"]`);
    
    if (flippedCards.length >= 2 || card.classList.contains('flipped') || card.classList.contains('matched')) {
        return;
    }
    
    card.classList.add('flipped');
    flippedCards.push({ index, symbol: card.dataset.symbol });
    
    if (flippedCards.length === 2) {
        moves++;
        updateMemoryStats();
        
        setTimeout(checkMatch, 800);
    }
}

function checkMatch() {
    const [card1, card2] = flippedCards;
    const elem1 = document.querySelector(`[data-index="${card1.index}"]`);
    const elem2 = document.querySelector(`[data-index="${card2.index}"]`);
    
    if (card1.symbol === card2.symbol) {
        elem1.classList.add('matched');
        elem2.classList.add('matched');
        matchedPairs++;
        updateMemoryStats();
        
        if (matchedPairs === 4) {
            setTimeout(() => {
                alert('🎉 Great job! You matched all pairs!');
            }, 500);
        }
    } else {
        elem1.classList.remove('flipped');
        elem2.classList.remove('flipped');
    }
    
    flippedCards = [];
}

function updateMemoryStats() {
    document.getElementById('memory-moves').textContent = `Moves: ${moves}`;
    document.getElementById('memory-matches').textContent = `Matches: ${matchedPairs}/4`;
}

// Breathing Exercise
let breathingInterval = null;

function startBreathing() {
    const circle = document.getElementById('breathe-circle');
    const text = document.getElementById('breathe-text');
    const btn = document.getElementById('breathe-btn');
    
    if (breathingInterval) {
        clearInterval(breathingInterval);
        breathingInterval = null;
        circle.classList.remove('breathe-in', 'breathe-out');
        btn.textContent = 'Start Exercise';
        return;
    }
    
    btn.textContent = 'Stop Exercise';
    let phase = 0;
    
    breathingInterval = setInterval(() => {
        if (phase === 0) {
            circle.classList.remove('breathe-out');
            circle.classList.add('breathe-in');
            text.textContent = 'Breathe In';
            phase = 1;
        } else {
            circle.classList.remove('breathe-in');
            circle.classList.add('breathe-out');
            text.textContent = 'Breathe Out';
            phase = 0;
        }
    }, 4000);
}

// Fun Facts
const funFacts = [
    "🧠 Your brain uses 20% of your body's energy, even though it's only 2% of your body weight!",
    "✨ Taking short breaks during study sessions improves memory retention by up to 30%!",
    "🎯 The 'Pomodoro Technique' of 25-minute focused sessions followed by 5-minute breaks can boost productivity!",
    "💡 Learning while teaching others (the Feynman Technique) helps you understand concepts 50% better!",
    "🌙 Getting 7-9 hours of sleep consolidates memories and makes learning more effective!",
    "🎨 Using colors and visual aids activates more brain regions, improving memory by 65%!",
    "🚀 Physical exercise before studying can boost cognitive performance for up to 2 hours!",
    "⭐ Spaced repetition (reviewing material over increasing intervals) is 3x more effective than cramming!",
    "🎵 Listening to music while studying can improve focus for some learners, but silence works better for complex tasks!",
    "🧩 Solving puzzles and brain teasers strengthens neural connections and improves problem-solving skills!"
];

let currentFactIndex = 0;

function loadNewFact() {
    const factText = document.getElementById('fun-fact-text');
    currentFactIndex = Math.floor(Math.random() * funFacts.length);
    factText.textContent = funFacts[currentFactIndex];
    factText.style.animation = 'none';
    setTimeout(() => {
        factText.style.animation = 'fadeIn 0.5s ease-in';
    }, 10);
}

