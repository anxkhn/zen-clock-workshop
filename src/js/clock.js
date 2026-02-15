import { storage } from './storage.js';
import { clamp, EventEmitter, formatDate, getTimeInTimezone } from './utils.js';

export class Clock extends EventEmitter {
    constructor() {
        super();
        this.timezone = 'local';
        this.is24Hour = true;
        this.intervalId = null;
        this.lastUpdate = 0;
        this.elements = {};
        this.clockSize = 280;
    }

    init() {
        this.cacheElements();
        this.loadSettings();
        this.start();
        this.bindEvents();
    }

    cacheElements() {
        this.elements = {
            hourHand: document.querySelector('.hour-hand'),
            minuteHand: document.querySelector('.minute-hand'),
            secondHand: document.querySelector('.second-hand'),
            timeDisplay: document.querySelector('.time-display'),
            dateDisplay: document.querySelector('.date-display'),
            timezoneSelect: document.getElementById('timezone-select'),
        };
    }

    loadSettings() {
        const settings = storage.getSettings();
        this.timezone = settings.timezone || 'local';
        this.clockSize = settings.clockSize || 280;

        if (this.elements.timezoneSelect) {
            this.elements.timezoneSelect.value = this.timezone;
        }
    }

    start() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }

        this.update();
        this.intervalId = setInterval(() => this.update(), 1000);
    }

    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    update() {
        const now = getTimeInTimezone(this.timezone);
        this.updateAnalog(now);
        this.updateDigital(now);
        this.lastUpdate = Date.now();
        this.emit('tick', now);
    }

    updateAnalog(date) {
        const hours = date.getHours();
        const minutes = date.getMinutes();
        const seconds = date.getSeconds();

        const secondDegrees = (seconds / 60) * 360;
        const minuteDegrees = ((minutes + seconds / 60) / 60) * 360;
        const hourDegrees = (((hours % 12) + minutes / 60) / 12) * 360;

        if (this.elements.secondHand) {
            this.elements.secondHand.style.transform = `rotate(${secondDegrees}deg)`;
        }

        if (this.elements.minuteHand) {
            this.elements.minuteHand.style.transform = `rotate(${minuteDegrees}deg)`;
        }

        if (this.elements.hourHand) {
            this.elements.hourHand.style.transform = `rotate(${hourDegrees}deg)`;
        }
    }

    updateDigital(date) {
        if (this.elements.timeDisplay) {
            const hours = date.getHours();
            const minutes = date.getMinutes();
            const seconds = date.getSeconds();

            const timeString = this.is24Hour
                ? `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
                : this.format12Hour(hours, minutes, seconds);

            this.elements.timeDisplay.textContent = timeString;
        }

        if (this.elements.dateDisplay) {
            this.elements.dateDisplay.textContent = formatDate(date);
        }
    }

    format12Hour(hours, minutes, seconds) {
        const period = hours >= 12 ? 'PM' : 'AM';
        const hour12 = hours % 12 || 12;
        return `${hour12.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')} ${period}`;
    }

    setTimezone(timezone) {
        this.timezone = timezone;
        this.update();
        this.emit('timezoneChange', timezone);
    }

    setClockSize(size) {
        this.clockSize = clamp(size, 150, 400);
        document.documentElement.style.setProperty('--clock-size', `${this.clockSize}px`);
        this.emit('sizeChange', this.clockSize);
    }

    bindEvents() {
        if (this.elements.timezoneSelect) {
            this.elements.timezoneSelect.addEventListener('change', (e) => {
                this.setTimezone(e.target.value);
                const settings = storage.getSettings();
                settings.timezone = e.target.value;
                storage.saveSettings(settings);
            });
        }
    }

    getDrift() {
        return Date.now() - this.lastUpdate;
    }

    destroy() {
        this.stop();
        this.events.clear();
    }
}
