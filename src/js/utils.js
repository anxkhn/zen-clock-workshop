export const APP_CONFIG = {
    name: 'Zen Clock',
    version: '1.0.0',
    storageKey: 'zen-clock-settings',
    defaultSettings: {
        theme: 'zen-dark',
        font: 'system',
        clockSize: 280,
        soundEnabled: true,
        volume: 50,
        timezone: 'local',
        breathingPattern: '4-7-8',
        customPattern: {
            inhale: 4,
            hold: 7,
            exhale: 8,
        },
    },
    breathingPatterns: {
        '4-7-8': { inhale: 4, hold: 7, exhale: 8 },
        '4-4-4': { inhale: 4, hold: 4, exhale: 4 },
        '5-5': { inhale: 5, hold: 0, exhale: 5 },
    },
    themes: ['zen-dark', 'zen-light', 'ocean', 'forest', 'sunset'],
    fonts: ['system', 'serif', 'mono'],
};

export const BREATHING_PHASES = {
    INHALE: 'inhale',
    HOLD: 'hold',
    EXHALE: 'exhale',
    READY: 'ready',
};

export const TIMER_MODES = {
    STOPWATCH: 'stopwatch',
    COUNTDOWN: 'countdown',
};

export const STORAGE_KEYS = {
    SETTINGS: 'zen-clock-settings',
    BREATHING_STATS: 'zen-clock-breathing-stats',
    TIMER_LAPS: 'zen-clock-timer-laps',
};

export class EventEmitter {
    constructor() {
        this.events = new Map();
    }

    on(event, callback) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }
        this.events.get(event).push(callback);
    }

    off(event, callback) {
        if (!this.events.has(event)) return;
        const callbacks = this.events.get(event);
        const index = callbacks.indexOf(callback);
        if (index > -1) {
            callbacks.splice(index, 1);
        }
    }

    emit(event, data) {
        if (!this.events.has(event)) return;
        this.events.get(event).forEach((callback) => callback(data));
    }
}

export function formatTime(seconds) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    const parts = [
        hrs.toString().padStart(2, '0'),
        mins.toString().padStart(2, '0'),
        secs.toString().padStart(2, '0'),
    ];

    return parts.join(':');
}

export function formatTimeWithMs(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const milliseconds = Math.floor((ms % 1000) / 10);
    return `${formatTime(totalSeconds)}.${milliseconds.toString().padStart(2, '0')}`;
}

export function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

export function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => (inThrottle = false), limit);
        }
    };
}

export function isValidPattern(inhale, hold, exhale) {
    return (
        Number.isInteger(inhale) &&
        inhale > 0 &&
        Number.isInteger(hold) &&
        hold >= 0 &&
        Number.isInteger(exhale) &&
        exhale > 0
    );
}

export function parseTimeString(timeStr) {
    const parts = timeStr.split(':').map(Number);
    if (parts.length !== 3 || parts.some(x => Number.isNaN(x))) {
        return null;
    }
    const [hours, minutes, seconds] = parts;
    return hours * 3600 + minutes * 60 + seconds;
}

export function getTimeInTimezone(timezone) {
    const now = new Date();
    if (timezone === 'local') {
        return now;
    }

    try {
        const options = { timeZone: timezone };
        const timeString = now.toLocaleString('en-US', options);
        return new Date(timeString);
    } catch {
        console.error(`Invalid timezone: ${timezone}`);
        return now;
    }
}

export function formatDate(date) {
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    };
    return date.toLocaleDateString(undefined, options);
}

export function getDayOfYear(date) {
    const start = new Date(date.getFullYear(), 0, 0);
    const diff = date - start;
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
}

export function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
