/**
 * GameState class - Manages game state, turns, and phases
 */
class GameState {
    constructor() {
        this.reset();
    }

    reset() {
        this.playerScore = 0;
        this.aiScore = 0;
        this.currentTurn = 'player';
        this.playedCards = { player: null, ai: null };
        this.gamePhase = 'playing'; // 'playing', 'finished', or 'round_complete'
        this.firstToPlay = 'player';
        this.playerHand = [];
        this.aiHand = [];
        this.trumpCard = null;
        this.trumpSuit = '';
        this.deck = null;
    }

    initializeGame(deck) {
        this.reset();
        this.deck = deck;
        
        // Deal cards
        for (let i = 0; i < 5; i++) {
            this.playerHand.push(deck.draw());
            this.aiHand.push(deck.draw());
        }
        
        // Set trump card
        this.trumpCard = deck.draw();
        this.trumpSuit = this.trumpCard.suit;
        deck.addToBottom(this.trumpCard);
    }

    playCard(player, cardIndex) {
        if (player === 'player') {
            const card = this.playerHand.splice(cardIndex, 1)[0];
            this.playedCards.player = card;
            this.currentTurn = 'ai';
            return card;
        } else {
            const card = this.aiHand.splice(cardIndex, 1)[0];
            this.playedCards.ai = card;
            this.currentTurn = 'player';
            return card;
        }
    }

    addScore(player, points) {
        if (player === 'player') {
            this.playerScore += points;
        } else {
            this.aiScore += points;
        }
    }

    clearPlayedCards() {
        this.playedCards = { player: null, ai: null };
    }

    drawCards(winner) {
        if (this.deck.size() > 0) {
            if (this.deck.size() >= 2) {
                if (winner === 'player') {
                    this.playerHand.push(this.deck.draw());
                    this.aiHand.push(this.deck.draw());
                } else {
                    this.aiHand.push(this.deck.draw());
                    this.playerHand.push(this.deck.draw());
                }
            } else if (this.deck.size() === 1) {
                // Last card (trump card)
                if (winner === 'player') {
                    this.playerHand.push(this.deck.draw());
                } else {
                    this.aiHand.push(this.deck.draw());
                }
            }
        }
    }

    setWinner(winner) {
        this.firstToPlay = winner;
        this.currentTurn = winner;
    }

    exchangeSeven(sevenIndex) {
        if (sevenIndex !== -1 && this.deck.size() > 0) {
            const seven = this.playerHand[sevenIndex];
            this.playerHand[sevenIndex] = this.trumpCard;
            this.trumpCard = seven;
            this.deck.cards[0] = seven; // Update card at bottom of deck
            return true;
        }
        return false;
    }

    isGameOver() {
        return this.playerHand.length === 0 && this.aiHand.length === 0;
    }

    getGameResult() {
        if (this.playerScore > this.aiScore) {
            return { winner: 'player', message: `¡Has ganado! ${this.playerScore} - ${this.aiScore}` };
        } else if (this.aiScore > this.playerScore) {
            return { winner: 'ai', message: `Has perdido. ${this.playerScore} - ${this.aiScore}` };
        } else {
            return { winner: 'tie', message: `¡Empate! ${this.playerScore} - ${this.aiScore}` };
        }
    }

    endGame() {
        this.gamePhase = 'finished';
    }

    // New method for round completion
    completeRound() {
        this.gamePhase = 'round_complete';
    }
}