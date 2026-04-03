document.addEventListener('DOMContentLoaded', () => {
    // Check if quizData is loaded
    if (typeof quizData === 'undefined' || quizData.length === 0) {
        document.getElementById('question-text').innerText = "Failed to load quiz data. Please check your files.";
        return;
    }

    // Application State
    const state = {
        currentQuestionIndex: 0,
        score: 0,
        userAnswers: new Array(quizData.length).fill(null),
        totalQuestions: quizData.length
    };

    // DOM Elements
    const screens = {
        welcome: document.getElementById('welcome-screen'),
        quiz: document.getElementById('quiz-screen'),
        result: document.getElementById('result-screen')
    };

    // Welcome Screen Elements
    const totalQCountEl = document.getElementById('total-q-count');
    const startBtn = document.getElementById('start-btn');

    // Quiz Screen Elements
    const progressBar = document.getElementById('progress-bar');
    const questionCounter = document.getElementById('question-counter');
    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    // Result Screen Elements
    const resultPercentage = document.getElementById('result-percentage');
    const resultCircle = document.getElementById('result-circle');
    const correctCountEl = document.getElementById('correct-count');
    const wrongCountEl = document.getElementById('wrong-count');
    const finalMessage = document.getElementById('final-message');
    const restartBtn = document.getElementById('restart-btn');

    // Initialize Welcome Screen
    totalQCountEl.innerText = state.totalQuestions;

    // Functions
    function showScreen(screenName) {
        Object.values(screens).forEach(s => s.classList.remove('active'));
        screens[screenName].classList.add('active');
    }

    function renderQuestion() {
        const question = quizData[state.currentQuestionIndex];
        
        // Update Meta
        questionCounter.innerText = `Question ${state.currentQuestionIndex + 1} of ${state.totalQuestions}`;
        
        // Update Progress Bar
        const progress = ((state.currentQuestionIndex) / state.totalQuestions) * 100;
        progressBar.style.width = `${progress}%`;

        // Update Question Format (optional cleanup if question text hasn't been cleaned)
        questionText.innerText = question.question;

        // Render Options
        optionsContainer.innerHTML = '';
        question.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            
            btn.innerHTML = `
                <span class="option-letter">${opt.id}</span>
                <span class="option-text">${opt.text}</span>
            `;

            // Check if user already answered this question
            if (state.userAnswers[state.currentQuestionIndex]) {
                const selectedAnswer = state.userAnswers[state.currentQuestionIndex];
                const correctAnswer = question.answer;

                if (opt.id === correctAnswer) {
                    btn.classList.add('correct');
                } else if (opt.id === selectedAnswer) {
                    btn.classList.add('wrong');
                }
                
                btn.disabled = true;
                btn.style.cursor = 'default';
                nextBtn.disabled = false;
            } else {
                btn.onclick = () => selectOption(opt.id, btn);
            }

            optionsContainer.appendChild(btn);
        });

        // Update Buttons state
        prevBtn.disabled = state.currentQuestionIndex === 0;
        
        if (state.currentQuestionIndex === state.totalQuestions - 1) {
            nextBtn.innerText = "Finish Quiz";
        } else {
            nextBtn.innerText = "Next Question";
        }

        // If no answer selected yet, disable next button
        if (!state.userAnswers[state.currentQuestionIndex]) {
            nextBtn.disabled = true;
        }
    }

    function selectOption(optionId, btnElement) {
        const question = quizData[state.currentQuestionIndex];
        const correctAnswer = question.answer;

        // Save answer
        state.userAnswers[state.currentQuestionIndex] = optionId;

        // Highlight right/wrong and disable all options
        const allOptions = optionsContainer.querySelectorAll('.option-btn');
        allOptions.forEach(btn => {
            const letter = btn.querySelector('.option-letter').innerText;
            if (letter === correctAnswer) {
                btn.classList.add('correct');
            } else if (letter === optionId) {
                btn.classList.add('wrong');
            }
            btn.disabled = true;
            btn.style.cursor = 'default';
        });

        // Enable next button
        nextBtn.disabled = false;
    }

    function calculateResults() {
        let correct = 0;
        
        for (let i = 0; i < state.totalQuestions; i++) {
            if (state.userAnswers[i] === quizData[i].answer) {
                correct++;
            }
        }
        
        state.score = correct;
        const wrong = state.totalQuestions - correct;
        const percentage = Math.round((correct / state.totalQuestions) * 100);

        // Update UI
        correctCountEl.innerText = correct;
        wrongCountEl.innerText = wrong;
        resultPercentage.innerText = `${percentage}%`;

        // Circle animation and color
        const circleContainer = document.querySelector('.circular-chart');
        circleContainer.className = 'circular-chart'; // reset
        
        if (percentage >= 80) {
            circleContainer.classList.add('excellent');
            finalMessage.innerText = "Outstanding! You are a true entrepreneur.";
        } else if (percentage >= 60) {
            circleContainer.classList.add('good');
            finalMessage.innerText = "Great job! You have a solid grasp of the concepts.";
        } else if (percentage >= 40) {
            circleContainer.classList.add('average');
            finalMessage.innerText = "Good effort. Review the materials to improve further.";
        } else {
            circleContainer.classList.add('poor');
            finalMessage.innerText = "Keep studying! Entrepreneurship is a journey.";
        }

        // Delay the circle animation slightly for effect
        setTimeout(() => {
            resultCircle.style.strokeDasharray = `${percentage}, 100`;
        }, 100);
    }

    // Event Listeners
    startBtn.addEventListener('click', () => {
        showScreen('quiz');
        renderQuestion();
    });

    prevBtn.addEventListener('click', () => {
        if (state.currentQuestionIndex > 0) {
            state.currentQuestionIndex--;
            renderQuestion();
        }
    });

    nextBtn.addEventListener('click', () => {
        if (state.currentQuestionIndex < state.totalQuestions - 1) {
            state.currentQuestionIndex++;
            renderQuestion();
        } else {
            // Finish Quiz
            showScreen('result');
            calculateResults();
        }
    });

    restartBtn.addEventListener('click', () => {
        // Reset state
        state.currentQuestionIndex = 0;
        state.score = 0;
        state.userAnswers = new Array(quizData.length).fill(null);
        resultCircle.style.strokeDasharray = `0, 100`; // reset circle chart
        
        showScreen('welcome');
    });
});
