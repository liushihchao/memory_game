const cardsData = [
    '🍎', '🍎',
    '🍌', '🍌',
    '🍇', '🍇',
    '🍊', '🍊',
    '🍓', '🍓',
    '🍉', '🍉',
    '🐶', '🐶',
    '🐱', '🐱'
];

const gameBoard = document.getElementById('game-board');
const resetBtn = document.getElementById('reset-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const winModal = document.getElementById('win-modal');
const timerElement = document.getElementById('timer');
const finalTimeElement = document.getElementById('final-time');

let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;
let matchedPairs = 0;
const totalPairs = cardsData.length / 2;

let timer;
let seconds = 0;
let isTimerRunning = false;

// Audio Context
const AudioContext = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioContext();

function startTimer() {
    if (isTimerRunning) return;
    isTimerRunning = true;
    seconds = 0;
    timerElement.textContent = `時間: 0s`;

    timer = setInterval(() => {
        seconds++;
        timerElement.textContent = `時間: ${seconds}s`;
    }, 1000);
}

function stopTimer() {
    clearInterval(timer);
    isTimerRunning = false;
}

function playSound(type) {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    if (type === 'flip') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(300, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'match') {
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(400, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
    } else if (type === 'win') {
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(400, audioCtx.currentTime);
        oscillator.frequency.linearRampToValueAtTime(800, audioCtx.currentTime + 0.2);
        oscillator.frequency.linearRampToValueAtTime(400, audioCtx.currentTime + 0.4);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.6);
    }
}

function initGame() {
    matchedPairs = 0;
    gameBoard.innerHTML = '';
    winModal.classList.add('hidden');
    stopTimer();
    startTimer();
    resetBoard();

    // Shuffle cards
    const shuffledCards = cardsData.sort(() => 0.5 - Math.random());

    // Create card elements
    shuffledCards.forEach(emoji => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.emoji = emoji;

        const face = document.createElement('div');
        face.classList.add('card-face', 'card-front');
        face.textContent = emoji;

        const back = document.createElement('div');
        back.classList.add('card-face', 'card-back');

        card.appendChild(face);
        card.appendChild(back);

        card.addEventListener('click', flipCard);
        gameBoard.appendChild(card);
    });
}

function flipCard() {
    if (lockBoard) return;
    if (this === firstCard) return;

    this.classList.add('flip');
    playSound('flip');

    if (!hasFlippedCard) {
        hasFlippedCard = true;
        firstCard = this;
        return;
    }

    secondCard = this;
    checkForMatch();
}

function checkForMatch() {
    let isMatch = firstCard.dataset.emoji === secondCard.dataset.emoji;

    isMatch ? disableCards() : unflipCards();
}

function disableCards() {
    playSound('match');
    firstCard.classList.add('matched');
    secondCard.classList.add('matched');

    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);

    matchedPairs++;
    if (matchedPairs === totalPairs) {
        stopTimer();
        finalTimeElement.textContent = `總費時: ${seconds} 秒`;
        setTimeout(() => {
            playSound('win');
            winModal.classList.remove('hidden');
        }, 500);
    }

    resetBoard();
}

function unflipCards() {
    lockBoard = true;

    setTimeout(() => {
        firstCard.classList.remove('flip');
        secondCard.classList.remove('flip');
        resetBoard();
    }, 1000);
}

function resetBoard() {
    [hasFlippedCard, lockBoard] = [false, false];
    [firstCard, secondCard] = [null, null];
}

resetBtn.addEventListener('click', initGame);
playAgainBtn.addEventListener('click', initGame);

// Start game on load
initGame();
