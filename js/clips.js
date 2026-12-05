(() => {
    const dialog = document.getElementById("clipDialog");
    if (!dialog || typeof dialog.showModal !== "function") return;
    const title = document.getElementById("clipDialogTitle");
    const direct = document.getElementById("clipDirect");
    const slot = document.getElementById("clipFrame");
    const background = document.getElementById("bgMusic");
    let opener = null;
    let clip = null;
    let resumeBackground = false;

    document.querySelectorAll(".clip-poster[data-clip-title]").forEach(link => {
        if (!/^videos\/(spires|ashes|legion)\.mp4$/.test(link.getAttribute("href"))) return;
        link.addEventListener("click", event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || dialog.open) return;
            event.preventDefault();
            opener = link;
            resumeBackground = Boolean(background && !background.paused);
            background?.pause();

            title.textContent = link.dataset.clipTitle;
            dialog.dataset.frame = link.getAttribute("href").slice(7, -4);
            direct.href = link.href;
            clip = document.createElement("video");
            clip.controls = true;
            clip.playsInline = true;
            clip.preload = "none";
            clip.setAttribute("aria-label", link.dataset.clipTitle);
            clip.src = link.href;
            slot.replaceChildren(clip);
            dialog.showModal();
            clip.play().catch(() => {});
        });
    });
    dialog.addEventListener("close", () => {
        if (clip) {
            clip.pause();
            clip.removeAttribute("src");
            clip.load();
            clip = null;
        }
        slot.replaceChildren();
        direct.removeAttribute("href");
        if (resumeBackground && background) background.play().catch(() => {});
        resumeBackground = false;
        opener?.focus({preventScroll: true});
        opener = null;
    });
})();
