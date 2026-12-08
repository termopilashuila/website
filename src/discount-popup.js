/**
 * Discount Popup Handler for Finca Termópilas
 * 
 * This module handles the display and interaction of the discount coupon popup.
 * It provides email collection, form validation, timer functionality, and user tracking.
 */

class DiscountPopupHandler {
    constructor(options = {}) {
        // Configuration with defaults
        this.config = {
            popupDelay: options.popupDelay || 10000, // 10 seconds
            timerDuration: options.timerDuration || 30, // 30 seconds
            backendUrl: options.backendUrl || 'https://script.google.com/macros/s/AKfycbzG1hJCKAVmaMQHzI_P6zcucOauwLPbcZGhIUDAKvYDaxrxmCYQmjGodigTH0sRkO0glw/exec',
            popupId: options.popupId || 'discount-popup',
            ...options
        };

        // State management
        this.timer = this.config.timerDuration;
        this.timerInterval = null;
        this.popupShown = false;
        
        // DOM elements
        this.elements = {};
        
        this.init();
    }

    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeDOM());
        } else {
            this.initializeDOM();
        }
    }

    initializeDOM() {
        this.getDOMElements();
        
        if (!this.elements.popup) {
            return;
        }

        this.setupEventListeners();
        this.schedulePopup();
    }

    getDOMElements() {
        this.elements = {
            popup: document.getElementById(this.config.popupId),
            closeBtn: document.getElementById('discount-popup-close'),
            form: document.getElementById('discount-popup-form'),
            emailInput: document.getElementById('discount-popup-email'),
            errorDiv: document.getElementById('discount-popup-error'),
            successDiv: document.getElementById('discount-popup-success'),
            timerSpan: document.getElementById('discount-timer')
        };
    }

    setupEventListeners() {
        // Close button
        if (this.elements.closeBtn) {
            this.elements.closeBtn.addEventListener('click', () => {
                this.trackEvent('discount_popup_closed', 'engagement', 'close_button');
                this.hidePopup();
            });
        }

        // Close popup when clicking outside the modal content
        this.elements.popup.addEventListener('click', (e) => {
            if (e.target === this.elements.popup) {
                this.trackEvent('discount_popup_closed', 'engagement', 'backdrop_click');
                this.hidePopup();
            }
        });

        // Prevent closing when clicking on the modal content
        const modalContent = this.elements.popup.querySelector('div[style*="background:#fff"]');
        if (modalContent) {
            modalContent.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        }

        // Form submission
        if (this.elements.form) {
            this.elements.form.addEventListener('submit', (e) => this.handleFormSubmission(e));
        }
    }

    schedulePopup() {
        setTimeout(() => this.showPopup(), this.config.popupDelay);
    }

    showPopup() {
        if (this.popupShown) {
            return;
        }
        
        this.elements.popup.style.display = 'flex';
        this.popupShown = true;
        this.timer = this.config.timerDuration;
        
        if (this.elements.timerSpan) {
            this.elements.timerSpan.textContent = this.timer;
        }
        
        this.trackEvent('discount_popup_shown', 'engagement', 'popup_displayed');
        this.startTimer();
    }

    hidePopup() {
        this.elements.popup.style.display = 'none';
        this.clearTimer();
    }

    startTimer() {
        this.clearTimer(); // Clear any existing timer
        
        this.timerInterval = setInterval(() => {
            this.timer--;
            
            if (this.elements.timerSpan) {
                this.elements.timerSpan.textContent = this.timer;
            }
            
            if (this.timer <= 0) {
                this.trackEvent('discount_popup_timeout', 'engagement', 'timer_expired');
                this.hidePopup();
            }
        }, 1000);
    }

    clearTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    handleFormSubmission(event) {
        event.preventDefault();
        
        const email = this.elements.emailInput.value.trim();
        
        if (!this.validateEmail(email)) {
            this.showError('Por favor ingresa un correo válido.');
            return;
        }
        
        this.hideError();
        this.submitEmail(email);
    }

    async submitEmail(email) {
        try {
            const params = new URLSearchParams();
            params.append('email', email);

            const response = await fetch(this.config.backendUrl, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: params.toString()
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const responseText = await response.text();

            const data = this.parseResponse(responseText);
            this.handleResponse(data, email);
            
        } catch (error) {
            console.error('[Discount Popup] Request failed:', error);
            this.showError('Hubo un error. Intenta de nuevo.');
            this.trackEvent('discount_popup_network_error', 'error', error.message || 'network_error');
        }
    }

    parseResponse(responseText) {
        try {
            const data = JSON.parse(responseText);
            return data;
        } catch {
            // Check if response contains success indicators
            if (responseText.toLowerCase().includes('success') || 
                responseText.toLowerCase().includes('ok') ||
                responseText === 'Success') {
                return { result: 'success' };
            } else {
                return { result: 'error', error: 'Invalid response format' };
            }
        }
    }

    handleResponse(data, email) {
        if (data.result === 'success') {
            this.showSuccess();
            
            this.trackEvent('discount_popup_success', 'engagement', 'email_collected', {
                custom_parameter_email_domain: email.split('@')[1] || 'unknown'
            });
        } else {
            this.showError('Hubo un error. Intenta de nuevo.');
            
            this.trackEvent('discount_popup_backend_error', 'error', data.error || 'backend_error');
        }
    }

    showSuccess() {
        if (this.elements.form) {
            this.elements.form.style.display = 'none';
        }
        
        if (this.elements.successDiv) {
            this.elements.successDiv.style.display = 'block';
        }
        
        // Hide popup after showing success message
        setTimeout(() => this.hidePopup(), 2000);
    }

    showError(message) {
        if (this.elements.errorDiv) {
            this.elements.errorDiv.textContent = message;
            this.elements.errorDiv.style.display = 'block';
        }
    }

    hideError() {
        if (this.elements.errorDiv) {
            this.elements.errorDiv.style.display = 'none';
        }
    }

    validateEmail(email) {
        const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        return isValid;
    }

    trackEvent(eventName, category, label, additionalParams = {}) {
        if (window.gtag && typeof window.gtag === 'function') {
            window.gtag('event', eventName, {
                'event_category': category,
                'event_label': label,
                ...additionalParams
            });
        }
    }

    // Public methods for external control
    show() {
        this.showPopup();
    }

    hide() {
        this.hidePopup();
    }

    isVisible() {
        return this.elements.popup && this.elements.popup.style.display === 'flex';
    }

    reset() {
        this.popupShown = false;
        this.timer = this.config.timerDuration;
        this.clearTimer();
        
        if (this.elements.form) {
            this.elements.form.style.display = 'block';
            this.elements.form.reset();
        }
        
        if (this.elements.successDiv) {
            this.elements.successDiv.style.display = 'none';
        }
        
        this.hideError();
    }
}

// Auto-initialize discount popup handler when script loads
window.discountPopupHandler = new DiscountPopupHandler();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DiscountPopupHandler;
}
