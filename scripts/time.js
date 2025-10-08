class GameTimer {
    constructor(game) {
        this.game = game;
        this.timeLimit = 7; // 7 segundos
        this.currentTime = 0;
        this.timerInterval = null;
        this.isActive = false;
        
        this.createTimerElement();
    }
    
    createTimerElement() {
        // Crear el elemento del temporizador
        const timerEl = document.createElement('div');
        timerEl.id = 'game-timer';
        timerEl.className = 'game-timer hidden';
        timerEl.innerHTML = `
            <div class="timer-content">
                <div class="timer-circle">
                    <svg class="timer-svg" viewBox="0 0 100 100">
                        <circle class="timer-bg" cx="50" cy="50" r="45"></circle>
                        <circle class="timer-progress" cx="50" cy="50" r="45"></circle>
                    </svg>
                    <div class="timer-text">
                        <span id="timer-seconds">${this.timeLimit}</span>
                    </div>
                </div>
            </div>
        `;
        
        // Agregar al área del jugador
        const playerArea = document.querySelector('.player-area');
        playerArea.insertBefore(timerEl, playerArea.querySelector('.game-controls'));
        
        this.timerElement = timerEl;
        this.timerSecondsEl = document.getElementById('timer-seconds');
        this.timerProgressEl = timerEl.querySelector('.timer-progress');
    }
    
    startTimer() {
        if (this.isActive) return;
        
        this.isActive = true;
        this.currentTime = this.timeLimit;
        this.timerElement.classList.remove('hidden');
        this.updateDisplay();
        
        this.timerInterval = setInterval(() => {
            this.currentTime--;
            this.updateDisplay();
            
            if (this.currentTime <= 0) {
                this.timeUp();
            }
        }, 1000);
    }
    
    stopTimer() {
        if (!this.isActive) return;
        
        this.isActive = false;
        clearInterval(this.timerInterval);
        this.timerElement.classList.add('hidden');
    }
    
    resetTimer() {
        this.stopTimer();
        this.currentTime = this.timeLimit;
        this.updateDisplay();
    }
    
    updateDisplay() {
        this.timerSecondsEl.textContent = this.currentTime;
        
        // Actualizar el círculo de progreso
        const percentage = (this.currentTime / this.timeLimit) * 100;
        const circumference = 2 * Math.PI * 45; // radio = 45
        const offset = circumference - (percentage / 100) * circumference;
        
        this.timerProgressEl.style.strokeDasharray = circumference;
        this.timerProgressEl.style.strokeDashoffset = offset;
        
        // Cambiar color según el tiempo restante
        if (this.currentTime <= 2) {
            this.timerProgressEl.style.stroke = '#ff4444';
            this.timerElement.classList.add('timer-critical');
        } else if (this.currentTime <= 4) {
            this.timerProgressEl.style.stroke = '#ffaa00';
            this.timerElement.classList.remove('timer-critical');
        } else {
            this.timerProgressEl.style.stroke = '#4CAF50';
            this.timerElement.classList.remove('timer-critical');
        }
    }
    
    timeUp() {
        this.stopTimer();
        
        // Si es el turno del jugador y no ha jugado, jugar carta aleatoria
        if (this.game.currentTurn === 'player' && !this.game.playedCards.player) {
            this.game.showMessage('¡Tiempo agotado! Se jugará una carta aleatoria.');
            
            setTimeout(() => {
                this.game.hideMessage();
                // Jugar carta aleatoria
                const randomIndex = Math.floor(Math.random() * this.game.playerHand.length);
                this.game.playCard(randomIndex);
            }, 1500);
        }
    }
    
    pauseTimer() {
        if (this.isActive) {
            clearInterval(this.timerInterval);
        }
    }
    
    resumeTimer() {
        if (this.isActive && this.currentTime > 0) {
            this.timerInterval = setInterval(() => {
                this.currentTime--;
                this.updateDisplay();
                
                if (this.currentTime <= 0) {
                    this.timeUp();
                }
            }, 1000);
        }
    }
}