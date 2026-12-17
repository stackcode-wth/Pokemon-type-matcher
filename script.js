
document.addEventListener('DOMContentLoaded', () => {

    // ELEMENTS
    const welcomeView = document.getElementById('welcome-view');
    const introView = document.getElementById('intro-view');
    const quizView = document.getElementById('quiz-view');
    const resultsView = document.getElementById('results-view');

    const startButton = document.getElementById('start-game-btn');
    const beginButton = document.getElementById('begin-quiz-btn');
    const nextButton = document.getElementById('next-btn');
    const restartButton = document.getElementById('restart-btn');

    const pokemonImg = document.getElementById('pokemon-img');
    const pokemonName = document.getElementById('pokemon-name');
    const pokemonId = document.getElementById('pokemon-id');
    const optionsContainer = document.getElementById('options-container');
    const scoreDisplay = document.getElementById('score');
    const feedback = document.getElementById('feedback');

    const questionNumber = document.getElementById('question-number');
    const progressBar = document.getElementById('progress-bar');
    const progressLabel = document.getElementById('progress-label');

    const finalScore = document.getElementById('final-score');
    const correctCount = document.getElementById('correct-count');
    const accuracy = document.getElementById('accuracy');
    const resultMessage = document.getElementById('result-message');

    // CHECK HTML ELEMENTS
    const requiredElements = {
        welcomeView,
        introView,
        quizView,
        resultsView,
        startButton,
        beginButton,
        nextButton,
        restartButton,
        pokemonImg,
        pokemonName,
        optionsContainer,
        scoreDisplay
    };

    const missingElements = Object.entries(requiredElements)
        .filter(([name, element]) => !element)
        .map(([name]) => name);

    if (missingElements.length > 0) {
        console.error('Missing HTML elements:', missingElements);
        alert('Some HTML elements are missing. Please check your index.html.');
        return;
    }

    // GAME SETTINGS
    const TOTAL_QUESTIONS = 10;

    const allTypes = [
        'normal', 'fire', 'water', 'electric',
        'grass', 'ice', 'fighting', 'poison',
        'ground', 'flying', 'psychic', 'bug',
        'rock', 'ghost', 'dragon', 'dark',
        'steel', 'fairy'
    ];

    let score = 0;
    let currentQuestion = 0;
    let correctAnswers = 0;
    let correctType = '';
    let usedPokemon = [];
    let isAnswered = false;
    let loading = false;

    // SCREEN NAVIGATION
    function showScreen(screen) {
        [welcomeView, introView, quizView, resultsView].forEach(view => {
            view.hidden = true;
        });

        screen.hidden = false;
        window.scrollTo(0, 0);
    }

    // BUTTON NAVIGATION
    startButton.addEventListener('click', () => {
        showScreen(introView);
    });

    beginButton.addEventListener('click', () => {
        startGame();
    });

    restartButton.addEventListener('click', () => {
        startGame();
    });

    // START GAME
    function startGame() {
        score = 0;
        currentQuestion = 0;
        correctAnswers = 0;
        usedPokemon = [];
        isAnswered = false;

        scoreDisplay.textContent = '00';

        showScreen(quizView);
        fetchPokemon();
    }

    // RANDOM POKEMON
    function getRandomPokemonId() {
        let id;

        do {
            id = Math.floor(Math.random() * 150) + 1;
        } while (usedPokemon.includes(id));

        usedPokemon.push(id);
        return id;
    }

    // FETCH POKEMON
    async function fetchPokemon() {

        if (loading) return;

        if (currentQuestion >= TOTAL_QUESTIONS) {
            showResults();
            return;
        }

        loading = true;
        isAnswered = false;
        currentQuestion++;

        feedback.textContent = '';
        nextButton.hidden = true;

        optionsContainer.innerHTML =
            '<p class="loading">SEARCHING THE POKÉDEX...</p>';

        pokemonName.textContent = 'LOADING...';
        pokemonImg.style.opacity = '0';

        updateProgress();

        const randomId = getRandomPokemonId();

        try {
            const response = await fetch(
                `https://pokeapi.co/api/v2/pokemon/${randomId}`
            );

            if (!response.ok) {
                throw new Error('Could not load Pokémon.');
            }

            const data = await response.json();

            const artwork =
                data.sprites.other['official-artwork'].front_default ||
                data.sprites.front_default;

            correctType = data.types[0].type.name;

            pokemonImg.onload = () => {
                pokemonImg.style.opacity = '1';
            };

            pokemonImg.onerror = () => {
                pokemonImg.style.opacity = '1';
            };

            pokemonImg.src = artwork || '';
            pokemonImg.alt = data.name;

            if (pokemonId) {
                pokemonId.textContent =
                    '#' + String(data.id).padStart(3, '0');
            }

            pokemonName.textContent = data.name.toUpperCase();

            setupOptions(correctType);

        } catch (error) {
            console.error(error);

            currentQuestion--;

            optionsContainer.innerHTML = `
                <p class="loading">
                    COULDN'T LOAD POKÉMON.
                    <button id="retry-btn">TRY AGAIN ↗</button>
                </p>
            `;

            document.getElementById('retry-btn')
                .addEventListener('click', fetchPokemon);

        } finally {
            loading = false;
        }
    }

    // PROGRESS
    function updateProgress() {
        const percentage =
            (currentQuestion / TOTAL_QUESTIONS) * 100;

        questionNumber.textContent =
            String(currentQuestion).padStart(2, '0');

        progressBar.style.width = percentage + '%';
        progressLabel.textContent =
            Math.round(percentage) + '% COMPLETE';
    }

    // SHUFFLE
    function shuffle(array) {
        const result = [...array];

        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }

        return result;
    }

    // ANSWER OPTIONS
    function setupOptions(correct) {
        optionsContainer.innerHTML = '';

        let choices = [correct];

        const otherTypes = shuffle(
            allTypes.filter(type => type !== correct)
        );

        choices.push(...otherTypes.slice(0, 3));
        choices = shuffle(choices);

        choices.forEach(type => {
            const button = document.createElement('button');

            button.textContent = type.toUpperCase();
            button.dataset.type = type;

            button.addEventListener('click', () => {
                checkAnswer(type, correct);
            });

            optionsContainer.appendChild(button);
        });
    }

    // CHECK ANSWER
    function checkAnswer(selected, correct) {
        if (isAnswered) return;

        isAnswered = true;

        const buttons =
            optionsContainer.querySelectorAll('button');

        buttons.forEach(button => {
            button.disabled = true;

            if (button.dataset.type === correct) {
                button.classList.add('correct');
            }

            if (
                button.dataset.type === selected &&
                selected !== correct
            ) {
                button.classList.add('wrong');
            }
        });

        if (selected === correct) {
            score++;
            correctAnswers++;

            scoreDisplay.textContent =
                String(score).padStart(2, '0');

            feedback.textContent =
                '✳ CORRECT! GREAT JOB, TRAINER.';

            feedback.style.color = '#85896b';

        } else {
            feedback.textContent =
                `NOT QUITE! THE ANSWER WAS ${correct.toUpperCase()}.`;

            feedback.style.color = '#c83d32';
        }

        nextButton.hidden = false;

        const nextText = nextButton.querySelector('span');

        if (nextText) {
            nextText.textContent =
                currentQuestion === TOTAL_QUESTIONS
                    ? 'VIEW YOUR RESULTS'
                    : 'NEXT POKÉMON';
        }
    }

    // NEXT POKEMON
    nextButton.addEventListener('click', () => {
        if (!isAnswered) return;
        fetchPokemon();
    });

    // RESULTS
    function showResults() {
        showScreen(resultsView);

        const percentage = Math.round(
            (correctAnswers / TOTAL_QUESTIONS) * 100
        );

        finalScore.textContent =
            `${String(score).padStart(2, '0')} / ${TOTAL_QUESTIONS}`;

        correctCount.textContent =
            String(correctAnswers).padStart(2, '0');

        accuracy.textContent = percentage + '%';

        if (percentage === 100) {
            resultMessage.textContent =
                'A perfect run! You truly are a Pokémon master.';
        } else if (percentage >= 70) {
            resultMessage.textContent =
                'Impressive work! Your Pokémon knowledge is strong.';
        } else if (percentage >= 40) {
            resultMessage.textContent =
                'Not bad, trainer! A little more practice will help.';
        } else {
            resultMessage.textContent =
                'Every Pokémon master starts somewhere. Try again!';
        }
    }

});
