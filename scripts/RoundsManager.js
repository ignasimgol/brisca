/**
 * RoundsManager class - Handles round progression and scoring requirements
 */
class RoundsManager {
    constructor() {
        this.currentRound = 1;
        this.maxRounds = 5;
        this.roundTargets = {
            1: 60,   // Round 1: 60 points to advance
            2: 80,   // Round 2: 80 points to advance
            3: 120,  // Round 3: 120 points to advance
            4: 180,  // Round 4: 180 points to advance
            5: 200   // Round 5: 200 points to win the game
        };
        this.playerWins = 0;
        this.aiWins = 0;
    }

    /**
     * Gets the current round number
     */
    getCurrentRound() {
        return this.currentRound;
    }

    /**
     * Gets the target score for the current round
     */
    getCurrentTarget() {
        return this.roundTargets[this.currentRound];
    }

    /**
     * Gets the maximum number of rounds
     */
    getMaxRounds() {
        return this.maxRounds;
    }

    /**
     * Checks if a player has met the round requirements
     */
    checkRoundCompletion(playerScore, aiScore) {
        const target = this.getCurrentTarget();
        const playerWins = playerScore > aiScore && playerScore >= target;
        const aiWins = aiScore > playerScore;

        return {
            playerWins,
            aiWins,
            playerMetTarget: playerScore >= target,
            target,
            canAdvance: playerWins
        };
    }

    /**
     * Advances to the next round if possible
     */
    advanceRound() {
        if (this.currentRound < this.maxRounds) {
            this.currentRound++;
            this.playerWins++;
            return true;
        }
        return false;
    }

    /**
     * Handles round loss (AI wins)
     */
    loseRound() {
        this.aiWins++;
        // Player doesn't advance, stays in same round
    }

    /**
     * Checks if the tournament is complete
     */
    isTournamentComplete() {
        return this.currentRound === this.maxRounds;
    }

    /**
     * Gets tournament result message
     */
    getTournamentResult(playerScore, aiScore) {
        const roundResult = this.checkRoundCompletion(playerScore, aiScore);
        
        if (this.isTournamentComplete()) {
            if (roundResult.canAdvance) {
                return {
                    type: 'tournament_win',
                    message: `¡FELICIDADES! Has completado todos los rounds y ganado el torneo con ${playerScore} puntos en el round final.`,
                    canContinue: false
                };
            } else {
                return {
                    type: 'tournament_lose',
                    message: `Has llegado al round final pero no lograste los ${roundResult.target} puntos necesarios. ¡Inténtalo de nuevo!`,
                    canContinue: false
                };
            }
        } else {
            if (roundResult.canAdvance) {
                return {
                    type: 'round_win',
                    message: `¡Excelente! Has ganado el Round ${this.currentRound} con ${playerScore} puntos. Avanzas al Round ${this.currentRound + 1} (objetivo: ${this.roundTargets[this.currentRound + 1]} puntos).`,
                    canContinue: true
                };
            } else if (roundResult.playerMetTarget) {
                return {
                    type: 'round_lose_with_target',
                    message: `Alcanzaste los ${roundResult.target} puntos pero perdiste contra la IA. Debes ganar Y alcanzar el objetivo. ¡Inténtalo de nuevo!`,
                    canContinue: false
                };
            } else {
                return {
                    type: 'round_lose',
                    message: `No alcanzaste los ${roundResult.target} puntos necesarios para el Round ${this.currentRound}. ¡Inténtalo de nuevo!`,
                    canContinue: false
                };
            }
        }
    }

    /**
     * Resets the tournament to round 1
     */
    resetTournament() {
        this.currentRound = 1;
        this.playerWins = 0;
        this.aiWins = 0;
    }

    /**
     * Gets current tournament status
     */
    getTournamentStatus() {
        return {
            currentRound: this.currentRound,
            maxRounds: this.maxRounds,
            currentTarget: this.getCurrentTarget(),
            playerWins: this.playerWins,
            aiWins: this.aiWins
        };
    }
}