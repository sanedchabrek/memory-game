document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.getElementById('game-board')
    const moveCountElement = document.getElementById('move-count')
    const matchCountElement = document.getElementById('match-count')
    const resetButton = document.getElementById('reset-btn')
    const winMessage = document.getElementById('win-message')
    const finalMovesElement = document.getElementById('final-moves')
    const playAgainButton = document.getElementById('play-again')
    const timerElement = document.getElementById('timer')
    
    
    let cards = []
    let flippedCards = []
    let moveCount = 0
    let matchedPairs = 0
    let lockBoard = false
    let timer = 120
    let timerInterval = null
    
    const cardSymbols = ['🍕', '🚀', '🌟', '🐱', '🦄', '🌻', '🎮', '🎵']
    
    function initGame() {
        moveCount = 0
        matchedPairs = 0
        flippedCards = []
        timer = 120
        
        if (timerInterval) {
            clearInterval(timerInterval)
        }
        const winContent = document.querySelector('.win-content')
        if (winContent) {
            winContent.classList.remove('time-up')
        }
        startTimer()
        
        updateMoveCounter()
        updateMatchCounter()
        updateTimerDisplay()
        updateTimerProgress()
        
        cards = [...cardSymbols, ...cardSymbols]
        

        shuffleCards()
        
        gameBoard.innerHTML = ''
        cards.forEach((symbol, index) => {
            const card = document.createElement('div')
            card.classList.add('card')
            card.dataset.index = index
            card.innerHTML = `
                <div class="card-inner">
                    <div class="card-front">?</div>
                    <div class="card-back">${symbol}</div>
                </div>`
            card.addEventListener('click', flipCard)
            gameBoard.appendChild(card)
        })
    }
    
    function startTimer() {
        timerInterval = setInterval(() => {
            timer--
            updateTimerDisplay()
            updateTimerProgress()

            if (timer <= 0) {
                timer = 0
                updateTimerDisplay()
                updateTimerProgress()
                stopTimer()
                showTimeUpMessage()
            }
        }, 1000)
    }

    function showTimeUpMessage() {
        const allCards = document.querySelectorAll('.card')
        allCards.forEach(card => {
            card.style.pointerEvents = 'none'
        })

        const winContent = document.querySelector('.win-content')
        winContent.classList.add('time-up')
        
        document.getElementById('final-moves').textContent = 'Time\'s up! You ran out of time.'
        const minutes = Math.floor((120 - timer) / 60)
        const seconds = (120 - timer) % 60
        document.getElementById('final-time').textContent = `You matched ${matchedPairs} pairs in ${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
        winMessage.style.display = 'flex'
    }
    
    function stopTimer() {
        if (timerInterval) {
            clearInterval(timerInterval)
            timerInterval = null
        }
    }
    
    function updateTimerDisplay() {
        const minutes = Math.floor(timer / 60)
        const seconds = timer % 60
        timerElement.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
        
        const timerBox = document.querySelector('.timer-box')
        timerElement.classList.remove('timer-low', 'timer-critical')
        timerBox.classList.remove('timer-warning')
        
        const percentage = (timer / 120) * 100
        
        if (percentage <= 25) {
            timerElement.classList.add('timer-critical')
            timerBox.classList.add('timer-warning')
        } else if (percentage <= 50) {
            timerElement.classList.add('timer-low');
        }
    }
    
    function updateTimerProgress() {
        const progress = ((120 - timer) / 120) * 100
        const progressElement = document.getElementById('timer-progress')
        if (progressElement) {
            const clipPath = `polygon(0 0, ${progress}% 0, ${progress}% 100%, 0 100%)`;
            progressElement.style.clipPath = clipPath;
            
            if (CSS.supports('background', 'conic-gradient(red, blue)')) {
                progressElement.style.background = 'conic-gradient(#4cd137 ${progress * 3.6}deg, #4cd137 ${progress * 3.6}deg, transparent ${progress * 3.6}deg)'
            }
        }
    }

    function shuffleCards() {
        for (let i = cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cards[i], cards[j]] = [cards[j], cards[i]];
        }
    }

    function flipCard() {
        if (lockBoard) return
        if (this === flippedCards[0]) return
        if (this.classList.contains('flipped')) return
        
        this.classList.add('flipped')
        flippedCards.push(this)
        
        if (flippedCards.length === 2) {
            lockBoard = true
            moveCount++
            updateMoveCounter()
            
            checkForMatch()
        }
    }
    
    function checkForMatch() {
        const [card1, card2] = flippedCards
        const index1 = parseInt(card1.dataset.index)
        const index2 = parseInt(card2.dataset.index)
        
        const isMatch = cards[index1] === cards[index2]
        
        if (isMatch) {
            disableCards()
            matchedPairs++
            updateMatchCounter()
            
            if (matchedPairs === cardSymbols.length) {
                setTimeout(() => {
                    stopTimer()
                    showWinMessage()
                }, 1000)
            }
        } else {
            unflipCards()
        }
    }

    function disableCards() {
        flippedCards.forEach(card => {
            card.style.pointerEvents = 'none'
            card.classList.add('matched')
        })
        
        resetBoard()
    }
    

    function unflipCards() {
        setTimeout(() => {
            flippedCards.forEach(card => {
                card.classList.remove('flipped')
            })
            
            resetBoard()
        }, 1000)
    }
    
    function resetBoard() {
        [lockBoard, flippedCards] = [false, []]
    }
    
    function updateMoveCounter() {
        moveCountElement.textContent = moveCount
    }

    function updateMatchCounter() {
        matchCountElement.textContent = `${matchedPairs}/${cardSymbols.length}`;
    }

    function showWinMessage() {
        finalMovesElement.textContent = `You completed the game in ${moveCount} moves`;
        const minutes = Math.floor(timer / 60);
        const seconds = timer % 60;
        document.getElementById('final-time').textContent = `Your time: ${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
        winMessage.style.display = 'flex';
    }

    resetButton.addEventListener('click', initGame)
    playAgainButton.addEventListener('click', () => {
        winMessage.style.display = 'none'
        initGame()
    })
    
    initGame();
})