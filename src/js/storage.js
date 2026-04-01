import { APP_CONFIG, debounce, STORAGE_KEYS } from './utils.js';

export class Storage {
    constructor() {
        this.isAvailable = this.checkAvailability();
        this.cache = new Map();
        this.setupChangeListener();
    }

    /**
     * Checks if localStorage is available and functional.
     * @public
     * @returns {boolean} True if localStorage is available.
     */
    checkAvailability() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch {
            return false;
        }
    }

    setupChangeListener() {
        window.addEventListener('storage', (event) => {
            if (event.key && event.key.startsWith('zen-clock-')) {
                this.cache.delete(event.key);
                this.emit('change', { key: event.key, newValue: event.newValue });
            }
        });
    }

    get(key, defaultValue = null) {
        if (this.cache.has(key)) {
            return this.cache.get(key);
        }

        if (!this.isAvailable) {
            return defaultValue;
        }

        try {
            const item = localStorage.getItem(key);
            if (item === null) {
                return defaultValue;
            }

            const parsed = JSON.parse(item);
            this.cache.set(key, parsed);
            return parsed;
        } catch (error) {
            console.error(`Error reading from storage: ${error.message}`);
            return defaultValue;
        }
    }

    set(key, value) {
        if (!this.isAvailable) {
            console.warn('Storage not available, data will not persist');
            return false;
        }

        try {
            const serialized = JSON.stringify(value);

            try {
                localStorage.setItem(key, serialized);
            } catch (e) {
                if (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014) {
                    console.error('Storage quota exceeded');
                    this.handleQuotaExceeded();
                    return false;
                }
                throw e;
            }

            this.cache.set(key, value);
            return true;
        } catch (error) {
            console.error(`Error writing to storage: ${error.message}`);
            return false;
        }
    }

    /**
     * Handles QuotaExceededError by clearing cache and removing oldest item.
     * @private
     */
    handleQuotaExceeded() {
        this.cache.clear();
        const oldestKey = this.findOldestKey();
        if (oldestKey) {
            localStorage.removeItem(oldestKey);
        }
    }

    /**
     * Finds the oldest key in localStorage with zen-clock- prefix.
     * @private
     * @returns {string|null} The oldest key or null if none found.
     */
    findOldestKey() {
        const keys = Object.keys(localStorage).filter((k) => k.startsWith('zen-clock-'));
        if (keys.length === 0) return null;
        return keys[0];
    }

    remove(key) {
        if (!this.isAvailable) return false;

        try {
            localStorage.removeItem(key);
            this.cache.delete(key);
            return true;
        } catch (error) {
            console.error(`Error removing from storage: ${error.message}`);
            return false;
        }
    }

    clear() {
        if (!this.isAvailable) return false;

        try {
            Object.keys(localStorage)
                .filter((key) => key.startsWith('zen-clock-'))
                .forEach((key) => localStorage.removeItem(key));
            this.cache.clear();
            return true;
        } catch (error) {
            console.error(`Error clearing storage: ${error.message}`);
            return false;
        }
    }

    getSettings() {
        const stored = this.get(STORAGE_KEYS.SETTINGS, {});
        return { ...APP_CONFIG.defaultSettings, ...stored };
    }

    saveSettings(settings) {
        return this.set(STORAGE_KEYS.SETTINGS, settings);
    }

    getBreathingStats() {
        return this.get(STORAGE_KEYS.BREATHING_STATS, {
            totalCycles: 0,
            totalSeconds: 0,
            sessions: [],
        });
    }

    saveBreathingStats(stats) {
        return this.set(STORAGE_KEYS.BREATHING_STATS, stats);
    }

    getTimerLaps() {
        return this.get(STORAGE_KEYS.TIMER_LAPS, []);
    }

    saveTimerLaps(laps) {
        return this.set(STORAGE_KEYS.TIMER_LAPS, laps);
    }

    exportData() {
        return {
            settings: this.getSettings(),
            breathingStats: this.getBreathingStats(),
            timerLaps: this.getTimerLaps(),
            exportedAt: new Date().toISOString(),
            version: APP_CONFIG.version,
        };
    }

    importData(data) {
        if (!data || typeof data !== 'object') {
            throw new Error('Invalid import data format');
        }

        const { settings, breathingStats, timerLaps } = data;

        if (settings) {
            this.saveSettings(settings);
        }

        if (breathingStats) {
            this.saveBreathingStats(breathingStats);
        }

        if (timerLaps) {
            this.saveTimerLaps(timerLaps);
        }

        return true;
    }
}

export const storage = new Storage();

export const saveSettingsDebounced = debounce((settings) => {
    storage.saveSettings(settings);
}, 500);
