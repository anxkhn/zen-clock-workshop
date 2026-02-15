import { storage } from './storage.js';
import {
    clamp,
    EventEmitter,
    formatTime,
    formatTimeWithMs,
    generateId,
    TIMER_MODES,
} from './utils.js';

export class Timer extends EventEmitter {
    constructor() {
        super();
        this.mode = TIMER_MODES.STOPWATCH;
        this.elapsedMs = 0;
        this.targetMs = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.intervalId = null;
        this.startTime = 0;
        this.pauseTime = 0;
        this.laps = [];
        this.elements = {};
        this.audioContext = null;
    }

    init() {
        this.cacheElements();
        this.loadSettings();
        this.loadLaps();
        this.bindEvents();
        this.updateDisplay();
    }

    cacheElements() {
        this.elements = {
            display: document.querySelector('.timer-time'),
            startBtn: document.querySelector('.timer-controls .start-btn'),
            pauseBtn: document.querySelector('.timer-controls .pause-btn'),
            lapBtn: document.querySelector('.timer-controls .lap-btn'),
            resetBtn: document.querySelector('.timer-controls .reset-btn'),
            modeSelect: document.getElementById('timer-mode-select'),
            countdownInputs: document.querySelector('.countdown-inputs'),
            minutesInput: document.getElementById('countdown-minutes'),
            secondsInput: document.getElementById('countdown-seconds'),
            lapList: document.querySelector('.lap-list'),
        };
    }

    loadSettings() {
        this.updateModeInputs();
    }

    loadLaps() {
        this.laps = storage.getTimerLaps() || [];
        this.renderLaps();
    }

    setMode(mode) {
        if (!Object.values(TIMER_MODES).includes(mode)) return;

        this.mode = mode;
        this.reset();
        this.updateModeInputs();
        this.emit('modeChange', mode);
    }

    updateModeInputs() {
        const isCountdown = this.mode === TIMER_MODES.COUNTDOWN;

        if (this.elements.countdownInputs) {
            this.elements.countdownInputs.classList.toggle('hidden', !isCountdown);
        }

        if (this.elements.lapBtn) {
            this.elements.lapBtn.style.display = isCountdown ? 'none' : 'inline-block';
        }

        if (isCountdown) {
            this.updateCountdownTarget();
        }
    }

    updateCountdownTarget() {
        const minutes = parseInt(this.elements.minutesInput?.value, 10) || 0;
        const seconds = parseInt(this.elements.secondsInput?.value, 10) || 0;

        const totalSeconds = clamp(minutes, 0, 999) * 60 + clamp(seconds, 0, 59);
        this.targetMs = totalSeconds * 1000;
    }

    start() {
        if (this.isRunning && !this.isPaused) return;

        if (this.mode === TIMER_MODES.COUNTDOWN && this.elapsedMs === 0) {
            this.updateCountdownTarget();
            if (this.targetMs === 0) {
                console.warn('Countdown target is zero');
                return;
            }
            this.elapsedMs = this.targetMs;
        }

        this.isRunning = true;
        this.isPaused = false;
        this.startTime =
            Date.now() -
            (this.pauseTime > 0
                ? this.mode === TIMER_MODES.STOPWATCH
                    ? this.elapsedMs
                    : this.targetMs - this.elapsedMs
                : 0);

        this.runTimer();
        this.updateButtonStates();
        this.emit('start');
    }

    pause() {
        if (!this.isRunning || this.isPaused) return;

        this.isPaused = true;
        this.pauseTime = Date.now();
        this.stopTimer();
        this.updateButtonStates();
        this.emit('pause');
    }

    reset() {
        this.stopTimer();
        this.isRunning = false;
        this.isPaused = false;
        this.elapsedMs = 0;
        this.pauseTime = 0;
        this.startTime = 0;
        this.laps = [];

        if (this.mode === TIMER_MODES.COUNTDOWN) {
            this.updateCountdownTarget();
        }

        this.updateDisplay();
        this.updateButtonStates();
        this.renderLaps();
        this.emit('reset');
    }

    lap() {
        if (!this.isRunning || this.mode !== TIMER_MODES.STOPWATCH) return;

        const lapTime = this.elapsedMs;
        const lapNumber = this.laps.length + 1;
        const previousTotal = this.laps.length > 0 ? this.laps[this.laps.length - 1].total : 0;

        this.laps.push({
            id: generateId(),
            number: lapNumber,
            lapTime: lapTime - previousTotal,
            total: lapTime,
        });

        storage.saveTimerLaps(this.laps);
        this.renderLaps();
        this.emit('lap', this.laps[this.laps.length - 1]);
    }

    runTimer() {
        this.stopTimer();

        const update = () => {
            this.tick();
        };

        this.intervalId = setInterval(update, 10);
        this.tick();
    }

    tick() {
        const now = Date.now();
        const elapsed = now - this.startTime;

        if (this.mode === TIMER_MODES.STOPWATCH) {
            this.elapsedMs = elapsed;
        } else {
            this.elapsedMs = Math.max(0, this.targetMs - elapsed);

            if (this.elapsedMs <= 0) {
                this.elapsedMs = 0;
                this.complete();
                return;
            }
        }

        this.updateDisplay();
    }

    complete() {
        this.stopTimer();
        this.isRunning = false;
        this.isPaused = false;

        this.playAlarm();
        this.updateDisplay();
        this.updateButtonStates();
        this.emit('complete');
    }

    stopTimer() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    updateDisplay() {
        if (!this.elements.display) return;

        const totalSeconds = Math.floor(this.elapsedMs / 1000);
        this.elements.display.textContent = formatTime(totalSeconds);

        this.elements.display.classList.remove('warning', 'danger');

        if (this.mode === TIMER_MODES.COUNTDOWN && this.isRunning) {
            if (totalSeconds <= 10 && totalSeconds > 0) {
                this.elements.display.classList.add('danger');
            } else if (totalSeconds <= 30) {
                this.elements.display.classList.add('warning');
            }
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

        if (this.elements.lapBtn) {
            this.elements.lapBtn.disabled = !this.isRunning || this.isPaused;
        }
    }

    renderLaps() {
        if (!this.elements.lapList) return;

        if (this.laps.length === 0) {
            this.elements.lapList.innerHTML = '<li class="empty-lap">No laps recorded</li>';
            return;
        }

        const lapsHtml = this.laps
            .slice()
            .reverse()
            .map(
                (lap) => `
                <li>
                    <span>Lap ${lap.number}</span>
                    <span>${formatTimeWithMs(lap.lapTime)}</span>
                </li>
            `
            )
            .join('');

        this.elements.lapList.innerHTML = lapsHtml;
    }

    playAlarm() {
        const settings = storage.getSettings();
        if (!settings.soundEnabled) return;

        try {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }

            const volume = (settings.volume || 50) / 100;

            for (let i = 0; i < 3; i++) {
                setTimeout(() => {
                    const oscillator = this.audioContext.createOscillator();
                    const gainNode = this.audioContext.createGain();

                    oscillator.connect(gainNode);
                    gainNode.connect(this.audioContext.destination);

                    oscillator.frequency.value = 880;
                    oscillator.type = 'sine';

                    gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(
                        0.01,
                        this.audioContext.currentTime + 0.2
                    );

                    oscillator.start();
                    oscillator.stop(this.audioContext.currentTime + 0.2);
                }, i * 300);
            }
        } catch (error) {
            console.error('Error playing alarm:', error);
        }
    }

    bindEvents() {
        if (this.elements.startBtn) {
            this.elements.startBtn.addEventListener('click', () => this.start());
        }

        if (this.elements.pauseBtn) {
            this.elements.pauseBtn.addEventListener('click', () => this.pause());
        }

        if (this.elements.lapBtn) {
            this.elements.lapBtn.addEventListener('click', () => this.lap());
        }

        if (this.elements.resetBtn) {
            this.elements.resetBtn.addEventListener('click', () => this.reset());
        }

        if (this.elements.modeSelect) {
            this.elements.modeSelect.addEventListener('change', (e) => {
                this.setMode(e.target.value);
            });
        }

        if (this.elements.minutesInput) {
            this.elements.minutesInput.addEventListener('change', () => {
                if (!this.isRunning) {
                    this.updateCountdownTarget();
                }
            });
        }

        if (this.elements.secondsInput) {
            this.elements.secondsInput.addEventListener('change', () => {
                if (!this.isRunning) {
                    this.updateCountdownTarget();
                }
            });
        }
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
