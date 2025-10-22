// Sistema de áudio para o jogo
class AudioManager {
    constructor() {
        this.sounds = {};
        this.audioContext = null;
        this.masterGain = null;
        this.initialized = false;
    }

    init() {
        try {
            // Criar contexto de áudio
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.gain.value = 0.5; // Volume principal
            this.masterGain.connect(this.audioContext.destination);
            this.initialized = true;
            console.log('Sistema de áudio inicializado com sucesso');
        } catch (error) {
            console.error('Erro ao inicializar sistema de áudio:', error);
        }
    }

    // Criar sons sintetizados
    createSounds() {
        if (!this.initialized) {
            this.init();
        }

        // Tiro do jogador
        this.sounds.shoot = {
            play: () => this.playShootSound()
        };

        // Tiro do inimigo
        this.sounds.enemyShoot = {
            play: () => this.playEnemyShootSound()
        };

        // Jogador atingido
        this.sounds.playerHit = {
            play: () => this.playPlayerHitSound()
        };

        // Inimigo destruído
        this.sounds.enemyDestroyed = {
            play: () => this.playEnemyDestroyedSound()
        };

        // Game over
        this.sounds.gameOver = {
            play: () => this.playGameOverSound()
        };

        // Música de fundo
        this.sounds.background = {
            play: () => this.playBackgroundMusic(),
            stop: () => this.stopBackgroundMusic()
        };
    }

    // Métodos para tocar sons específicos
    playShootSound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(880, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(110, this.audioContext.currentTime + 0.2);
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.2);
    }

    playEnemyShootSound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(220, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(440, this.audioContext.currentTime + 0.3);
        
        gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }

    playPlayerHitSound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(110, this.audioContext.currentTime + 0.5);
        
        gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.5);
    }

    playEnemyDestroyedSound() {
        // Explosão
        const noise = this.createNoise(0.3);
        const gainNode = this.audioContext.createGain();
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        
        noise.connect(gainNode);
        gainNode.connect(this.masterGain);
    }

    playGameOverSound() {
        // Sequência de notas descendentes
        const notes = [880, 784, 659, 587, 523, 440, 392, 330];
        const duration = 0.2;
        
        notes.forEach((freq, index) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.type = 'sine';
            oscillator.frequency.value = freq;
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime + index * duration);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + (index + 1) * duration);
            
            oscillator.connect(gainNode);
            gainNode.connect(this.masterGain);
            
            oscillator.start(this.audioContext.currentTime + index * duration);
            oscillator.stop(this.audioContext.currentTime + (index + 1) * duration);
        });
    }

    // Música de fundo usando padrões repetitivos
    playBackgroundMusic() {
        if (this.backgroundMusicInterval) {
            clearInterval(this.backgroundMusicInterval);
        }
        
        const bassline = [262, 262, 196, 196, 220, 220, 196, 196];
        const melody = [523, 587, 659, 698, 784, 698, 659, 587];
        let index = 0;
        
        this.backgroundMusicInterval = setInterval(() => {
            // Tocar nota do baixo
            this.playNote('triangle', bassline[index % bassline.length], 0.1, 0.5);
            
            // Tocar nota da melodia
            if (index % 2 === 0) {
                this.playNote('sine', melody[index % melody.length], 0.1, 0.3);
            }
            
            index++;
        }, 250);
    }

    stopBackgroundMusic() {
        if (this.backgroundMusicInterval) {
            clearInterval(this.backgroundMusicInterval);
            this.backgroundMusicInterval = null;
        }
    }

    // Utilitários para criar sons
    playNote(type, frequency, duration, volume) {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    createNoise(duration) {
        const bufferSize = this.audioContext.sampleRate * duration;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const noise = this.audioContext.createBufferSource();
        noise.buffer = buffer;
        noise.start();
        noise.stop(this.audioContext.currentTime + duration);
        
        return noise;
    }

    // Ajustar volume principal
    setVolume(value) {
        if (this.masterGain) {
            this.masterGain.gain.value = value;
        }
    }
}

// Exportar o gerenciador de áudio
const audioManager = new AudioManager();