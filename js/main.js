/**
 * RED Team Agent - Main JavaScript
 * 3D Scrolling Effects & Interactive Features
 */

// ========================================
// DOM Ready
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initScrollEffects();
    init3DEffects();
    initTerminalAnimation();
    initStatCounters();
    initSmoothScroll();
});

// ========================================
// Navigation
// ========================================

function initNavigation() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const mobileMenu = document.getElementById('mobileMenu');

    // Scroll-based navbar styling
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;

        // Add scrolled class when scrolled
        if (currentScroll > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
    });

    // Mobile menu toggle
    if (navToggle && mobileMenu) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            mobileMenu.classList.toggle('active');
            document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
        });

        // Close mobile menu on link click
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                mobileMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }
}

// ========================================
// Scroll Effects
// ========================================

function initScrollEffects() {
    // Intersection Observer for scroll reveal animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);
            }
        });
    }, observerOptions);

    // Observe all scroll-reveal elements
    document.querySelectorAll('.scroll-reveal').forEach(el => {
        observer.observe(el);
    });

    // Parallax effect on hero content
    const heroContent = document.querySelector('.hero-content');
    const hero = document.querySelector('.hero');

    if (heroContent && hero) {
        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            const heroHeight = hero.offsetHeight;

            if (scrollY < heroHeight) {
                const depth = scrollY / heroHeight;
                const translateY = scrollY * 0.4;
                const translateZ = depth * -150;
                const opacity = 1 - (depth * 0.6);

                heroContent.style.transform = `translateZ(${translateZ}px) translateY(${translateY}px)`;
                heroContent.style.opacity = Math.max(0, opacity);
            }
        });
    }
}

// ========================================
// 3D Effects
// ========================================

function init3DEffects() {
    // 3D card tilt effect on hover
    document.querySelectorAll('.card-3d, .feature-card').forEach(card => {
        card.addEventListener('mousemove', handle3DTilt);
        card.addEventListener('mouseleave', reset3DTilt);
    });

    // 3D effect on stat cards
    document.querySelectorAll('.stat-card').forEach(card => {
        card.addEventListener('mousemove', handle3DTilt);
        card.addEventListener('mouseleave', reset3DTilt);
    });
}

function handle3DTilt(e) {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = (y - centerY) / 15;
    const rotateY = (centerX - x) / 15;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
}

function reset3DTilt(e) {
    const card = e.currentTarget;
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
}

// ========================================
// Terminal Animation
// ========================================

function initTerminalAnimation() {
    const terminalBody = document.getElementById('terminalBody');

    if (!terminalBody) return;

    // Check if terminal is in viewport
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateTerminalLines();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    observer.observe(terminalBody);
}

function animateTerminalLines() {
    const lines = document.querySelectorAll('.terminal-line');

    lines.forEach((line, index) => {
        const delay = parseInt(line.dataset.delay) || (index * 800);

        // Reset opacity
        line.style.opacity = '0';
        line.style.animation = 'none';

        // Trigger animation with delay
        setTimeout(() => {
            line.style.animation = `terminalType 0.5s ease forwards`;
        }, delay);
    });
}

// ========================================
// Stat Counters
// ========================================

function initStatCounters() {
    const statValues = document.querySelectorAll('.stat-value[data-count]');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.count);
                animateCounter(el, target);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    statValues.forEach(el => observer.observe(el));
}

function animateCounter(element, target) {
    const duration = 2000;
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function (ease-out)
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(start + (target - start) * easeOut);

        element.textContent = current;

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = target;
        }
    }

    requestAnimationFrame(update);
}

// ========================================
// Smooth Scroll
// ========================================

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');

            if (targetId === '#') return;

            const target = document.querySelector(targetId);

            if (target) {
                e.preventDefault();

                const navHeight = document.getElementById('navbar')?.offsetHeight || 0;
                const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight - 20;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

                // Update URL hash without jumping
                history.pushState(null, null, targetId);
            }
        });
    });
}

// ========================================
// Utility Functions
// ========================================

function debounce(func, wait) {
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

function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ========================================
// Theme Support (for future use)
// ========================================

const ThemeManager = {
    init() {
        this.theme = localStorage.getItem('theme') || 'dark';
        this.apply(this.theme);
    },

    apply(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        this.theme = theme;
    },

    toggle() {
        const newTheme = this.theme === 'dark' ? 'light' : 'dark';
        this.apply(newTheme);
    }
};

// Initialize theme manager
ThemeManager.init();

// ========================================
// Export for module use
// ========================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initNavigation,
        initScrollEffects,
        init3DEffects,
        initTerminalAnimation,
        initStatCounters,
        initSmoothScroll,
        ThemeManager
    };
}
