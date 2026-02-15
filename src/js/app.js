import { BreathingExercise } from './breathing.js';
import { Clock } from './clock.js';
import { Settings } from './settings.js';
import { Timer } from './timer.js';

class ZenClockApp {
    constructor() {
        this.clock = null;
        this.breathing = null;
        this.timer = null;
        this.settings = null;
        this.activeTab = 'clock';
        this.elements = {};
    }

    init() {
        this.cacheElements();
        this.initComponents();
        this.bindEvents();
        this.loadLastTab();

        console.log('Zen Clock initialized');
    }

    cacheElements() {
        this.elements = {
            tabButtons: document.querySelectorAll('.tab-btn'),
            panels: document.querySelectorAll('.panel'),
            fullscreenBtn: document.querySelector('.fullscreen-btn'),
        };
    }

    initComponents() {
        this.clock = new Clock();
        this.breathing = new BreathingExercise();
        this.timer = new Timer();
        this.settings = new Settings();

        this.clock.init();
        this.breathing.init();
        this.timer.init();
        this.settings.init();

        this.settings.on('change', (newSettings) => {
            if (newSettings.timezone !== this.clock.timezone) {
                this.clock.setTimezone(newSettings.timezone);
            }
            if (newSettings.clockSize !== this.clock.clockSize) {
                this.clock.setClockSize(newSettings.clockSize);
            }
        });

        this.timer.on('complete', () => {
            this.showNotification('Timer Complete!', 'Your countdown timer has finished.');
        });

        this.breathing.on('cycleComplete', (count) => {
            if (count % 5 === 0) {
                this.showNotification(
                    'Great Progress!',
                    `You've completed ${count} breathing cycles.`
                );
            }
        });
    }

    bindEvents() {
        this.elements.tabButtons.forEach((btn) => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        if (this.elements.fullscreenBtn) {
            this.elements.fullscreenBtn.addEventListener('click', () => {
                this.toggleFullscreen();
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                }
            }
        });

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.clock.update();
            }
        });

        window.addEventListener('beforeunload', () => {
            this.cleanup();
        });
    }

    switchTab(tabName) {
        if (this.activeTab === tabName) return;

        this.activeTab = tabName;

        this.elements.tabButtons.forEach((btn) => {
            const isActive = btn.dataset.tab === tabName;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-selected', isActive);
        });

        this.elements.panels.forEach((panel) => {
            const panelTab = panel.id.replace('-panel', '');
            panel.classList.toggle('active', panelTab === tabName);
        });

        this.saveLastTab();
    }

    saveLastTab() {
        try {
            sessionStorage.setItem('zen-clock-last-tab', this.activeTab);
        } catch {
            // sessionStorage not available
        }
    }

    loadLastTab() {
        try {
            const lastTab = sessionStorage.getItem('zen-clock-last-tab');
            if (lastTab && ['clock', 'breathing', 'timer', 'settings'].includes(lastTab)) {
                this.switchTab(lastTab);
            }
        } catch {
            // sessionStorage not available
        }
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch((err) => {
                console.error('Error attempting to enable fullscreen:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }

    showNotification(title, body) {
        if (!('Notification' in window)) {
            console.log('Notifications not supported');
            return;
        }

        if (Notification.permission === 'granted') {
            new Notification(title, {
                body: body,
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%231a1a2e"/></svg>',
            });
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then((permission) => {
                if (permission === 'granted') {
                    new Notification(title, {
                        body: body,
                        icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%231a1a2e"/></svg>',
                    });
                }
            });
        }
    }

    cleanup() {
        this.clock?.destroy();
        this.breathing?.destroy();
        this.timer?.destroy();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const app = new ZenClockApp();
    app.init();

    window.zenClock = app;
});

export { ZenClockApp };
