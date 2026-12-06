(() => {
    const root = document.querySelector('.shabas-world');
    if (!root) return;
    const nav = root.querySelector('.world-nav');
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const joins = [...root.querySelectorAll('.castle-passage')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const onScreen = new Set();
    function updateCurrent() {
        const hash = location.hash || '#world';
        links.forEach(l => l.hash === hash ? l.setAttribute('aria-current','location') : l.removeAttribute('aria-current'));
    }
    function updateMotion() {
        root.classList.toggle('witch-awake', !document.hidden && !motion.matches);
        joins.forEach(j => j.classList.toggle('has-mist', onScreen.has(j) && !document.hidden && !motion.matches));
    }
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(items => {
            items.forEach(item => item.isIntersecting ? onScreen.add(item.target) : onScreen.delete(item.target));
            updateMotion();
        });
        joins.forEach(j => io.observe(j));
    }
    addEventListener('hashchange', updateCurrent);
    document.addEventListener('visibilitychange', updateMotion);
    motion.addEventListener?.('change', updateMotion);
    updateCurrent(); updateMotion();
})();
