/**
 * GameLogic class - Handles game rules, scoring, and winner determination
 */
class GameLogic {
    constructor(trumpSuit) {
        this.trumpSuit = trumpSuit;
    }

    setTrumpSuit(suit) {
        this.trumpSuit = suit;
    }

    /**
     * Determines the winner of a hand
     */
    determineWinner(playerCard, aiCard, firstToPlay) {
        if (!playerCard || !aiCard) {
            console.error('Error en determineWinner: carta null', { playerCard, aiCard });
            return 'player';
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
            const playerValue = playerCard.getPower();
            const aiValue = aiCard.getPower();
            return playerValue > aiValue ? 'player' : 'ai';
        }
        
        // Si son de palos diferentes y ninguna es triunfo, gana la carta con más puntos
        const playerPoints = playerCard.getValue();
        const aiPoints = aiCard.getValue();
        
        if (playerPoints > aiPoints) {
            return 'player';
        } else if (aiPoints > playerPoints) {
            return 'ai';
        } else {
            // Si tienen los mismos puntos, gana quien jugó primero
            return firstToPlay;
        }
    }

    /**
     * Calculates points from played cards
     */
    calculateHandPoints(playerCard, aiCard) {
        return playerCard.getValue() + aiCard.getValue();
    }

    /**
     * Checks for brisca (Rey + Caballo del mismo palo)
     */
    checkBrisca(hand, playedCard) {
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
                briscaPoints += suit === this.trumpSuit ? 25 : 15;
            }
        }
        
        return briscaPoints;
    }

    /**
     * Checks if player can exchange seven for trump card
     */
    canExchangeSeven(playerHand, deckSize) {
        const hasSeven = playerHand.some(card => 
            card.number === 7 && card.suit === this.trumpSuit
        );
        return hasSeven && deckSize > 0;
    }

    /**
     * Finds the seven of trump suit in player's hand
     */
    findSevenIndex(playerHand) {
        return playerHand.findIndex(card => 
            card.number === 7 && card.suit === this.trumpSuit
        );
    }
}