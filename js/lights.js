(() => {
    if (!("IntersectionObserver" in window)) return;
    const hero = document.querySelector(".artist-home .hero-section");
    if (hero) {
        let onScreen = false;
        const sync = () => hero.toggleAttribute("data-lights-paused", !onScreen || document.hidden);
        const eye = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); });
        eye.observe(hero);
        document.addEventListener("visibilitychange", sync);
    }
    const kindler = new IntersectionObserver(entries => {
        entries.forEach(({target, isIntersecting}) => {
            if (!isIntersecting) return;
            target.classList.add("isk-kindled");
            kindler.unobserve(target);
        });
    }, {threshold: .24});
    document.querySelectorAll(".artist-home :is(.chapter-heading,.clip-heading,.clip-poster)")
        .forEach(item => kindler.observe(item));
})();
