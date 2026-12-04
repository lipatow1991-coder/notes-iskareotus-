(() => {
    const nav = document.querySelector(".artist-home .site-nav");
    if (!nav) return;
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const sections = [...document.querySelectorAll("main > section[id]")];
    if (!sections.length) return;
    let frame = 0;
    const sync = () => {
        frame = 0;
        const readingLine = Math.max(nav.getBoundingClientRect().bottom + 32, window.innerHeight * 0.24);
        const visible = sections.find(section => {
            const box = section.getBoundingClientRect();
            return box.top <= readingLine && box.bottom > readingLine;
        });
        links.forEach(link => {
            if (visible && link.hash === "#" + visible.id) link.setAttribute("aria-current","location");
            else link.removeAttribute("aria-current");
        });
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(sync); };
    window.addEventListener("scroll", queue, {passive:true});
    window.addEventListener("resize", queue, {passive:true});
    window.addEventListener("hashchange", queue);
    window.addEventListener("pageshow", queue);
    if ("ResizeObserver" in window) {
        const observer = new ResizeObserver(queue);
        sections.forEach(section => observer.observe(section));
    }
    queue();
})();
