class BriscaGame {
    constructor() {
        this.suits = ['gold', 'bastos', 'swords', 'cups'];
        this.suitNames = {
            'gold': 'Oros',
            'bastos': 'Bastos', 
            'swords': 'Espadas',
            'cups': 'Copas'
        };
        
        this.cardValues = {
            1: 11,   // As
            3: 10,   // Tres
            12: 4,   // Rey
            11: 3,   // Caballo
            10: 2,   // Sota
            7: 0,    // Siete
            6: 0     // Seis
        };
        
        this.deck = [];
        this.playerHand = [];
        this.aiHand = [];
        this.trumpCard = null;
        this.trumpSuit = '';
        this.playerScore = 0;
        this.aiScore = 0;
        this.currentTurn = 'player'; // 'player' o 'ai'
        this.playedCards = { player: null, ai: null };
        this.gamePhase = 'playing'; // 'playing' o 'finished'
        this.firstToPlay = 'player'; // Quien juega primero en la mano
        
        this.initializeElements();
        this.bindEvents();
        this.showStartScreen();
        
        // Inicializar animaciones y temporizador
        this.gameTimer = new GameTimer(this);
    }
    
    initializeElements() {
        // Pantallas
        this.startScreen = document.getElementById('start-screen');
        this.gameScreen = document.getElementById('game-screen');
        
        // Botones
        this.startGameBtn = document.getElementById('start-game-btn');
        this.newGameBtn = document.getElementById('new-game-btn');
        this.exchangeBtn = document.getElementById('exchange-btn');
        this.continueBtn = document.getElementById('continue-btn');
        
        // Elementos del juego
        this.playerHandEl = document.getElementById('player-hand');
        this.aiHandEl = document.getElementById('ai-hand');
        this.trumpCardEl = document.getElementById('trump-card');
        this.trumpSuitEl = document.getElementById('trump-suit');
        this.playerScoreEl = document.getElementById('player-score');
        this.aiScoreEl = document.getElementById('ai-score');
        this.deckCountEl = document.getElementById('deck-count');
        this.playerPlayedCardEl = document.getElementById('player-played-card');
        this.aiPlayedCardEl = document.getElementById('ai-played-card');
        this.gameMessageEl = document.getElementById('game-message');
        this.messageTextEl = document.getElementById('message-text');
    }
    
    bindEvents() {
        this.startGameBtn.addEventListener('click', () => this.startNewGame());
        this.newGameBtn.addEventListener('click', () => this.startNewGame());
        this.exchangeBtn.addEventListener('click', () => this.exchangeSeven());
        this.continueBtn.addEventListener('click', () => this.hideMessage());
    }
    
    showStartScreen() {
        this.startScreen.classList.remove('hidden');
        this.gameScreen.classList.add('hidden');
    }
    
    showGameScreen() {
        this.startScreen.classList.add('hidden');
        this.gameScreen.classList.remove('hidden');
    }
    
    createDeck() {
        this.deck = [];
        for (let suit of this.suits) {
            for (let number of [1, 3, 6, 7, 10, 11, 12]) {
                this.deck.push({ suit, number });
            }
        }
        this.shuffleDeck();
    }
    
    shuffleDeck() {
        for (let i = this.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
    }
    
    dealCards() {
        this.playerHand = [];
        this.aiHand = [];
        
        // Repartir 5 cartas a cada jugador
        for (let i = 0; i < 5; i++) {
            this.playerHand.push(this.deck.pop());
            this.aiHand.push(this.deck.pop());
        }
        
        // Carta de triunfo
        this.trumpCard = this.deck.pop();
        this.trumpSuit = this.trumpCard.suit;
        this.deck.unshift(this.trumpCard); // Poner la carta de triunfo al fondo del mazo
    }
    
    startNewGame() {
        this.createDeck();
        this.dealCards();
        this.playerScore = 0;
        this.aiScore = 0;
        this.currentTurn = 'player';
        this.firstToPlay = 'player';
        this.playedCards = { player: null, ai: null };
        this.gamePhase = 'playing';
        
        this.showGameScreen();
        this.updateDisplay();
        
        // Si la IA debe jugar primero, que juegue
        if (this.firstToPlay === 'ai') {
            setTimeout(() => {
                this.aiPlayCard();
            }, 1000);
        } else {
            // Si es turno del jugador, iniciar el temporizador
            this.gameTimer.startTimer();
        }
    }
    
    updateDisplay() {
        this.updateHands();
        this.updateScores();
        this.updateTrumpCard();
        this.updateDeckCount();
        this.updatePlayedCards();
    }
    
    updateHands() {
        // Mano del jugador
        this.playerHandEl.innerHTML = '';
        this.playerHand.forEach((card, index) => {
            const cardEl = this.createCardElement(card, true);
            // Solo permitir hacer clic si es el turno del jugador
            if (this.currentTurn === 'player') {
                cardEl.addEventListener('click', () => this.playCard(index));
                cardEl.style.cursor = 'pointer';
            } else {
                cardEl.style.cursor = 'not-allowed';
                cardEl.style.opacity = '0.7';
            }
            this.playerHandEl.appendChild(cardEl);
        });
        
        // Mano de la IA (cartas boca abajo)
        this.aiHandEl.innerHTML = '';
        this.aiHand.forEach(() => {
            const cardEl = this.createCardElement(null, false);
            this.aiHandEl.appendChild(cardEl);
        });
    }
    
    createCardElement(card, faceUp) {
        const cardEl = document.createElement('div');
        cardEl.className = 'card';
        
        if (faceUp && card) {
            const img = document.createElement('img');
            img.src = `assets/${this.getCardImageName(card)}`;
            img.alt = `${card.number} de ${this.suitNames[card.suit]}`;
            cardEl.appendChild(img);
        } else {
            // Usar la imagen CardSlot.png para el reverso
            cardEl.className += ' card-back';
            const img = document.createElement('img');
            img.src = 'assets/CardSlot.png';
            img.alt = 'Reverso de carta';
            cardEl.appendChild(img);
        }
        
        return cardEl;
    }
    
    getCardImageName(card) {
        const numberNames = {
            1: 'one',
            3: 'three', 
            6: 'six',
            7: 'seven',
            10: 'ten',
            11: 'eleven',
            12: 'twelve'
        };
        return `${numberNames[card.number]}-${card.suit}.png`;
    }
    
    updateScores() {
        this.playerScoreEl.textContent = this.playerScore;
        this.aiScoreEl.textContent = this.aiScore;
    }
    
    updateTrumpCard() {
        if (this.trumpCard) {
            this.trumpCardEl.innerHTML = '';
            const cardEl = this.createCardElement(this.trumpCard, true);
            this.trumpCardEl.appendChild(cardEl);
            this.trumpSuitEl.textContent = `${this.suitNames[this.trumpSuit]} manda`;
        }
    }
    
    updateDeckCount() {
        this.deckCountEl.textContent = this.deck.length;
    }
    
    updatePlayedCards() {
        // Carta jugada por el jugador
        if (this.playedCards.player) {
            this.playerPlayedCardEl.innerHTML = '';
            const cardEl = this.createCardElement(this.playedCards.player, true);
            this.playerPlayedCardEl.appendChild(cardEl);
        } else {
            this.playerPlayedCardEl.innerHTML = '<span>Jugador</span>';
        }
        
        // Carta jugada por la IA
        if (this.playedCards.ai) {
            this.aiPlayedCardEl.innerHTML = '';
            const cardEl = this.createCardElement(this.playedCards.ai, true);
            this.aiPlayedCardEl.appendChild(cardEl);
        } else {
            this.aiPlayedCardEl.innerHTML = '<span>IA</span>';
        }
    }
    
    playCard(cardIndex) {
        if (this.currentTurn !== 'player') return;
        
        // Detener el temporizador
        this.gameTimer.stopTimer();
        
        const card = this.playerHand.splice(cardIndex, 1)[0];
        this.playedCards.player = card;
        this.currentTurn = 'ai';
        this.updateDisplay();
        
        // Si ambos han jugado, resolver la mano
        if (this.playedCards.ai) {
            setTimeout(() => {
                this.resolveHand();
            }, 1500);
        } else {
            // Si la IA aún no ha jugado, que juegue
            setTimeout(() => {
                this.aiPlayCard();
            }, 1000);
        }
    }
    
    aiPlayCard() {
        if (this.aiHand.length === 0 || this.currentTurn !== 'ai') return;
        
        // IA simple: juega una carta aleatoria
        const randomIndex = Math.floor(Math.random() * this.aiHand.length);
        const card = this.aiHand.splice(randomIndex, 1)[0];
        this.playedCards.ai = card;
        this.currentTurn = 'player';
        this.updateDisplay();
        
        // Si ambos han jugado, resolver la mano
        if (this.playedCards.player) {
            setTimeout(() => {
                this.resolveHand();
            }, 1500);
        }
    }
    
    resolveHand() {
        const playerCard = this.playedCards.player;
        const aiCard = this.playedCards.ai;
        
        // Verificar que ambas cartas existen
        if (!playerCard || !aiCard) {
            console.error('Error: Una de las cartas es null', { playerCard, aiCard });
            return;
        }
        
        let winner = this.determineWinner(playerCard, aiCard);
        let points = this.cardValues[playerCard.number] + this.cardValues[aiCard.number];
        
        // Comprobar si hay brisca (Rey + Caballo del mismo palo)
        const playerBrisca = this.checkBrisca(this.playerHand, playerCard);
        const aiBrisca = this.checkBrisca(this.aiHand, aiCard);
        
        // Primero mostrar el resultado de la jugada
        this.continueAfterBrisca(winner, points, playerBrisca, aiBrisca);
        
        // Después mostrar notificación si alguien tiene una pareja mágica
        if (playerBrisca > 0 || aiBrisca > 0) {
            setTimeout(() => {
                this.showMessage("Somebody has a magic couple 👀");
            }, 2000); // Mostrar después de que se vea el resultado de la jugada
        }
    }
    
    continueAfterBrisca(winner, points, playerBrisca, aiBrisca) {
        // Añadir puntos de brisca
        if (playerBrisca.points > 0) {
            this.playerScore += playerBrisca.points;
        }
        
        if (aiBrisca.points > 0) {
            this.aiScore += aiBrisca.points;
        }
        
        if (winner === 'player') {
            this.playerScore += points;
            this.firstToPlay = 'player';
            this.currentTurn = 'player';
            this.showMessage(`Ganas la mano (+${points} puntos)`);
        } else {
            this.aiScore += points;
            this.firstToPlay = 'ai';
            this.currentTurn = 'ai';
            this.showMessage(`La IA gana la mano (+${points} puntos)`);
        }
        
        // Limpiar cartas jugadas
        this.playedCards = { player: null, ai: null };
        
        // Robar cartas si quedan en el mazo
        if (this.deck.length > 0) {
            if (this.deck.length >= 2) {
                if (winner === 'player') {
                    this.playerHand.push(this.deck.pop());
                    this.aiHand.push(this.deck.pop());
                } else {
                    this.aiHand.push(this.deck.pop());
                    this.playerHand.push(this.deck.pop());
                }
            } else if (this.deck.length === 1) {
                // Última carta (carta de triunfo)
                if (winner === 'player') {
                    this.playerHand.push(this.deck.pop());
                } else {
                    this.aiHand.push(this.deck.pop());
                }
            }
        }
        
        // Comprobar fin del juego
        if (this.playerHand.length === 0 && this.aiHand.length === 0) {
            this.endGame();
        }
        
        this.updateDisplay();
        this.checkExchangeButton();
    }
    
    determineWinner(playerCard, aiCard) {
        // Verificar que las cartas no son null
        if (!playerCard || !aiCard) {
            console.error('Error en determineWinner: carta null', { playerCard, aiCard });
            return 'player'; // Valor por defecto
        }
        
        const playerIsTrump = playerCard.suit === this.trumpSuit;
        const aiIsTrump = aiCard.suit === this.trumpSuit;
        
        // Si una carta es del palo de triunfo y la otra no
        if (playerIsTrump && !aiIsTrump) {
            return 'player';
        }
        if (aiIsTrump && !playerIsTrump) {
            return 'ai';
        }
        
        // Si ambas son del mismo palo, gana la de mayor valor
        if (playerCard.suit === aiCard.suit) {
            const playerValue = this.getCardPower(playerCard);
            const aiValue = this.getCardPower(aiCard);
            return playerValue > aiValue ? 'player' : 'ai';
        }
        
        // Si son de palos diferentes y ninguna es triunfo, gana la carta con más puntos
        const playerPoints = this.cardValues[playerCard.number];
        const aiPoints = this.cardValues[aiCard.number];
        
        if (playerPoints > aiPoints) {
            return 'player';
        } else if (aiPoints > playerPoints) {
            return 'ai';
        } else {
            // Si tienen los mismos puntos, gana quien jugó primero
            return this.firstToPlay;
        }
    }
    
    getCardPower(card) {
        const powers = { 1: 8, 3: 7, 12: 6, 11: 5, 10: 4, 7: 3, 6: 2 };
        return powers[card.number];
    }
    
    checkBrisca(hand, playedCard) {
        // Buscar Rey (12) y Caballo (11) del mismo palo
        const cards = [...hand, playedCard];
        const suits = {};
        
        cards.forEach(card => {
            if (!suits[card.suit]) suits[card.suit] = [];
            suits[card.suit].push(card.number);
        });
        
        let briscaPoints = 0;
        for (let suit in suits) {
            if (suits[suit].includes(12) && suits[suit].includes(11)) {
                // 25 puntos si es del palo de triunfo, 5 puntos si es de cualquier otro palo
                briscaPoints += suit === this.trumpSuit ? 25 : 5;
            }
        }
        
        return briscaPoints;
    }
    
    checkExchangeButton() {
        // Comprobar si el jugador tiene el 7 del palo de triunfo
        const hasSeven = this.playerHand.some(card => 
            card.number === 7 && card.suit === this.trumpSuit
        );
        
        this.exchangeBtn.disabled = !hasSeven || this.deck.length === 0;
    }
    
    exchangeSeven() {
        const sevenIndex = this.playerHand.findIndex(card => 
            card.number === 7 && card.suit === this.trumpSuit
        );
        
        if (sevenIndex !== -1 && this.deck.length > 0) {
            // Intercambiar el 7 por la carta de triunfo
            const seven = this.playerHand[sevenIndex];
            this.playerHand[sevenIndex] = this.trumpCard;
            this.trumpCard = seven;
            this.deck[0] = seven; // Actualizar la carta en el fondo del mazo
            
            this.updateDisplay();
            this.checkExchangeButton();
            this.showMessage('Has intercambiado el 7 por la carta de triunfo');
        }
    }
    
    endGame() {
        this.gamePhase = 'finished';
        let message = '';
        
        if (this.playerScore > this.aiScore) {
            message = `¡Has ganado! ${this.playerScore} - ${this.aiScore}`;
        } else if (this.aiScore > this.playerScore) {
            message = `Has perdido. ${this.playerScore} - ${this.aiScore}`;
        } else {
            message = `¡Empate! ${this.playerScore} - ${this.aiScore}`;
        }
        
        this.showMessage(message);
    }
    
    showMessage(text) {
        this.messageTextEl.textContent = text;
        this.gameMessageEl.classList.remove('hidden');
    }
    
    hideMessage() {
        this.gameMessageEl.classList.add('hidden');
        
        if (this.gamePhase === 'finished') {
            this.showStartScreen();
        } else if (this.currentTurn === 'player' && !this.playedCards.player) {
            // Iniciar temporizador cuando sea turno del jugador
            this.gameTimer.startTimer();
        } else if (this.currentTurn === 'ai' && !this.playedCards.ai) {
            // Si es turno de la IA y no ha jugado, que juegue
            setTimeout(() => {
                this.aiPlayCard();
            }, 500);
        }
    }
}

// Inicializar el juego cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    new BriscaGame();
});