class StartAnimation {
    constructor(game) {
        this.game = game;
        this.animationSpeed = 300; // ms entre cada carta
        this.cardFlySpeed = 600; // ms para que vuele cada carta
    }

    // Animación principal del inicio del juego
    async animateGameStart() {
        // Limpiar las manos antes de empezar
        this.game.playerHandEl.innerHTML = '';
        this.game.aiHandEl.innerHTML = '';
        
        // Mostrar mensaje de inicio
        this.game.showMessage('Repartiendo cartas...');
        
        // Esperar un momento
        await this.delay(1000);
        
        // Ocultar mensaje
        this.game.hideMessage();
        
        // Animar el reparto de cartas
        await this.animateCardDealing();
        
        // Animar la carta de triunfo
        await this.animateTrumpCard();
        
        // Actualizar el resto de la interfaz
        this.game.updateScores();
        this.game.updateDeckCount();
        this.game.updatePlayedCards();
        this.game.checkExchangeButton();
    }

    // Animar el reparto de cartas
    async animateCardDealing() {
        const totalCards = 5;
        
        for (let i = 0; i < totalCards; i++) {
            // Carta para el jugador
            await this.dealCardToPlayer(i);
            await this.delay(this.animationSpeed);
            
            // Carta para la IA
            await this.dealCardToAI(i);
            await this.delay(this.animationSpeed);
        }
    }

    // Repartir carta al jugador con animación
    async dealCardToPlayer(index) {
        const card = this.game.playerHand[index];
        const cardEl = this.game.createCardElement(card, true);
        
        // Configurar eventos de clic
        if (this.game.currentTurn === 'player') {
            cardEl.addEventListener('click', () => this.game.playCard(index));
            cardEl.style.cursor = 'pointer';
        }
        
        // Posición inicial (desde el mazo)
        cardEl.style.position = 'absolute';
        cardEl.style.top = '50%';
        cardEl.style.left = '50%';
        cardEl.style.transform = 'translate(-50%, -50%) scale(0.8)';
        cardEl.style.opacity = '0';
        cardEl.style.zIndex = '1000';
        cardEl.style.transition = `all ${this.cardFlySpeed}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
        
        // Añadir al DOM temporalmente
        document.body.appendChild(cardEl);
        
        // Forzar reflow
        cardEl.offsetHeight;
        
        // Animar hacia la posición final
        const targetRect = this.game.playerHandEl.getBoundingClientRect();
        const cardWidth = 80;
        const gap = 10;
        const startX = targetRect.left + (index * (cardWidth + gap)) + (cardWidth / 2);
        const startY = targetRect.top + 60;
        
        cardEl.style.top = startY + 'px';
        cardEl.style.left = startX + 'px';
        cardEl.style.transform = 'translate(-50%, -50%) scale(1)';
        cardEl.style.opacity = '1';
        
        // Esperar a que termine la animación
        await this.delay(this.cardFlySpeed);
        
        // Remover del DOM temporal y añadir a la mano
        document.body.removeChild(cardEl);
        
        // Crear la carta final en su posición
        const finalCardEl = this.game.createCardElement(card, true);
        if (this.game.currentTurn === 'player') {
            finalCardEl.addEventListener('click', () => this.game.playCard(index));
            finalCardEl.style.cursor = 'pointer';
        }
        
        // Animación de entrada suave
        finalCardEl.style.opacity = '0';
        finalCardEl.style.transform = 'translateY(20px)';
        finalCardEl.style.transition = 'all 0.3s ease';
        
        this.game.playerHandEl.appendChild(finalCardEl);
        
        // Forzar reflow y animar
        finalCardEl.offsetHeight;
        finalCardEl.style.opacity = '1';
        finalCardEl.style.transform = 'translateY(0)';
    }

    // Repartir carta a la IA con animación
    async dealCardToAI(index) {
        const cardEl = this.game.createCardElement(null, false);
        
        // Posición inicial (desde el mazo)
        cardEl.style.position = 'absolute';
        cardEl.style.top = '50%';
        cardEl.style.left = '50%';
        cardEl.style.transform = 'translate(-50%, -50%) scale(0.8)';
        cardEl.style.opacity = '0';
        cardEl.style.zIndex = '1000';
        cardEl.style.transition = `all ${this.cardFlySpeed}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
        
        // Añadir al DOM temporalmente
        document.body.appendChild(cardEl);
        
        // Forzar reflow
        cardEl.offsetHeight;
        
        // Animar hacia la posición final
        const targetRect = this.game.aiHandEl.getBoundingClientRect();
        const cardWidth = 80;
        const gap = 10;
        const startX = targetRect.left + (index * (cardWidth + gap)) + (cardWidth / 2);
        const startY = targetRect.top + 60;
        
        cardEl.style.top = startY + 'px';
        cardEl.style.left = startX + 'px';
        cardEl.style.transform = 'translate(-50%, -50%) scale(1)';
        cardEl.style.opacity = '1';
        
        // Esperar a que termine la animación
        await this.delay(this.cardFlySpeed);
        
        // Remover del DOM temporal y añadir a la mano
        document.body.removeChild(cardEl);
        
        // Crear la carta final en su posición
        const finalCardEl = this.game.createCardElement(null, false);
        
        // Animación de entrada suave
        finalCardEl.style.opacity = '0';
        finalCardEl.style.transform = 'translateY(-20px)';
        finalCardEl.style.transition = 'all 0.3s ease';
        
        this.game.aiHandEl.appendChild(finalCardEl);
        
        // Forzar reflow y animar
        finalCardEl.offsetHeight;
        finalCardEl.style.opacity = '1';
        finalCardEl.style.transform = 'translateY(0)';
    }

    // Animar la carta de triunfo
    async animateTrumpCard() {
        if (!this.game.trumpCard) return;
        
        const cardEl = this.game.createCardElement(this.game.trumpCard, true);
        
        // Posición inicial (desde el mazo)
        cardEl.style.position = 'absolute';
        cardEl.style.top = '50%';
        cardEl.style.left = '50%';
        cardEl.style.transform = 'translate(-50%, -50%) scale(0.8) rotateY(180deg)';
        cardEl.style.opacity = '0';
        cardEl.style.zIndex = '1000';
        cardEl.style.transition = `all ${this.cardFlySpeed}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
        
        // Añadir al DOM temporalmente
        document.body.appendChild(cardEl);
        
        // Forzar reflow
        cardEl.offsetHeight;
        
        // Animar hacia la posición final con flip
        const targetRect = this.game.trumpCardEl.getBoundingClientRect();
        const centerX = targetRect.left + (targetRect.width / 2);
        const centerY = targetRect.top + (targetRect.height / 2);
        
        cardEl.style.top = centerY + 'px';
        cardEl.style.left = centerX + 'px';
        cardEl.style.transform = 'translate(-50%, -50%) scale(1) rotateY(0deg)';
        cardEl.style.opacity = '1';
        
        // Esperar a que termine la animación
        await this.delay(this.cardFlySpeed);
        
        // Remover del DOM temporal
        document.body.removeChild(cardEl);
        
        // Actualizar la carta de triunfo normalmente
        this.game.updateTrumpCard();
        
        // Animar el texto del palo que manda
        this.game.trumpSuitEl.style.opacity = '0';
        this.game.trumpSuitEl.style.transform = 'translateY(10px)';
        this.game.trumpSuitEl.style.transition = 'all 0.5s ease';
        
        await this.delay(200);
        
        this.game.trumpSuitEl.style.opacity = '1';
        this.game.trumpSuitEl.style.transform = 'translateY(0)';
    }

    // Función auxiliar para delays
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Animación para cuando se juega una carta
    async animatePlayCard(cardElement, isPlayer = true) {
        const targetSlot = isPlayer ? 
            this.game.playerPlayedCardEl : 
            this.game.aiPlayedCardEl;
        
        const targetRect = targetSlot.getBoundingClientRect();
        const cardRect = cardElement.getBoundingClientRect();
        
        // Crear una copia de la carta para animar
        const animatedCard = cardElement.cloneNode(true);
        animatedCard.style.position = 'fixed';
        animatedCard.style.top = cardRect.top + 'px';
        animatedCard.style.left = cardRect.left + 'px';
        animatedCard.style.width = cardRect.width + 'px';
        animatedCard.style.height = cardRect.height + 'px';
        animatedCard.style.zIndex = '1000';
        animatedCard.style.transition = 'all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        animatedCard.style.pointerEvents = 'none';
        
        document.body.appendChild(animatedCard);
        
        // Ocultar la carta original
        cardElement.style.opacity = '0';
        
        // Forzar reflow
        animatedCard.offsetHeight;
        
        // Animar hacia el centro
        const centerX = targetRect.left + (targetRect.width / 2) - (cardRect.width / 2);
        const centerY = targetRect.top + (targetRect.height / 2) - (cardRect.height / 2);
        
        animatedCard.style.top = centerY + 'px';
        animatedCard.style.left = centerX + 'px';
        animatedCard.style.transform = 'scale(1.1)';
        
        // Esperar a que termine la animación
        await this.delay(600);
        
        // Limpiar
        document.body.removeChild(animatedCard);
        
        return true;
    }
}