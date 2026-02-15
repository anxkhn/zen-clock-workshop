import { Storage } from '../src/js/storage.js';
import { describe, expect, it, TestRunner } from './test-runner.js';

describe('Storage Module', () => {
    let storage;

    it('should check localStorage availability', () => {
        storage = new Storage();
        expect(typeof storage.isAvailable).toBe('boolean');
    });

    it('should store and retrieve values', () => {
        storage.set('test-key', { value: 42 });
        const result = storage.get('test-key');
        expect(result.value).toBe(42);
        storage.remove('test-key');
    });

    it('should return default value for missing keys', () => {
        const result = storage.get('nonexistent-key', 'default');
        expect(result).toBe('default');
    });

    it('should handle complex objects', () => {
        const complex = {
            nested: {
                array: [1, 2, 3],
                string: 'test',
            },
            number: 42,
        };

        storage.set('complex-test', complex);
        const result = storage.get('complex-test');
        expect(result.nested.array[0]).toBe(1);
        expect(result.number).toBe(42);
        storage.remove('complex-test');
    });

    it('should remove values', () => {
        storage.set('remove-test', 'value');
        expect(storage.get('remove-test')).toBe('value');

        storage.remove('remove-test');
        expect(storage.get('remove-test')).toBe(null);
    });

    it('should clear all zen-clock data', () => {
        storage.set('zen-clock-test1', 'value1');
        storage.set('zen-clock-test2', 'value2');

        storage.clear();

        expect(storage.get('zen-clock-test1')).toBe(null);
        expect(storage.get('zen-clock-test2')).toBe(null);
    });

    it('should export data with metadata', () => {
        const data = storage.exportData();
        expect(data.exportedAt).toBeTruthy();
        expect(data.version).toBeTruthy();
        expect(data.settings).toBeTruthy();
    });

    it('should import data', () => {
        const importData = {
            settings: { theme: 'ocean' },
            breathingStats: { totalCycles: 10 },
        };

        storage.importData(importData);
        const settings = storage.getSettings();
        expect(settings.theme).toBe('ocean');
    });

    it('should validate import data format', () => {
        let threw = false;
        try {
            storage.importData('invalid');
        } catch {
            threw = true;
        }
        expect(threw).toBeTruthy();
    });

    it('should cache values for performance', () => {
        storage.set('cache-test', { value: 'cached' });

        const firstGet = storage.get('cache-test');
        const secondGet = storage.get('cache-test');

        expect(firstGet).toBe(secondGet);
        storage.remove('cache-test');
    });

    it('should handle quota exceeded gracefully', () => {
        const handledError = false;
        const originalSetItem = localStorage.setItem.bind(localStorage);

        localStorage.setItem = () => {
            const error = new Error('Quota exceeded');
            error.name = 'QuotaExceededError';
            throw error;
        };

        const result = storage.set('quota-test', { data: 'test' });
        expect(result).toBe(false);

        localStorage.setItem = originalSetItem;
    });
});

const result = await TestRunner.run();

if (typeof window !== 'undefined') {
    window.storageTestResults = result;
}

export { result };
