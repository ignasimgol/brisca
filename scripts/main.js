/**
 * BriscaGame - Main game controller using modular components
 */
class BriscaGame {
    constructor() {
        // Initialize modules
        this.gameState = new GameState();
        this.uiManager = new UIManager();
        this.gameLogic = new GameLogic();
        this.aiPlayer = new AIPlayer();
        this.roundsManager = new RoundsManager();
        
        // Bind events
        this.bindEvents();
        this.uiManager.showStartScreen();
    }

    bindEvents() {
        this.uiManager.bindEvents({
            onStartGame: () => this.startNewGame(),
            onNewGame: () => this.startNewGame(),
            onExchangeSeven: () => this.exchangeSeven(),
            onContinue: () => this.hideMessage(),
            onNextRound: () => this.startNextRound(),
            onResetTournament: () => this.resetTournament()
        });
    }
    
    startNewGame() {
        // Initialize new game
        const deck = new Deck();
        this.gameState.initializeGame(deck);
        this.gameLogic.setTrumpSuit(this.gameState.trumpSuit);
        
        this.uiManager.showGameScreen();
        this.updateDisplay();
        
        // Start game flow
        if (this.gameState.firstToPlay === 'ai') {
            setTimeout(() => {
                this.aiPlayCard();
            }, 1000);
        }
    }

    updateDisplay() {
        this.uiManager.updatePlayerHand(
            this.gameState.playerHand, 
            this.gameState.currentTurn, 
            (index) => this.playCard(index)
        );
        this.uiManager.updateAIHand(this.gameState.aiHand);
        this.uiManager.updateScores(this.gameState.playerScore, this.gameState.aiScore);
        this.uiManager.updateTrumpCard(this.gameState.trumpCard);
        this.uiManager.updateDeckCount(this.gameState.deck.size());
        this.uiManager.updatePlayedCards(this.gameState.playedCards);
        this.uiManager.updateRoundInfo(this.roundsManager.getTournamentStatus());
        this.updateExchangeButton();
    }

    playCard(cardIndex) {
        if (this.gameState.currentTurn !== 'player') return;
        
        const card = this.gameState.playCard('player', cardIndex);
        this.updateDisplay();
        
        // Check if both players have played
        if (this.gameState.playedCards.ai) {
            setTimeout(() => {
                this.resolveHand();
            }, 1500);
        } else {
            // AI's turn to play
            setTimeout(() => {
                this.aiPlayCard();
            }, 1000);
        }
    }

    aiPlayCard() {
        if (this.gameState.aiHand.length === 0 || this.gameState.currentTurn !== 'ai') return;
        
        const cardIndex = this.aiPlayer.selectCard(
            this.gameState.aiHand,
            this.gameState.playedCards.player,
            this.gameState.trumpSuit
        );
        
        const card = this.gameState.playCard('ai', cardIndex);
        this.updateDisplay();
        
        // Check if both players have played
        if (this.gameState.playedCards.player) {
            setTimeout(() => {
                this.resolveHand();
            }, 1500);
        }
    }

    resolveHand() {
        const playerCard = this.gameState.playedCards.player;
        const aiCard = this.gameState.playedCards.ai;
        
        if (!playerCard || !aiCard) {
            console.error('Error: Una de las cartas es null', { playerCard, aiCard });
            return;
        }
        
        // Determine winner and calculate points
        const winner = this.gameLogic.determineWinner(
            playerCard, 
            aiCard, 
            this.gameState.firstToPlay
        );
        const handPoints = this.gameLogic.calculateHandPoints(playerCard, aiCard);
        
        // Check for brisca
        const playerBrisca = this.gameLogic.checkBrisca(this.gameState.playerHand, playerCard);
        const aiBrisca = this.gameLogic.checkBrisca(this.gameState.aiHand, aiCard);
        
        this.continueAfterBrisca(winner, handPoints, playerBrisca, aiBrisca);
        
        // Show brisca notification if applicable
        if (playerBrisca > 0 || aiBrisca > 0) {
            setTimeout(() => {
                this.uiManager.showMessage("Somebody has a magic couple 👀");
            }, 2000);
        }
    }

    continueAfterBrisca(winner, points, playerBrisca, aiBrisca) {
        // Añadir puntos de brisca
        if (playerBrisca > 0) {
            this.gameState.addScore('player', playerBrisca);
        }
        
        if (aiBrisca > 0) {
            this.gameState.addScore('ai', aiBrisca);
        }
        
        // Add hand points and show message
        if (winner === 'player') {
            this.gameState.addScore('player', points);
            this.uiManager.showMessage(`Ganas la mano (+${points} puntos)`);
        } else {
            this.gameState.addScore('ai', points);
            this.uiManager.showMessage(`La IA gana la mano (+${points} puntos)`);
        }
        
        // Set next turn
        this.gameState.setWinner(winner);
        this.gameState.clearPlayedCards();
        
        // Draw new cards
        this.gameState.drawCards(winner);
        
        // Check for game end
        if (this.gameState.isGameOver()) {
            this.endGame();
        }
        
        this.updateDisplay();
    }

    updateExchangeButton() {
        const canExchange = this.gameLogic.canExchangeSeven(
            this.gameState.playerHand, 
            this.gameState.deck.size()
        );
        this.uiManager.updateExchangeButton(canExchange);
    }
    
    exchangeSeven() {
        const sevenIndex = this.gameLogic.findSevenIndex(this.gameState.playerHand);
        
        if (this.gameState.exchangeSeven(sevenIndex)) {
            this.updateDisplay();
            this.uiManager.showMessage('Has intercambiado el 7 por la carta de triunfo');
        }
    }

    endGame() {
        this.gameState.completeRound();
        const tournamentResult = this.roundsManager.getTournamentResult(
            this.gameState.playerScore, 
            this.gameState.aiScore
        );
        
        if (tournamentResult.canContinue) {
            this.roundsManager.advanceRound();
            this.uiManager.showRoundResult(tournamentResult, true);
        } else {
            if (tournamentResult.type === 'round_lose' || tournamentResult.type === 'round_lose_with_target') {
                this.roundsManager.loseRound();
            }
            this.uiManager.showRoundResult(tournamentResult, false);
        }
    }

    startNextRound() {
        this.startNewGame();
    }

    resetTournament() {
        this.roundsManager.resetTournament();
        this.uiManager.showStartScreen();
    }
    
    hideMessage() {
        this.uiManager.hideMessage();
        
        if (this.gameState.gamePhase === 'finished') {
            this.uiManager.showStartScreen();
        } else if (this.gameState.gamePhase === 'round_complete') {
            // Reset game phase to allow normal game flow
            this.gameState.gamePhase = 'playing';
            
            // If it's AI's turn and no card has been played, let AI play
            if (this.gameState.currentTurn === 'ai' && !this.gameState.playedCards.ai) {
                setTimeout(() => {
                    this.aiPlayCard();
                }, 500);
            }
        } else if (this.gameState.currentTurn === 'ai' && !this.gameState.playedCards.ai) {
            setTimeout(() => {
                this.aiPlayCard();
            }, 500);
        }
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new BriscaGame();
});