/**
 * UIManager class - Handles all DOM manipulation and display updates
 */
class UIManager {
    constructor() {
        this.initializeElements();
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
        this.nextRoundBtn = document.getElementById('next-round-btn');
        this.resetTournamentBtn = document.getElementById('reset-tournament-btn');
        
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
        
        // Round elements
        this.roundInfoEl = document.getElementById('round-info');
        this.currentRoundEl = document.getElementById('current-round');
        this.roundTargetEl = document.getElementById('round-target');
    }

    showStartScreen() {
        this.startScreen.classList.remove('hidden');
        this.gameScreen.classList.add('hidden');
    }
    
    showGameScreen() {
        this.startScreen.classList.add('hidden');
        this.gameScreen.classList.remove('hidden');
    }

    createCardElement(card, faceUp) {
        const cardEl = document.createElement('div');
        cardEl.className = 'card';
        
        if (faceUp && card) {
            const img = document.createElement('img');
            img.src = `assets/${card.getImageName()}`;
            img.alt = card.toString();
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

    updatePlayerHand(playerHand, currentTurn, onCardClick) {
        this.playerHandEl.innerHTML = '';
        playerHand.forEach((card, index) => {
            const cardEl = this.createCardElement(card, true);
            // Solo permitir hacer clic si es el turno del jugador
            if (currentTurn === 'player') {
                cardEl.addEventListener('click', () => onCardClick(index));
                cardEl.style.cursor = 'pointer';
            } else {
                cardEl.style.cursor = 'not-allowed';
                cardEl.style.opacity = '0.7';
            }
            this.playerHandEl.appendChild(cardEl);
        });
    }

    updateAIHand(aiHand) {
        this.aiHandEl.innerHTML = '';
        aiHand.forEach(() => {
            const cardEl = this.createCardElement(null, false);
            this.aiHandEl.appendChild(cardEl);
        });
    }

    updateScores(playerScore, aiScore) {
        this.playerScoreEl.textContent = playerScore;
        this.aiScoreEl.textContent = aiScore;
    }

    updateTrumpCard(trumpCard) {
        if (trumpCard) {
            this.trumpCardEl.innerHTML = '';
            const cardEl = this.createCardElement(trumpCard, true);
            this.trumpCardEl.appendChild(cardEl);
            this.trumpSuitEl.textContent = `${trumpCard.getSuitName()} manda`;
        }
    }

    updateDeckCount(deckSize) {
        this.deckCountEl.textContent = deckSize;
    }

    updatePlayedCards(playedCards) {
        // Carta jugada por el jugador
        if (playedCards.player) {
            this.playerPlayedCardEl.innerHTML = '';
            const cardEl = this.createCardElement(playedCards.player, true);
            this.playerPlayedCardEl.appendChild(cardEl);
        } else {
            this.playerPlayedCardEl.innerHTML = '<span>Jugador</span>';
        }
        
        // Carta jugada por la IA
        if (playedCards.ai) {
            this.aiPlayedCardEl.innerHTML = '';
            const cardEl = this.createCardElement(playedCards.ai, true);
            this.aiPlayedCardEl.appendChild(cardEl);
        } else {
            this.aiPlayedCardEl.innerHTML = '<span>IA</span>';
        }
    }

    updateRoundInfo(tournamentStatus) {
        if (this.currentRoundEl && this.roundTargetEl) {
            this.currentRoundEl.textContent = `Round ${tournamentStatus.currentRound}/${tournamentStatus.maxRounds}`;
            this.roundTargetEl.textContent = `Objetivo: ${tournamentStatus.currentTarget} pts`;
        }
    }

    updateExchangeButton(canExchange) {
        this.exchangeBtn.disabled = !canExchange;
    }

    showMessage(text) {
        this.messageTextEl.textContent = text;
        this.gameMessageEl.classList.remove('hidden');
        // Hide round-specific buttons
        if (this.nextRoundBtn) this.nextRoundBtn.style.display = 'none';
        if (this.resetTournamentBtn) this.resetTournamentBtn.style.display = 'none';
        this.continueBtn.style.display = 'block';
    }

    showRoundResult(result, canAdvance) {
        this.messageTextEl.textContent = result.message;
        this.gameMessageEl.classList.remove('hidden');
        
        // Hide continue button
        this.continueBtn.style.display = 'none';
        
        if (canAdvance) {
            // Show next round button
            if (this.nextRoundBtn) {
                this.nextRoundBtn.style.display = 'block';
            }
        } else {
            // Show reset tournament button
            if (this.resetTournamentBtn) {
                this.resetTournamentBtn.style.display = 'block';
            }
        }
    }
    
    hideMessage() {
        this.gameMessageEl.classList.add('hidden');
    }

    bindEvents(callbacks) {
        this.startGameBtn.addEventListener('click', callbacks.onStartGame);
        this.newGameBtn.addEventListener('click', callbacks.onNewGame);
        this.exchangeBtn.addEventListener('click', callbacks.onExchangeSeven);
        this.continueBtn.addEventListener('click', callbacks.onContinue);
        
        if (this.nextRoundBtn && callbacks.onNextRound) {
            this.nextRoundBtn.addEventListener('click', callbacks.onNextRound);
        }
        
        if (this.resetTournamentBtn && callbacks.onResetTournament) {
            this.resetTournamentBtn.addEventListener('click', callbacks.onResetTournament);
        }
    }
}