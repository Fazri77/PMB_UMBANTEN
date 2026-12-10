const navigationEntry = performance.getEntriesByType('navigation')[0];

if (navigationEntry && navigationEntry.type === 'reload' && !window.location.hash) {
    window.addEventListener('pageshow', () => {
        window.setTimeout(() => window.scrollTo({ top: 0, behavior: 'instant' }), 0);
    }, { once: true });
}
