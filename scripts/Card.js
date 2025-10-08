/**
 * Card class - Handles individual card operations and deck management
 */
class Card {
    constructor(suit, number) {
        this.suit = suit;
        this.number = number;
    }

    static suits = ['gold', 'bastos', 'swords', 'cups'];
    
    static suitNames = {
        'gold': 'Oros',
        'bastos': 'Bastos', 
        'swords': 'Espadas',
        'cups': 'Copas'
    };
    
    static cardValues = {
        1: 11,   // As
        3: 10,   // Tres
        12: 4,   // Rey
        11: 3,   // Caballo
        10: 2,   // Sota
        7: 0,    // Siete
        6: 0     // Seis
    };

    static cardPowers = { 
        1: 8, 3: 7, 12: 6, 11: 5, 10: 4, 7: 3, 6: 2 
    };

    getValue() {
        return Card.cardValues[this.number];
    }

    getPower() {
        return Card.cardPowers[this.number];
    }

    getImageName() {
        const numberNames = {
            1: 'one',
            3: 'three', 
            6: 'six',
            7: 'seven',
            10: 'ten',
            11: 'eleven',
            12: 'twelve'
        };
        return `${numberNames[this.number]}-${this.suit}.png`;
    }

    getSuitName() {
        return Card.suitNames[this.suit];
    }

    toString() {
        return `${this.number} de ${this.getSuitName()}`;
    }
}

/**
 * Deck class - Handles deck creation, shuffling, and card dealing
 */
class Deck {
    constructor() {
        this.cards = [];
        this.create();
        this.shuffle();
    }

    create() {
        this.cards = [];
        for (let suit of Card.suits) {
            for (let number of [1, 3, 6, 7, 10, 11, 12]) {
                this.cards.push(new Card(suit, number));
            }
        }
    }

    shuffle() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    draw() {
        return this.cards.pop();
    }

    addToBottom(card) {
        this.cards.unshift(card);
    }

    size() {
        return this.cards.length;
    }

    isEmpty() {
        return this.cards.length === 0;
    }
}