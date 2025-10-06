// ServiceNow IRM Presentation App
class IRMPresentation {
    constructor() {
        this.currentSlide = 1;
        this.totalSlides = 12;
        this.isTransitioning = false;
        
        this.initializeElements();
        this.bindEvents();
        this.updateSlideCounter();
        this.updateProgressBar();
        this.setupKeyboardNavigation();
        this.setupTouchNavigation();
    }
    
    initializeElements() {
        this.slideContainer = document.getElementById('slideContainer');
        this.slides = document.querySelectorAll('.slide');
        this.currentSlideElement = document.getElementById('currentSlide');
        this.totalSlidesElement = document.getElementById('totalSlides');
        this.progressFill = document.getElementById('progressFill');
        
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.homeBtn = document.getElementById('homeBtn');
        this.printBtn = document.getElementById('printBtn');
        
        // Set total slides
        this.totalSlidesElement.textContent = this.totalSlides;
    }
    
    bindEvents() {
        this.prevBtn.addEventListener('click', () => this.previousSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());
        this.homeBtn.addEventListener('click', () => this.goToSlide(1));
        this.printBtn.addEventListener('click', () => this.printPresentation());
        
        // Handle browser back/forward
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.slide) {
                this.goToSlide(e.state.slide, false);
            }
        });
        
        // Initialize history state
        history.replaceState({ slide: this.currentSlide }, '', `#slide-${this.currentSlide}`);
    }
    
    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (this.isTransitioning) return;
            
            switch(e.key) {
                case 'ArrowRight':
                case ' ':
                case 'PageDown':
                    e.preventDefault();
                    this.nextSlide();
                    break;
                case 'ArrowLeft':
                case 'PageUp':
                    e.preventDefault();
                    this.previousSlide();
                    break;
                case 'Home':
                    e.preventDefault();
                    this.goToSlide(1);
                    break;
                case 'End':
                    e.preventDefault();
                    this.goToSlide(this.totalSlides);
                    break;
                case 'Escape':
                    e.preventDefault();
                    this.exitFullscreen();
                    break;
            }
            
            // Number keys for direct slide navigation
            if (e.key >= '1' && e.key <= '9') {
                const slideNum = parseInt(e.key);
                if (slideNum <= this.totalSlides) {
                    e.preventDefault();
                    this.goToSlide(slideNum);
                }
            }
        });
    }
    
    setupTouchNavigation() {
        let startX = 0;
        let startY = 0;
        let endX = 0;
        let endY = 0;
        
        this.slideContainer.addEventListener('touchstart', (e) => {
            startX = e.changedTouches[0].screenX;
            startY = e.changedTouches[0].screenY;
        }, { passive: true });
        
        this.slideContainer.addEventListener('touchend', (e) => {
            if (this.isTransitioning) return;
            
            endX = e.changedTouches[0].screenX;
            endY = e.changedTouches[0].screenY;
            
            const deltaX = startX - endX;
            const deltaY = Math.abs(startY - endY);
            
            // Only trigger swipe if horizontal movement is greater than vertical
            if (Math.abs(deltaX) > 50 && deltaY < 100) {
                if (deltaX > 0) {
                    // Swipe left - next slide
                    this.nextSlide();
                } else {
                    // Swipe right - previous slide
                    this.previousSlide();
                }
            }
        }, { passive: true });
    }
    
    nextSlide() {
        if (this.currentSlide < this.totalSlides && !this.isTransitioning) {
            this.goToSlide(this.currentSlide + 1);
        }
    }
    
    previousSlide() {
        if (this.currentSlide > 1 && !this.isTransitioning) {
            this.goToSlide(this.currentSlide - 1);
        }
    }
    
    goToSlide(slideNumber, updateHistory = true) {
        if (slideNumber < 1 || slideNumber > this.totalSlides || 
            slideNumber === this.currentSlide || this.isTransitioning) {
            return;
        }
        
        this.isTransitioning = true;
        const previousSlide = this.currentSlide;
        const isMovingForward = slideNumber > this.currentSlide;
        
        // Get current and target slide elements
        const currentSlideElement = this.slides[this.currentSlide - 1];
        const targetSlideElement = this.slides[slideNumber - 1];
        
        // Set up transition
        if (isMovingForward) {
            targetSlideElement.style.transform = 'translateX(100%)';
            targetSlideElement.classList.add('animate-in-right');
        } else {
            targetSlideElement.style.transform = 'translateX(-100%)';
            targetSlideElement.classList.add('animate-in-left');
        }
        
        // Start transition
        setTimeout(() => {
            currentSlideElement.classList.remove('active');
            targetSlideElement.classList.add('active');
            targetSlideElement.style.transform = 'translateX(0)';
            
            if (isMovingForward) {
                currentSlideElement.style.transform = 'translateX(-100%)';
            } else {
                currentSlideElement.style.transform = 'translateX(100%)';
            }
        }, 10);
        
        // Complete transition
        setTimeout(() => {
            // Clean up
            currentSlideElement.style.transform = '';
            targetSlideElement.style.transform = '';
            targetSlideElement.classList.remove('animate-in-right', 'animate-in-left');
            
            this.currentSlide = slideNumber;
            this.updateSlideCounter();
            this.updateProgressBar();
            this.updateNavigationButtons();
            this.isTransitioning = false;
            
            // Update URL and history
            if (updateHistory) {
                history.pushState({ slide: slideNumber }, '', `#slide-${slideNumber}`);
            }
            
            // Announce slide change for screen readers
            this.announceSlideChange();
        }, 300);
    }
    
    updateSlideCounter() {
        this.currentSlideElement.textContent = this.currentSlide;
    }
    
    updateProgressBar() {
        const progress = (this.currentSlide / this.totalSlides) * 100;
        this.progressFill.style.width = `${progress}%`;
    }
    
    updateNavigationButtons() {
        this.prevBtn.disabled = this.currentSlide === 1;
        this.nextBtn.disabled = this.currentSlide === this.totalSlides;
    }
    
    printPresentation() {
        // Prepare for printing by making all slides visible
        const originalDisplay = [];
        this.slides.forEach((slide, index) => {
            originalDisplay[index] = slide.style.display;
            slide.style.display = 'block';
            slide.style.position = 'static';
            slide.style.opacity = '1';
            slide.style.transform = 'none';
        });
        
        // Print
        window.print();
        
        // Restore original state after printing
        setTimeout(() => {
            this.slides.forEach((slide, index) => {
                if (index !== this.currentSlide - 1) {
                    slide.classList.remove('active');
                    slide.style.display = originalDisplay[index];
                    slide.style.position = 'absolute';
                    slide.style.opacity = '0';
                }
            });
        }, 1000);
    }
    
    exitFullscreen() {
        if (document.fullscreenElement) {
            document.exitFullscreen();
        }
    }
    
    announceSlideChange() {
        // Create announcement for screen readers
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.textContent = `Slide ${this.currentSlide} of ${this.totalSlides}`;
        
        document.body.appendChild(announcement);
        
        setTimeout(() => {
            document.body.removeChild(announcement);
        }, 1000);
    }
    
    // Utility method to get slide title for navigation
    getSlideTitle(slideNumber) {
        const slideTitles = [
            'Title Slide',
            'What is ServiceNow IRM?',
            'Core IRM Modules',
            'Implementation Roadmap',
            'Step-by-Step Configuration',
            'Key Workflows and Processes',
            'Forms and User Interfaces',
            'Dashboard and Reporting',
            'User Roles and Permissions',
            'Best Practices and Tips',
            'ROI and Business Value',
            'Next Steps and Resources'
        ];
        
        return slideTitles[slideNumber - 1] || `Slide ${slideNumber}`;
    }
}

// Additional utility functions
class PresentationUtils {
    static createSlideNavigation() {
        const nav = document.createElement('nav');
        nav.className = 'slide-navigation';
        nav.innerHTML = `
            <select id="slideSelect" class="form-control">
                <option value="1">1. Title Slide</option>
                <option value="2">2. What is ServiceNow IRM?</option>
                <option value="3">3. Core IRM Modules</option>
                <option value="4">4. Implementation Roadmap</option>
                <option value="5">5. Step-by-Step Configuration</option>
                <option value="6">6. Key Workflows and Processes</option>
                <option value="7">7. Forms and User Interfaces</option>
                <option value="8">8. Dashboard and Reporting</option>
                <option value="9">9. User Roles and Permissions</option>
                <option value="10">10. Best Practices and Tips</option>
                <option value="11">11. ROI and Business Value</option>
                <option value="12">12. Next Steps and Resources</option>
            </select>
        `;
        
        return nav;
    }
    
    static addSlideNavigation(presentation) {
        const navControls = document.querySelector('.nav-controls');
        const slideNav = this.createSlideNavigation();
        const slideSelect = slideNav.querySelector('#slideSelect');
        
        slideSelect.addEventListener('change', (e) => {
            const slideNumber = parseInt(e.target.value);
            presentation.goToSlide(slideNumber);
        });
        
        // Insert after the slide counter
        const slideCounter = document.querySelector('.slide-counter');
        slideCounter.parentNode.insertBefore(slideNav, slideCounter.nextSibling);
        
        return slideSelect;
    }
    
    static setupFullscreenSupport() {
        const fullscreenBtn = document.createElement('button');
        fullscreenBtn.className = 'nav-btn';
        fullscreenBtn.innerHTML = '⛶ Fullscreen';
        fullscreenBtn.addEventListener('click', () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
            } else {
                document.exitFullscreen();
            }
        });
        
        const navControls = document.querySelector('.nav-controls');
        navControls.appendChild(fullscreenBtn);
        
        // Update button text based on fullscreen state
        document.addEventListener('fullscreenchange', () => {
            if (document.fullscreenElement) {
                fullscreenBtn.innerHTML = '⛶ Exit Fullscreen';
            } else {
                fullscreenBtn.innerHTML = '⛶ Fullscreen';
            }
        });
    }
    
    static setupAutoAdvance() {
        let autoAdvanceTimer = null;
        let isAutoAdvanceActive = false;
        
        const autoBtn = document.createElement('button');
        autoBtn.className = 'nav-btn';
        autoBtn.innerHTML = '▶ Auto';
        
        autoBtn.addEventListener('click', () => {
            if (isAutoAdvanceActive) {
                clearInterval(autoAdvanceTimer);
                isAutoAdvanceActive = false;
                autoBtn.innerHTML = '▶ Auto';
            } else {
                autoAdvanceTimer = setInterval(() => {
                    if (window.presentation.currentSlide < window.presentation.totalSlides) {
                        window.presentation.nextSlide();
                    } else {
                        clearInterval(autoAdvanceTimer);
                        isAutoAdvanceActive = false;
                        autoBtn.innerHTML = '▶ Auto';
                    }
                }, 10000); // Advance every 10 seconds
                
                isAutoAdvanceActive = true;
                autoBtn.innerHTML = '⏸ Stop';
            }
        });
        
        const navControls = document.querySelector('.nav-controls');
        navControls.appendChild(autoBtn);
    }
}

// Initialize the presentation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Create the main presentation instance
    window.presentation = new IRMPresentation();
    
    // Add enhanced navigation
    const slideSelect = PresentationUtils.addSlideNavigation(window.presentation);
    
    // Update select when slide changes
    const originalGoToSlide = window.presentation.goToSlide.bind(window.presentation);
    window.presentation.goToSlide = function(slideNumber, updateHistory = true) {
        originalGoToSlide(slideNumber, updateHistory);
        slideSelect.value = slideNumber;
    };
    
    // Setup additional features
    PresentationUtils.setupFullscreenSupport();
    PresentationUtils.setupAutoAdvance();
    
    // Handle initial slide from URL hash
    const hash = window.location.hash;
    if (hash && hash.startsWith('#slide-')) {
        const slideNumber = parseInt(hash.replace('#slide-', ''));
        if (slideNumber >= 1 && slideNumber <= window.presentation.totalSlides) {
            window.presentation.goToSlide(slideNumber, false);
        }
    }
    
    // Add loading animation
    document.body.classList.add('loaded');
    
    // Setup slide interaction handlers
    setupSlideInteractions();
});

// Setup interactive elements within slides
function setupSlideInteractions() {
    // Handle checkbox interactions in the final slide
    const checkboxes = document.querySelectorAll('.checklist input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const label = e.target.parentElement;
            if (e.target.checked) {
                label.style.textDecoration = 'line-through';
                label.style.opacity = '0.7';
            } else {
                label.style.textDecoration = 'none';
                label.style.opacity = '1';
            }
        });
    });
    
    // Add hover effects to cards
    const cards = document.querySelectorAll('.module-card, .metric-card, .role-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-4px)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
        });
    });
    
    // Add click-to-expand functionality for workflow items
    const workflowItems = document.querySelectorAll('.workflow-item');
    workflowItems.forEach(item => {
        item.addEventListener('click', () => {
            item.classList.toggle('expanded');
            
            const steps = item.querySelector('.workflow-steps');
            if (item.classList.contains('expanded')) {
                steps.style.flexDirection = 'column';
                steps.style.alignItems = 'flex-start';
            } else {
                steps.style.flexDirection = 'row';
                steps.style.alignItems = 'center';
            }
        });
    });
}

// Add some CSS for loading animation
const style = document.createElement('style');
style.textContent = `
    body:not(.loaded) {
        opacity: 0;
    }
    
    body.loaded {
        opacity: 1;
        transition: opacity 0.5s ease-in-out;
    }
    
    .slide-navigation {
        margin: 0 var(--space-16);
    }
    
    .slide-navigation select {
        min-width: 200px;
        font-size: var(--font-size-sm);
    }
    
    .workflow-item {
        cursor: pointer;
        transition: all var(--duration-normal) var(--ease-standard);
    }
    
    .workflow-item:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
    }
    
    .workflow-item.expanded {
        background: var(--color-bg-1);
    }
    
    @media (max-width: 768px) {
        .slide-navigation {
            order: -1;
            width: 100%;
        }
        
        .slide-navigation select {
            width: 100%;
            min-width: auto;
        }
    }
`;

document.head.appendChild(style);