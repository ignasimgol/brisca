/**
 * AIPlayer class - Handles AI decision making and strategy
 */
class AIPlayer {
    constructor() {
        this.difficulty = 'easy'; // easy, medium, hard
    }

    /**
     * Selects a card for the AI to play
     */
    selectCard(hand, playedCard = null, trumpSuit = null) {
        switch (this.difficulty) {
            case 'easy':
                return this.selectRandomCard(hand);
            case 'medium':
                return this.selectBasicStrategyCard(hand, playedCard, trumpSuit);
            case 'hard':
                return this.selectAdvancedStrategyCard(hand, playedCard, trumpSuit);
            default:
                return this.selectRandomCard(hand);
        }
    }

    /**
     * Random card selection (easy difficulty)
     */
    selectRandomCard(hand) {
        return Math.floor(Math.random() * hand.length);
    }

    /**
     * Basic strategy card selection (medium difficulty)
     */
    selectBasicStrategyCard(hand, playedCard, trumpSuit) {
        if (!playedCard) {
            // AI plays first - play lowest value card
            let lowestIndex = 0;
            let lowestValue = hand[0].getValue();
            
            hand.forEach((card, index) => {
                if (card.getValue() < lowestValue) {
                    lowestValue = card.getValue();
                    lowestIndex = index;
                }
            });
            
            return lowestIndex;
        } else {
            // AI plays second - try to win with lowest possible card
            const playerIsTrump = playedCard.suit === trumpSuit;
            let bestIndex = 0;
            let bestCard = hand[0];
            
            hand.forEach((card, index) => {
                if (this.canWin(card, playedCard, trumpSuit)) {
                    if (!this.canWin(bestCard, playedCard, trumpSuit) || 
                        card.getValue() < bestCard.getValue()) {
                        bestIndex = index;
                        bestCard = card;
                    }
                }
            });
            
            return bestIndex;
        }
    }

    /**
     * Advanced strategy card selection (hard difficulty)
     */
    selectAdvancedStrategyCard(hand, playedCard, trumpSuit) {
        // More sophisticated AI logic could be implemented here
        // For now, use basic strategy
        return this.selectBasicStrategyCard(hand, playedCard, trumpSuit);
    }

    /**
     * Checks if AI card can win against player card
     */
    canWin(aiCard, playerCard, trumpSuit) {
        const aiIsTrump = aiCard.suit === trumpSuit;
        const playerIsTrump = playerCard.suit === trumpSuit;
        
        // Trump beats non-trump
        if (aiIsTrump && !playerIsTrump) return true;
        if (!aiIsTrump && playerIsTrump) return false;
        
        // Same suit - higher power wins
        if (aiCard.suit === playerCard.suit) {
            return aiCard.getPower() > playerCard.getPower();
        }
        
        // Different suits, no trump - higher value wins
        return aiCard.getValue() > playerCard.getValue();
    }

    setDifficulty(difficulty) {
        this.difficulty = difficulty;
    }
}