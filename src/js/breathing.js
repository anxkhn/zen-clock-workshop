import { storage } from './storage.js';
import {
    APP_CONFIG,
    BREATHING_PHASES,
    clamp,
    EventEmitter,
    formatTime,
    isValidPattern,
} from './utils.js';

export class BreathingExercise extends EventEmitter {
    constructor() {
        super();
        this.phase = BREATHING_PHASES.READY;
        this.count = 0;
        this.cycleCount = 0;
        this.totalSeconds = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.intervalId = null;
        this.pattern = { inhale: 4, hold: 7, exhale: 8 };
        this.elements = {};
        this.audioContext = null;
    }

    init() {
        this.cacheElements();
        this.loadSettings();
        this.loadStats();
        this.bindEvents();
        this.updateDisplay();
    }

    cacheElements() {
        this.elements = {
            circle: document.querySelector('.breathing-circle'),
            text: document.querySelector('.breathing-text'),
            count: document.querySelector('.breathing-count'),
            startBtn: document.querySelector('.breathing-controls .start-btn'),
            pauseBtn: document.querySelector('.breathing-controls .pause-btn'),
            resetBtn: document.querySelector('.breathing-controls .reset-btn'),
            patternSelect: document.getElementById('pattern-select'),
            customInputs: document.querySelector('.custom-pattern-inputs'),
            inhaleInput: document.getElementById('inhale-input'),
            holdInput: document.getElementById('hold-input'),
            exhaleInput: document.getElementById('exhale-input'),
            cycleDisplay: document.getElementById('cycle-count'),
            totalTimeDisplay: document.getElementById('total-time'),
        };
    }

    loadSettings() {
        const settings = storage.getSettings();
        const patternName = settings.breathingPattern || '4-7-8';

        if (patternName === 'custom' && settings.customPattern) {
            this.setCustomPattern(settings.customPattern);
        } else if (APP_CONFIG.breathingPatterns[patternName]) {
            this.pattern = { ...APP_CONFIG.breathingPatterns[patternName] };
        }

        if (this.elements.patternSelect) {
            this.elements.patternSelect.value = patternName;
        }

        this.updateCustomInputs();
    }

    loadStats() {
        const stats = storage.getBreathingStats();
        this.cycleCount = stats.totalCycles || 0;
        this.totalSeconds = stats.totalSeconds || 0;
        this.updateStats();
    }

    setPattern(patternName) {
        if (patternName === 'custom') {
            this.updateCustomPattern();
        } else if (APP_CONFIG.breathingPatterns[patternName]) {
            this.pattern = { ...APP_CONFIG.breathingPatterns[patternName] };
        }
        this.updateDisplay();
        this.emit('patternChange', this.pattern);
    }

    setCustomPattern(pattern) {
        if (!isValidPattern(pattern.inhale, pattern.hold, pattern.exhale)) {
            console.error('Invalid pattern values');
            return false;
        }

        this.pattern = {
            inhale: clamp(pattern.inhale, 1, 30),
            hold: clamp(pattern.hold, 0, 30),
            exhale: clamp(pattern.exhale, 1, 30),
        };

        this.updateDisplay();
        this.emit('patternChange', this.pattern);
        return true;
    }

    updateCustomPattern() {
        const inhale = parseInt(this.elements.inhaleInput?.value, 10) || 4;
        const hold = parseInt(this.elements.holdInput?.value, 10) || 7;
        const exhale = parseInt(this.elements.exhaleInput?.value, 10) || 8;

        this.setCustomPattern({ inhale, hold, exhale });
    }

    updateCustomInputs() {
        const isCustom = this.elements.patternSelect?.value === 'custom';

        if (this.elements.customInputs) {
            this.elements.customInputs.classList.toggle('hidden', !isCustom);
        }

        if (isCustom) {
            if (this.elements.inhaleInput) this.elements.inhaleInput.value = this.pattern.inhale;
            if (this.elements.holdInput) this.elements.holdInput.value = this.pattern.hold;
            if (this.elements.exhaleInput) this.elements.exhaleInput.value = this.pattern.exhale;
        }
    }

    start() {
        if (this.isRunning && !this.isPaused) return;

        this.isRunning = true;
        this.isPaused = false;

        this.updateButtonStates();

        if (this.phase === BREATHING_PHASES.READY) {
            this.phase = BREATHING_PHASES.INHALE;
            this.count = this.pattern.inhale;
        }

        this.runTimer();
        this.emit('start');
    }

    pause() {
        if (!this.isRunning || this.isPaused) return;

        this.isPaused = true;
        this.stopTimer();
        this.updateButtonStates();
        this.emit('pause');
    }

    reset() {
        this.stopTimer();
        this.isRunning = false;
        this.isPaused = false;
        this.phase = BREATHING_PHASES.READY;
        this.count = 0;
        this.updateDisplay();
        this.updateButtonStates();
        this.emit('reset');
    }

    runTimer() {
        this.stopTimer();

        this.intervalId = setInterval(() => {
            this.tick();
        }, 1000);

        this.tick();
    }

    tick() {
        if (this.count > 0) {
            this.count--;
            this.totalSeconds++;
            this.updateDisplay();
        }

        if (this.count <= 0) {
            this.nextPhase();
        }

        this.updateStats();
    }

    nextPhase() {
        switch (this.phase) {
            case BREATHING_PHASES.INHALE:
                if (this.pattern.hold > 0) {
                    this.phase = BREATHING_PHASES.HOLD;
                    this.count = this.pattern.hold;
                } else {
                    this.phase = BREATHING_PHASES.EXHALE;
                    this.count = this.pattern.exhale;
                }
                break;

            case BREATHING_PHASES.HOLD:
                this.phase = BREATHING_PHASES.EXHALE;
                this.count = this.pattern.exhale;
                break;

            case BREATHING_PHASES.EXHALE:
                this.cycleCount++;
                this.saveStats();
                this.phase = BREATHING_PHASES.INHALE;
                this.count = this.pattern.inhale;
                this.playNotification();
                this.emit('cycleComplete', this.cycleCount);
                break;
        }

        this.updateDisplay();
    }

    stopTimer() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    updateDisplay() {
        if (this.elements.circle) {
            this.elements.circle.classList.remove('inhale', 'exhale', 'hold');

            if (this.isRunning && this.phase !== BREATHING_PHASES.READY) {
                this.elements.circle.classList.add(this.phase);
            }
        }

        if (this.elements.text) {
            const phaseText = {
                [BREATHING_PHASES.READY]: 'Ready',
                [BREATHING_PHASES.INHALE]: 'Inhale',
                [BREATHING_PHASES.HOLD]: 'Hold',
                [BREATHING_PHASES.EXHALE]: 'Exhale',
            };
            this.elements.text.textContent = phaseText[this.phase] || 'Ready';
        }

        if (this.elements.count) {
            this.elements.count.textContent = this.isRunning ? this.count : '';
        }
    }

    updateStats() {
        if (this.elements.cycleDisplay) {
            this.elements.cycleDisplay.textContent = this.cycleCount;
        }

        if (this.elements.totalTimeDisplay) {
            this.elements.totalTimeDisplay.textContent = formatTime(this.totalSeconds);
        }
    }

    updateButtonStates() {
        if (this.elements.startBtn) {
            this.elements.startBtn.disabled = this.isRunning && !this.isPaused;
            this.elements.startBtn.textContent = this.isPaused ? 'Resume' : 'Start';
        }

        if (this.elements.pauseBtn) {
            this.elements.pauseBtn.disabled = !this.isRunning || this.isPaused;
        }
    }

    saveStats() {
        const stats = storage.getBreathingStats();
        stats.totalCycles = (stats.totalCycles || 0) + 1;
        stats.totalSeconds = (stats.totalSeconds || 0) + this.getTotalCycleDuration();
        storage.saveBreathingStats(stats);
    }

    getTotalCycleDuration() {
        return this.pattern.inhale + this.pattern.hold + this.pattern.exhale;
    }

    playNotification() {
        const settings = storage.getSettings();
        if (!settings.soundEnabled) return;

        try {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }

            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.frequency.value = 440;
            oscillator.type = 'sine';

            const volume = (settings.volume || 50) / 100;
            gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + 0.3);
        } catch (error) {
            console.error('Error playing notification:', error);
        }
    }

    bindEvents() {
        if (this.elements.startBtn) {
            this.elements.startBtn.addEventListener('click', () => this.start());
        }

        if (this.elements.pauseBtn) {
            this.elements.pauseBtn.addEventListener('click', () => this.pause());
        }

        if (this.elements.resetBtn) {
            this.elements.resetBtn.addEventListener('click', () => this.reset());
        }

        if (this.elements.patternSelect) {
            this.elements.patternSelect.addEventListener('change', (e) => {
                this.setPattern(e.target.value);
                this.updateCustomInputs();

                const settings = storage.getSettings();
                settings.breathingPattern = e.target.value;
                if (e.target.value === 'custom') {
                    settings.customPattern = this.pattern;
                }
                storage.saveSettings(settings);
            });
        }

        const customInputs = [
            this.elements.inhaleInput,
            this.elements.holdInput,
            this.elements.exhaleInput,
        ];

        customInputs.forEach((input) => {
            if (input) {
                input.addEventListener('change', () => {
                    this.updateCustomPattern();

                    const settings = storage.getSettings();
                    settings.customPattern = this.pattern;
                    storage.saveSettings(settings);
                });
            }
        });
    }

    destroy() {
        this.stopTimer();
        this.events.clear();

        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
    }
}
