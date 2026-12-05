(() => {
    const home = document.querySelector(".artist-home");
    const nav = home?.querySelector(".site-nav");
    const rail = nav?.querySelector(".page-emberline");
    if (!rail) return;
    const motion = matchMedia("(prefers-reduced-motion: no-preference) and (forced-colors: none)");
    const selectors = [
        ".clip-heading", ".chapter-heading", "#about > .section-title", "#projects > .section-title",
        ".clip-card", ".worlds-heading", ".world-seals", ".platform-strip", ".album-card",
        "#about .about-image", "#about .description-box", ".project-card", "#orders > .section-lead",
        ".order-offer", ".orders-panel > h3", ".order-steps > li", ".artist-footer .footer-links"
    ].join(",");
    const groups = ".clip-grid,.album-grid,.projects-grid,.order-offers,.order-steps,.about-container";
    const nodes = [...home.querySelectorAll(selectors)];
    let observer, raf = 0, sizeObserver;
    const draw = () => {
        raf = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        let progress = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
        rail.style.transform = "scaleX(" + progress.toFixed(4) + ")";
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const sync = () => {
        nav.classList.toggle("has-emberline", motion.matches);
        if (!motion.matches) {
            observer?.disconnect();
            sizeObserver?.disconnect();
            if (raf) cancelAnimationFrame(raf);
            raf = 0;
            window.removeEventListener("scroll", queue);
            window.removeEventListener("resize", queue);
            return;
        }
        window.addEventListener("scroll", queue, {passive:true});
        window.addEventListener("resize", queue, {passive:true});
        if ("ResizeObserver" in window) {
            sizeObserver ||= new ResizeObserver(queue);
            sizeObserver.observe(home);
        }
        queue();
        if (!("IntersectionObserver" in window)) return;
        observer ||= new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const node = entry.target;
                if (node.parentElement.matches(groups)) {
                    const order = Array.prototype.indexOf.call(node.parentElement.children, node);
                    node.style.setProperty("--scene-delay", Math.min(150, order * 48) + "ms");
                }
                node.classList.add("choreo-seen");
                observer.unobserve(node);
            });
        }, {threshold:.12});
        nodes.filter(node => !node.classList.contains("choreo-seen")).forEach(node => observer.observe(node));
    };
    motion.addEventListener?.("change", sync);
    sync();
})();
