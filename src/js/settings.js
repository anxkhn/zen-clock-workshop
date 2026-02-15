import { storage } from './storage.js';
import { APP_CONFIG, debounce, EventEmitter } from './utils.js';

export class Settings extends EventEmitter {
    constructor() {
        super();
        this.settings = { ...APP_CONFIG.defaultSettings };
        this.elements = {};
    }

    init() {
        this.cacheElements();
        this.loadSettings();
        this.bindEvents();
        this.applySettings();
        this.updatePreview();
    }

    cacheElements() {
        this.elements = {
            themeSelect: document.getElementById('theme-select'),
            fontSelect: document.getElementById('font-select'),
            clockSize: document.getElementById('clock-size'),
            clockSizeValue: document.querySelector('.setting-item .range-value'),
            soundToggle: document.getElementById('sound-toggle'),
            volumeSlider: document.getElementById('volume-slider'),
            volumeValue: document.querySelectorAll('.range-value')[1],
            exportBtn: document.querySelector('.export-btn'),
            importBtn: document.querySelector('.import-btn'),
            importFile: document.getElementById('import-file'),
            resetBtn: document.querySelector('.reset-all-btn'),
            previewJson: document.querySelector('.settings-json'),
        };
    }

    loadSettings() {
        const stored = storage.getSettings();
        this.settings = { ...APP_CONFIG.defaultSettings, ...stored };
    }

    saveSettings() {
        storage.saveSettings(this.settings);
        this.emit('change', this.settings);
        this.updatePreview();
    }

    applySettings() {
        this.applyTheme(this.settings.theme);
        this.applyFont(this.settings.font);
        this.applyClockSize(this.settings.clockSize);
        this.updateFormValues();
    }

    applyTheme(theme) {
        if (!APP_CONFIG.themes.includes(theme)) {
            theme = APP_CONFIG.defaultSettings.theme;
        }

        APP_CONFIG.themes.forEach((t) => {
            document.documentElement.removeAttribute(`data-theme-${t}`);
        });

        if (theme !== APP_CONFIG.defaultSettings.theme) {
            document.documentElement.setAttribute('data-theme', theme);
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
    }

    applyFont(font) {
        if (!APP_CONFIG.fonts.includes(font)) {
            font = APP_CONFIG.defaultSettings.font;
        }

        APP_CONFIG.fonts.forEach((f) => {
            document.documentElement.removeAttribute(`data-font-${f}`);
        });

        if (font !== APP_CONFIG.defaultSettings.font) {
            document.documentElement.setAttribute('data-font', font);
        } else {
            document.documentElement.removeAttribute('data-font');
        }
    }

    applyClockSize(size) {
        const clampedSize = Math.max(150, Math.min(400, size));
        document.documentElement.style.setProperty('--clock-size', `${clampedSize}px`);
    }

    updateFormValues() {
        if (this.elements.themeSelect) {
            this.elements.themeSelect.value = this.settings.theme;
        }

        if (this.elements.fontSelect) {
            this.elements.fontSelect.value = this.settings.font;
        }

        if (this.elements.clockSize) {
            this.elements.clockSize.value = this.settings.clockSize;
        }

        if (this.elements.clockSizeValue) {
            this.elements.clockSizeValue.textContent = `${this.settings.clockSize}px`;
        }

        if (this.elements.soundToggle) {
            this.elements.soundToggle.checked = this.settings.soundEnabled;
        }

        if (this.elements.volumeSlider) {
            this.elements.volumeSlider.value = this.settings.volume;
        }

        if (this.elements.volumeValue) {
            this.elements.volumeValue.textContent = `${this.settings.volume}%`;
        }
    }

    updatePreview() {
        if (this.elements.previewJson) {
            const preview = JSON.stringify(this.settings, null, 2);
            this.elements.previewJson.textContent = preview;
        }
    }

    setTheme(theme) {
        this.settings.theme = theme;
        this.applyTheme(theme);
        this.saveSettings();
    }

    setFont(font) {
        this.settings.font = font;
        this.applyFont(font);
        this.saveSettings();
    }

    setClockSize(size) {
        this.settings.clockSize = parseInt(size, 10);
        this.applyClockSize(this.settings.clockSize);

        if (this.elements.clockSizeValue) {
            this.elements.clockSizeValue.textContent = `${this.settings.clockSize}px`;
        }

        this.saveSettings();
    }

    setSoundEnabled(enabled) {
        this.settings.soundEnabled = enabled;
        this.saveSettings();
    }

    setVolume(volume) {
        this.settings.volume = parseInt(volume, 10);

        if (this.elements.volumeValue) {
            this.elements.volumeValue.textContent = `${this.settings.volume}%`;
        }

        this.saveSettings();
    }

    exportSettings() {
        const data = storage.exportData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `zen-clock-settings-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.emit('export', data);
    }

    importSettings(file) {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                storage.importData(data);
                this.loadSettings();
                this.applySettings();
                this.updateFormValues();
                this.emit('import', data);
            } catch (error) {
                console.error('Error importing settings:', error);
                this.emit('importError', error);
            }
        };

        reader.readAsText(file);
    }

    resetAll() {
        storage.clear();
        this.settings = { ...APP_CONFIG.defaultSettings };
        this.applySettings();
        this.updateFormValues();
        this.emit('reset');
    }

    bindEvents() {
        if (this.elements.themeSelect) {
            this.elements.themeSelect.addEventListener('change', (e) => {
                this.setTheme(e.target.value);
            });
        }

        if (this.elements.fontSelect) {
            this.elements.fontSelect.addEventListener('change', (e) => {
                this.setFont(e.target.value);
            });
        }

        if (this.elements.clockSize) {
            this.elements.clockSize.addEventListener(
                'input',
                debounce((e) => {
                    this.setClockSize(e.target.value);
                }, 100)
            );
        }

        if (this.elements.soundToggle) {
            this.elements.soundToggle.addEventListener('change', (e) => {
                this.setSoundEnabled(e.target.checked);
            });
        }

        if (this.elements.volumeSlider) {
            this.elements.volumeSlider.addEventListener('input', (e) => {
                this.setVolume(e.target.value);
            });
        }

        if (this.elements.exportBtn) {
            this.elements.exportBtn.addEventListener('click', () => {
                this.exportSettings();
            });
        }

        if (this.elements.importBtn) {
            this.elements.importBtn.addEventListener('click', () => {
                this.elements.importFile?.click();
            });
        }

        if (this.elements.importFile) {
            this.elements.importFile.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    this.importSettings(file);
                    e.target.value = '';
                }
            });
        }

        if (this.elements.resetBtn) {
            this.elements.resetBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to reset all settings to defaults?')) {
                    this.resetAll();
                }
            });
        }
    }
}
