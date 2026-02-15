import {
    APP_CONFIG,
    BREATHING_PHASES,
    clamp,
    debounce,
    EventEmitter,
    formatDate,
    formatTime,
    generateId,
    getDayOfYear,
    isValidPattern,
    parseTimeString,
    sleep,
    TIMER_MODES,
    throttle,
} from '../src/js/utils.js';
import { describe, expect, it, TestRunner } from './test-runner.js';

describe('Utils Module', () => {
    it('formatTime should format seconds into HH:MM:SS', () => {
        expect(formatTime(0)).toBe('00:00:00');
        expect(formatTime(59)).toBe('00:00:59');
        expect(formatTime(60)).toBe('00:01:00');
        expect(formatTime(3600)).toBe('01:00:00');
        expect(formatTime(3661)).toBe('01:01:01');
    });

    it('formatTime should handle large values', () => {
        expect(formatTime(86400)).toBe('24:00:00');
        expect(formatTime(359999)).toBe('99:59:59');
    });

    it('clamp should constrain values to range', () => {
        expect(clamp(5, 0, 10)).toBe(5);
        expect(clamp(-5, 0, 10)).toBe(0);
        expect(clamp(15, 0, 10)).toBe(10);
        expect(clamp(0, 0, 10)).toBe(0);
        expect(clamp(10, 0, 10)).toBe(10);
    });

    it('isValidPattern should validate breathing patterns', () => {
        expect(isValidPattern(4, 7, 8)).toBeTruthy();
        expect(isValidPattern(1, 0, 1)).toBeTruthy();
        expect(isValidPattern(0, 7, 8)).toBeFalsy();
        expect(isValidPattern(4, -1, 8)).toBeFalsy();
        expect(isValidPattern(4.5, 7, 8)).toBeFalsy();
        expect(isValidPattern(4, 7, 0)).toBeFalsy();
    });

    it('parseTimeString should parse HH:MM:SS format', () => {
        expect(parseTimeString('00:00:00')).toBe(0);
        expect(parseTimeString('00:01:00')).toBe(60);
        expect(parseTimeString('01:00:00')).toBe(3600);
        expect(parseTimeString('01:01:01')).toBe(3661);
    });

    it('parseTimeString should return null for invalid input', () => {
        expect(parseTimeString('invalid')).toBe(null);
        expect(parseTimeString('00:00')).toBe(null);
        expect(parseTimeString('00:00:00:00')).toBe(null);
    });

    it('generateId should generate unique strings', () => {
        const id1 = generateId();
        const id2 = generateId();
        expect(id1).toBeTruthy();
        expect(id2).toBeTruthy();
        expect(id1 === id2).toBeFalsy();
    });

    it('getDayOfYear should return correct day number', () => {
        const jan1 = new Date(2025, 0, 1);
        expect(getDayOfYear(jan1)).toBe(1);

        const dec31 = new Date(2025, 11, 31);
        expect(getDayOfYear(dec31)).toBe(365);
    });

    it('sleep should resolve after specified time', async () => {
        const start = Date.now();
        await sleep(50);
        const elapsed = Date.now() - start;
        expect(elapsed).toBeGreaterThanOrEqual(45);
    });
});

describe('EventEmitter', () => {
    it('should register and emit events', () => {
        const emitter = new EventEmitter();
        let called = false;

        emitter.on('test', () => {
            called = true;
        });

        emitter.emit('test');
        expect(called).toBeTruthy();
    });

    it('should pass data to callbacks', () => {
        const emitter = new EventEmitter();
        let received = null;

        emitter.on('test', (data) => {
            received = data;
        });

        emitter.emit('test', { value: 42 });
        expect(received.value).toBe(42);
    });

    it('should remove listeners with off', () => {
        const emitter = new EventEmitter();
        let count = 0;

        const callback = () => count++;

        emitter.on('test', callback);
        emitter.emit('test');
        expect(count).toBe(1);

        emitter.off('test', callback);
        emitter.emit('test');
        expect(count).toBe(1);
    });

    it('should handle multiple listeners', () => {
        const emitter = new EventEmitter();
        let count = 0;

        emitter.on('test', () => count++);
        emitter.on('test', () => count++);

        emitter.emit('test');
        expect(count).toBe(2);
    });
});

describe('Configuration Constants', () => {
    it('APP_CONFIG should have required properties', () => {
        expect(APP_CONFIG.name).toBe('Zen Clock');
        expect(APP_CONFIG.version).toBeTruthy();
        expect(APP_CONFIG.storageKey).toBeTruthy();
        expect(APP_CONFIG.defaultSettings).toBeTruthy();
    });

    it('BREATHING_PHASES should have all phases', () => {
        expect(BREATHING_PHASES.INHALE).toBe('inhale');
        expect(BREATHING_PHASES.HOLD).toBe('hold');
        expect(BREATHING_PHASES.EXHALE).toBe('exhale');
        expect(BREATHING_PHASES.READY).toBe('ready');
    });

    it('TIMER_MODES should have all modes', () => {
        expect(TIMER_MODES.STOPWATCH).toBe('stopwatch');
        expect(TIMER_MODES.COUNTDOWN).toBe('countdown');
    });

    it('breathingPatterns should have valid patterns', () => {
        const patterns = APP_CONFIG.breathingPatterns;
        expect(patterns['4-7-8']).toBeTruthy();
        expect(patterns['4-4-4']).toBeTruthy();
        expect(patterns['5-5']).toBeTruthy();
    });
});

describe('Debounce and Throttle', () => {
    it('debounce should delay execution', async () => {
        let count = 0;
        const debounced = debounce(() => count++, 50);

        debounced();
        debounced();
        debounced();

        expect(count).toBe(0);

        await sleep(60);
        expect(count).toBe(1);
    });

    it('throttle should limit execution rate', async () => {
        let count = 0;
        const throttled = throttle(() => count++, 50);

        throttled();
        expect(count).toBe(1);

        throttled();
        throttled();
        expect(count).toBe(1);

        await sleep(60);
        throttled();
        expect(count).toBe(2);
    });
});

const result = await TestRunner.run();

if (typeof window !== 'undefined') {
    window.testResults = result;
}

export { result };
