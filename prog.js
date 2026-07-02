$(document).ready(function() {

// ============================================================
//  CLASE: SISTEMA DE SONIDO
// ============================================================
class SoundSystem {
    constructor() {
        this.audioContext = null;
        this.initialized = false;
        this.enabled = true;
    }

    init() {
        if (this.initialized) return;
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
            console.log('🎵 SoundSystem inicializado');
        } catch (e) {
            console.warn('⚠️ Error al inicializar audio:', e);
        }
    }

    playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.enabled || !this.initialized) return;
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            oscillator.type = type;
            oscillator.frequency.value = frequency;
            gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (e) { /* Silenciar error */ }
    }

    jump() {
        this.playTone(500, 0.12, 'sine', 0.25);
        setTimeout(() => this.playTone(700, 0.08, 'sine', 0.2), 80);
    }

    score() {
        this.playTone(800, 0.08, 'sine', 0.2);
        setTimeout(() => this.playTone(1000, 0.08, 'sine', 0.15), 70);
    }

    speedUp() {
        this.playTone(600, 0.08, 'square', 0.15);
        setTimeout(() => this.playTone(900, 0.08, 'square', 0.15), 80);
    }

    gameOver() {
        this.playTone(400, 0.25, 'sawtooth', 0.2);
        setTimeout(() => this.playTone(300, 0.25, 'sawtooth', 0.2), 200);
        setTimeout(() => this.playTone(200, 0.35, 'sawtooth', 0.15), 400);
    }

    record() {
        const notes = [523, 587, 659, 784, 880, 988, 1047];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.12, 'sine', 0.2), i * 80);
        });
    }

    reset() {
        this.playTone(440, 0.08, 'sine', 0.2);
        setTimeout(() => this.playTone(550, 0.08, 'sine', 0.2), 120);
        setTimeout(() => this.playTone(660, 0.12, 'sine', 0.2), 240);
    }

    combo() {
        this.playTone(1000, 0.06, 'sine', 0.15);
        setTimeout(() => this.playTone(1200, 0.06, 'sine', 0.15), 60);
        setTimeout(() => this.playTone(1400, 0.08, 'sine', 0.15), 120);
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}


// ============================================================
//  CLASE: SISTEMA DE PARTÍCULAS
// ============================================================
class ParticleSystem {
    constructor($container) {
        this.$container = $container;
        this.colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FF9FF3', '#FECA57'];
    }

    emit(x, y, count = 10) {
        for (let i = 0; i < count; i++) {
            const $particle = $('<div>').addClass('particle');
            const angle = Math.random() * Math.PI * 2;
            const distance = 30 + Math.random() * 50;
            const color = this.colors[Math.floor(Math.random() * this.colors.length)];
            
            $particle.css({
                left: x + 'px',
                bottom: y + 'px',
                '--tx': Math.cos(angle) * distance + 'px',
                '--ty': Math.sin(angle) * distance + 'px',
                background: color,
                width: (4 + Math.random() * 6) + 'px',
                height: (4 + Math.random() * 6) + 'px'
            });
            
            this.$container.append($particle);
            setTimeout(() => $particle.remove(), 800);
        }
    }

    emitJump(x, y) {
        this.emit(x, y, 12);
    }

    emitScore(x, y) {
        this.emit(x, y, 6);
    }

    emitGameOver(x, y) {
        this.emit(x, y, 20);
    }
}


// ============================================================
//  CLASE: JUGADOR
// ============================================================
class Player {
    constructor($element) {
        this.$element = $element;
        this.isJumping = false;
        this.isInvincible = false;
        this.jumpCount = 0;
        this.position = { x: 50, y: 12 };
    }

    jump() {
        if (this.isJumping) return false;
        this.isJumping = true;
        this.jumpCount++;
        this.$element.addClass('jump');
        
        setTimeout(() => {
            this.$element.removeClass('jump');
            this.isJumping = false;
        }, 600);
        
        return true;
    }

    getBottom() {
        return parseInt(this.$element.css('bottom')) || 12;
    }

    getLeft() {
        return parseInt(this.$element.css('left')) || 50;
    }

    getHeight() {
        return this.$element.height() || 60;
    }

    setInvincible(duration = 1000) {
        this.isInvincible = true;
        this.$element.addClass('invencible');
        setTimeout(() => {
            this.isInvincible = false;
            this.$element.removeClass('invencible');
        }, duration);
    }

    reset() {
        this.isJumping = false;
        this.isInvincible = false;
        this.jumpCount = 0;
        this.$element.removeClass('jump invencible');
        this.$element.css('bottom', '12px');
    }
}


// ============================================================
//  CLASE: OBSTÁCULO
// ============================================================
class Obstacle {
    constructor($element) {
        this.$element = $element;
        this.speed = 2.5;
        this.baseSpeed = 2.5;
    }

    getLeft() {
        return parseInt(this.$element.css('left')) || 0;
    }

    getWidth() {
        return this.$element.width() || 35;
    }

    setSpeed(speed) {
        this.speed = Math.min(speed, 4);
        const duration = Math.max(this.baseSpeed / this.speed, 0.7);
        this.$element.css('animation-duration', duration + 's');
        
        // Actualizar clase de velocidad
        this.$element.removeClass('obstacle-fast obstacle-medium');
        if (this.speed >= 3.5) {
            this.$element.addClass('obstacle-fast');
        } else if (this.speed >= 2.5) {
            this.$element.addClass('obstacle-medium');
        }
    }

    reset() {
        this.speed = this.baseSpeed;
        this.$element.css({
            'animation': 'none',
            'display': 'block'
        });
        // Forzar reflow
        void this.$element[0].offsetWidth;
        this.$element.css({
            'animation': `moveObstacle ${this.baseSpeed}s linear infinite`,
            'display': 'block'
        });
        this.$element.removeClass('obstacle-fast obstacle-medium');
    }

    stop() {
        this.$element.css({
            'animation': 'none',
            'display': 'none'
        });
    }

    isVisible() {
        return this.$element.css('display') !== 'none';
    }
}


// ============================================================
//  CLASE: GAME (CONTROLADOR PRINCIPAL)
// ============================================================
class Game {
    constructor() {
        // Elementos DOM
        this.$player = $('#dibujo');
        this.$obstacle = $('#piedra');
        this.$status = $('#status');
        this.$puntuacion = $('#puntuacion');
        this.$record = $('#record');
        this.$nivel = $('#nivel');
        this.$saltosTotales = $('#saltosTotales');
        this.$tiempoJuego = $('#tiempoJuego');
        this.$gameArea = $('#gameArea');
        this.$btnSaltar = $('#btnSaltar');
        this.$btnReiniciar = $('#btnReiniciar');
        this.$btnPausa = $('#btnPausa');
        this.$btnSonido = $('#btnSonido');
        this.$comboIndicator = $('#indicadorCombo');
        this.$bonusMessage = $('#mensajeBonus');

        // Componentes
        this.sound = new SoundSystem();
        this.particles = new ParticleSystem(this.$gameArea);
        this.player = new Player(this.$player);
        this.obstacle = new Obstacle(this.$obstacle);

        // Estado del juego
        this.score = 0;
        this.record = parseInt(localStorage.getItem('recordSaltoPOO')) || 0;
        this.level = 1;
        this.combo = 0;
        this.maxCombo = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.isGameOver = false;
        this.timer = 0;
        this.animationId = null;
        this.scoreInterval = null;
        this.timerInterval = null;
        this.lastSpeedUp = 0;

        // Configuración
        this.SCORE_INTERVAL = 100; // ms
        this.LEVEL_UP_SCORE = 30;
        this.MAX_SPEED = 4;
        this.COMBO_TIMEOUT = 2000; // ms

        // Inicializar
        this.$record.text(this.record);
        this.setupEvents();
        this.start();
    }

    // ========== CONFIGURACIÓN DE EVENTOS ==========
    setupEvents() {
        // Tecla espacio
        $(document).on('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.isPaused) return;
                this.sound.init();
                this.jump();
            }
        });

        // Botón saltar
        this.$btnSaltar.on('click', () => {
            if (this.isPaused) return;
            this.sound.init();
            this.jump();
        });

        // Click en área de juego
        this.$gameArea.on('click', () => {
            if (this.isPaused) return;
            this.sound.init();
            this.jump();
        });

        // Botón reiniciar
        this.$btnReiniciar.on('click', () => {
            this.sound.init();
            this.reset();
        });

        // Botón pausa
        this.$btnPausa.on('click', () => {
            this.togglePause();
        });

        // Botón sonido
        this.$btnSonido.on('click', () => {
            const enabled = this.sound.toggle();
            this.$btnSonido.text(enabled ? '🔊' : '🔇');
            this.$btnSonido.toggleClass('muted', !enabled);
        });

        // Inicializar sonido al primer clic
        $(document).one('click', () => {
            this.sound.init();
        });
    }

    // ========== MÉTODOS DEL JUEGO ==========
    
    start() {
        this.isRunning = true;
        this.isGameOver = false;
        this.isPaused = false;
        this.score = 0;
        this.combo = 0;
        this.timer = 0;
        this.level = 1;
        this.lastSpeedUp = 0;
        
        this.$puntuacion.text('0');
        this.$nivel.text('1');
        this.$saltosTotales.text('0');
        this.$tiempoJuego.text('0s');
        this.$status.text('Presiona Espacio para saltar').removeClass('game-over pausado');
        this.$gameArea.removeClass('game-over pausado');
        this.$btnPausa.text('⏸️ Pausa');
        this.$btnSaltar.prop('disabled', false);
        this.$comboIndicator.removeClass('active bonus').text('🔥 Combo x1');
        
        this.player.reset();
        this.obstacle.reset();
        
        if (this.scoreInterval) clearInterval(this.scoreInterval);
        if (this.timerInterval) clearInterval(this.timerInterval);
        
        this.scoreInterval = setInterval(() => this.updateScore(), this.SCORE_INTERVAL);
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.$tiempoJuego.text(this.timer + 's');
        }, 1000);
        
        this.gameLoop();
    }

    reset() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.sound.reset();
        this.start();
    }

    togglePause() {
        if (this.isGameOver) return;
        this.isPaused = !this.isPaused;
        this.$gameArea.toggleClass('pausado', this.isPaused);
        this.$status.toggleClass('pausado', this.isPaused);
        this.$btnPausa.text(this.isPaused ? '▶️ Reanudar' : '⏸️ Pausa');
        this.$status.text(this.isPaused ? '⏸️ Juego en pausa' : 'Presiona Espacio para saltar');
        
        if (!this.isPaused) {
            this.gameLoop();
        }
    }

    jump() {
        if (this.isGameOver || this.isPaused) return;
        
        if (this.player.jump()) {
            // Sonido de salto
            this.sound.jump();
            
            // Partículas
            const x = this.player.getLeft() + 30;
            const y = this.player.getBottom() + 30;
            this.particles.emitJump(x, y);
            
            // Actualizar contador de saltos
            this.$saltosTotales.text(this.player.jumpCount);
        }
    }

    updateScore() {
        if (this.isGameOver || this.isPaused) return;
        
        this.score++;
        this.$puntuacion.text(this.score);
        
        // Combo
        this.combo++;
        this.updateCombo();
        
        // Nivel
        const newLevel = Math.floor(this.score / this.LEVEL_UP_SCORE) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            this.$nivel.text(this.level);
            this.sound.score();
            this.showBonus('⬆ NIVEL ' + this.level + '!');
            this.particles.emitScore(300, 100);
        }
        
        // Aumentar velocidad cada 20 puntos
        if (this.score - this.lastSpeedUp >= 20 && this.score > 0) {
            this.lastSpeedUp = this.score;
            const newSpeed = 2.5 + (this.score / 20) * 0.2;
            this.obstacle.setSpeed(Math.min(newSpeed, this.MAX_SPEED));
            this.sound.speedUp();
            this.showBonus('⚡ Velocidad +');
        }
    }

    updateCombo() {
        const comboText = this.combo > 1 ? `🔥 Combo x${this.combo}` : '🔥 Combo x1';
        this.$comboIndicator.text(comboText);
        this.$comboIndicator.addClass('active');
        
        // Efecto bonus en combo alto
        if (this.combo > 0 && this.combo % 10 === 0) {
            this.$comboIndicator.addClass('bonus');
            this.sound.combo();
            this.showBonus(`💥 ${this.combo}x COMBO!`);
            setTimeout(() => this.$comboIndicator.removeClass('bonus'), 500);
        }
    }

    showBonus(text) {
        this.$bonusMessage.text(text);
        this.$bonusMessage.removeClass('show');
        // Forzar reflow
        void this.$bonusMessage[0].offsetWidth;
        this.$bonusMessage.addClass('show');
        setTimeout(() => this.$bonusMessage.removeClass('show'), 1000);
    }

    gameLoop() {
        if (this.isPaused) return;
        this.checkCollision();
        this.animationId = requestAnimationFrame(() => this.gameLoop());
    }

    checkCollision() {
        if (this.isGameOver || this.isPaused) return;
        
        const playerBottom = this.player.getBottom();
        const obstacleLeft = this.obstacle.getLeft();
        
        // Detección de colisión mejorada
        const playerWidth = 40;
        const obstacleWidth = this.obstacle.getWidth();
        const playerHeight = 60;
        
        const playerLeft = this.player.getLeft();
        const obstacleRight = obstacleLeft + obstacleWidth;
        
        const hitboxPadding = 8;
        const colisionX = obstacleLeft < playerLeft + playerWidth - hitboxPadding && 
                         obstacleRight > playerLeft + hitboxPadding;
        const colisionY = playerBottom <= 45;
        
        if (colisionX && colisionY && this.obstacle.isVisible()) {
            this.gameOver();
        }
    }

    gameOver() {
        this.isGameOver = true;
        this.isRunning = false;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        if (this.scoreInterval) {
            clearInterval(this.scoreInterval);
        }
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        // Sonido y efectos
        this.sound.gameOver();
        this.obstacle.stop();
        this.$gameArea.addClass('game-over');
        this.$status.addClass('game-over');
        this.$btnSaltar.prop('disabled', true);
        
        // Partículas de game over
        this.particles.emitGameOver(300, 50);
        
        // Comprobar récord
        if (this.score > this.record) {
            this.record = this.score;
            localStorage.setItem('recordSaltoPOO', this.record.toString());
            this.$record.text(this.record);
            this.sound.record();
            this.$status.html(`🏆 ¡NUEVO RÉCORD! ${this.score} puntos 🏆<br>📊 Combo máximo: ${this.combo}x`);
        } else {
            this.$status.html(`💥 <strong>¡Game Over!</strong><br>Puntuación: ${this.score} puntos | Combo: ${this.combo}x<br>🔄 Presiona "Reiniciar"`);
        }
        
        // Ocultar combo
        this.$comboIndicator.removeClass('active');
    }

    // ========== MÉTODO ESTÁTICO PARA INICIO RÁPIDO ==========
    static create() {
        return new Game();
    }
}


// ============================================================
//  INICIALIZACIÓN DEL JUEGO
// ============================================================
const game = Game.create();

console.log('🎮 ¡Juego POO iniciado!');
console.log('📊 Clases: SoundSystem, ParticleSystem, Player, Obstacle, Game');

});