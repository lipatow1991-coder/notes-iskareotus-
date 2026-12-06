(() => {
    const root = document.querySelector('.fairy-circuit');
    if (!root) return;
    const nav = root.querySelector('.world-nav');
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const connectors = [...root.querySelectorAll('.circuit-junction')];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const visible = new Set();
    function updateCurrent() {
        const id = location.hash === '#world-media' ? '#temnaya-nav' : location.hash || '#world';
        links.forEach(link => {
            if (link.hash === id) link.setAttribute('aria-current','location');
            else link.removeAttribute('aria-current');
        });
    }
    function updatePower() {
        const enabled = !document.hidden && !reduce.matches;
        for (const el of connectors) el.classList.toggle('is-energized', enabled && visible.has(el));
    }
    if ('IntersectionObserver' in window) {
        const watcher = new IntersectionObserver(entries => {
            for (const e of entries) {
                if (e.isIntersecting) visible.add(e.target);
                else visible.delete(e.target);
            }
            updatePower();
        });
        connectors.forEach(c => watcher.observe(c));
    }
    window.addEventListener('hashchange', updateCurrent);
    document.addEventListener('visibilitychange', updatePower);
    reduce.addEventListener?.('change', updatePower);
    updateCurrent();
})();
