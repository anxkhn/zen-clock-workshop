export const TestRunner = {
    tests: [],
    passed: 0,
    failed: 0,
    results: [],

    register(name, testFn) {
        this.tests.push({ name, testFn });
    },

    async run() {
        this.passed = 0;
        this.failed = 0;
        this.results = [];

        console.log('\n--- Running Tests ---\n');

        for (const test of this.tests) {
            try {
                await test.testFn();
                this.passed++;
                this.results.push({ name: test.name, status: 'PASS' });
                console.log(`  PASS: ${test.name}`);
            } catch (error) {
                this.failed++;
                this.results.push({ name: test.name, status: 'FAIL', error: error.message });
                console.log(`  FAIL: ${test.name}`);
                console.log(`        Error: ${error.message}`);
            }
        }

        console.log(`\n--- Results: ${this.passed} passed, ${this.failed} failed ---\n`);

        return {
            passed: this.passed,
            failed: this.failed,
            results: this.results,
        };
    },

    assertEqual(actual, expected, message = '') {
        if (actual !== expected) {
            throw new Error(`${message} Expected ${expected}, got ${actual}`);
        }
    },

    assertDeepEqual(actual, expected, message = '') {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            throw new Error(
                `${message} Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
            );
        }
    },

    assertTrue(value, message = '') {
        if (!value) {
            throw new Error(`${message} Expected truthy value, got ${value}`);
        }
    },

    assertFalse(value, message = '') {
        if (value) {
            throw new Error(`${message} Expected falsy value, got ${value}`);
        }
    },

    assertThrows(fn, message = '') {
        let threw = false;
        try {
            fn();
        } catch {
            threw = true;
        }
        if (!threw) {
            throw new Error(`${message} Expected function to throw`);
        }
    },

    assertInstanceOf(value, type, message = '') {
        if (!(value instanceof type)) {
            throw new Error(`${message} Expected instance of ${type.name}`);
        }
    },

    assertRange(value, min, max, message = '') {
        if (value < min || value > max) {
            throw new Error(`${message} Expected ${value} to be between ${min} and ${max}`);
        }
    },
};

export function describe(suiteName, fn) {
    console.log(`\n[Suite: ${suiteName}]`);
    fn();
}

export function it(testName, testFn) {
    TestRunner.register(testName, testFn);
}

export function expect(value) {
    return {
        toBe(expected) {
            TestRunner.assertEqual(value, expected);
        },
        toEqual(expected) {
            TestRunner.assertDeepEqual(value, expected);
        },
        toBeTruthy() {
            TestRunner.assertTrue(value);
        },
        toBeFalsy() {
            TestRunner.assertFalse(value);
        },
        toThrow() {
            TestRunner.assertThrows(value);
        },
        toBeInstanceOf(type) {
            TestRunner.assertInstanceOf(value, type);
        },
        toBeInRange(min, max) {
            TestRunner.assertRange(value, min, max);
        },
        toBeGreaterThan(expected) {
            if (value <= expected) {
                throw new Error(`Expected ${value} to be greater than ${expected}`);
            }
        },
        toBeLessThan(expected) {
            if (value >= expected) {
                throw new Error(`Expected ${value} to be less than ${expected}`);
            }
        },
    };
}
