
document.addEventListener('DOMContentLoaded', () => {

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

    // SCREEN NAVIGATION

    function showScreen(screen) {
        [welcomeView, introView, quizView, resultsView].forEach(view => {
            view.hidden = true;
        });

        screen.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    startButton.addEventListener('click', () => {
        showScreen(introView);
    });

    beginButton.addEventListener('click', () => {
        startGame();
    });

    restartButton.addEventListener('click', () => {
        startGame();
    });

    // GAME START

    function startGame() {
        score = 0;
        currentQuestion = 0;
        correctAnswers = 0;
        usedPokemon = [];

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

        if (currentQuestion >= TOTAL_QUESTIONS) {
            showResults();
            return;
        }

        currentQuestion++;

        feedback.textContent = '';
        nextButton.hidden = true;
        optionsContainer.innerHTML = '<p class="loading">SEARCHING THE POKÉDEX...</p>';

        pokemonName.textContent = 'LOADING...';
        pokemonImg.style.opacity = '0';

        updateProgress();

        const randomId = getRandomPokemonId();

        try {

            const response = await fetch(
                `https://pokeapi.co/api/v2/pokemon/${randomId}`
            );

            if (!response.ok) {
                throw new Error('Pokémon could not be found.');
            }

            const data = await response.json();

            const artwork =
                data.sprites.other['official-artwork'].front_default ||
                data.sprites.front_default;

            correctType = data.types[0].type.name;

            pokemonImg.src = artwork || '';
            pokemonImg.alt = data.name;

            pokemonImg.onload = () => {
                pokemonImg.style.opacity = '1';
            };

            pokemonImg.onerror = () => {
                pokemonImg.style.opacity = '1';
            };

            pokemonName.textContent = data.name.toUpperCase();

            pokemonId.textContent =
                '#' + String(data.id).padStart(3, '0');

            setupOptions(correctType);

        } catch (error) {

            console.error(error);

            optionsContainer.innerHTML = `
                <p class="loading">
                    COULDN'T LOAD POKÉMON.
                    <button id="retry-btn">TRY AGAIN ↗</button>
                </p>
            `;

            const retryButton = document.getElementById('retry-btn');

            retryButton.addEventListener('click', () => {
                currentQuestion--;
                fetchPokemon();
            });
        }
    }

    // UPDATE PROGRESS

    function updateProgress() {
        questionNumber.textContent =
            String(currentQuestion).padStart(2, '0');

        const percentage = (currentQuestion / TOTAL_QUESTIONS) * 100;

        progressBar.style.width = percentage + '%';
        progressLabel.textContent = Math.round(percentage) + '% COMPLETE';
    }

    // SHUFFLE ARRAY

    function shuffle(array) {
        const shuffled = [...array];

        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            [shuffled[i], shuffled[j]] =
                [shuffled[j], shuffled[i]];
        }

        return shuffled;
    }

    // SETUP ANSWER OPTIONS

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

        const buttons = optionsContainer.querySelectorAll('button');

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

            feedback.textContent = '✳ CORRECT! GREAT JOB, TRAINER.';
            feedback.style.color = '#85896b';

        } else {

            feedback.textContent =
                `NOT QUITE! THE ANSWER WAS ${correct.toUpperCase()}.`;

            feedback.style.color = '#c83d32';
        }

        nextButton.hidden = false;

        if (currentQuestion === TOTAL_QUESTIONS) {
            nextButton.querySelector('span').textContent =
                'VIEW YOUR RESULTS';
        } else {
            nextButton.querySelector('span').textContent =
                'NEXT POKÉMON';
        }
    }

    // NEXT POKEMON

    nextButton.addEventListener('click', () => {
        nextButton.querySelector('span').textContent = 'NEXT POKÉMON';
        fetchPokemon();
    });

    // FINAL RESULTS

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
