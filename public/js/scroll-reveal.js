const REVEAL_GROUPS = [
    { selector: '.why-campus-card', stepMs: 90 },
    { selector: '.faculty-card', stepMs: 90 },
    { selector: '.schedule-section .card', stepMs: 90 },
    { selector: '.registration-link-card', stepMs: 90 },
    { selector: '.step-item', stepMs: 80 },
    { selector: '.rpl-type-card', stepMs: 90 },
    { selector: '.rpl-process-card', stepMs: 80 },
    { selector: '.rpl-requirement-panel', stepMs: 90 },
    { selector: '.program-faculty', stepMs: 90 },
    { selector: '.contact-detail', stepMs: 80 }
];

const REVEAL_SINGLE_SELECTORS = [
    '.quick-facts',
    '.campus-intro .campus-photo',
    '.campus-intro .campus-intro-copy',
    '.rpl-home-copy',
    '.rpl-home-poster-wrap',
    '.why-campus-section .section-title',
    '#fakultas .section-title',
    '#jadwal .section-title',
    '.registration-links .section-title',
    '.registration-links-closing',
    '.alur-box .section-title',
    '.tuition-intro',
    '.tuition-pdf-card',
    '.rpl-page-hero-content',
    '.rpl-content-section > h2',
    '.rpl-content-section > .rpl-content-intro',
    '.rpl-document-note',
    '.rpl-pdf-viewer',
    '.rpl-contact-note',
    '.contact-page-heading',
    '.contact-map-section'
];

function initScrollReveal() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        return;
    }

    const targets = new Map();
    const settleTimers = new WeakMap();

    REVEAL_GROUPS.forEach(({ selector, stepMs }) => {
        document.querySelectorAll(selector).forEach((el, index) => {
            if (!targets.has(el)) {
                targets.set(el, Math.min(index, 5) * stepMs);
            }
        });
    });

    REVEAL_SINGLE_SELECTORS.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            if (!targets.has(el)) {
                targets.set(el, 0);
            }
        });
    });

    if (targets.size === 0) {
        return;
    }

    targets.forEach((delayMs, el) => {
        el.classList.add('reveal');
        if (delayMs > 0) {
            el.style.setProperty('--reveal-delay', `${delayMs}ms`);
        }
        if (el.getBoundingClientRect().bottom < 0) {
            el.classList.add('reveal-from-top');
        }
    });

    const clearSettleTimer = el => {
        const timerId = settleTimers.get(el);
        if (timerId) {
            window.clearTimeout(timerId);
            settleTimers.delete(el);
        }
    };

    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                const el = entry.target;
                const delayMs = targets.get(el) || 0;

                if (entry.isIntersecting) {
                    clearSettleTimer(el);
                    el.classList.remove('reveal-settled');
                    el.classList.add('is-visible');

                    const timerId = window.setTimeout(() => {
                        el.classList.add('reveal-settled');
                        el.classList.remove('reveal-from-top');
                        settleTimers.delete(el);
                    }, delayMs + 600);
                    settleTimers.set(el, timerId);
                } else {
                    clearSettleTimer(el);
                    el.classList.remove('is-visible', 'reveal-settled');
                    el.classList.toggle('reveal-from-top', entry.boundingClientRect.top < 0);
                }
            });
        },
        {
            threshold: 0.01,
            rootMargin: '0px'
        }
    );

    targets.forEach((_, el) => observer.observe(el));
}

initScrollReveal();
