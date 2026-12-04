(() => {
    const dialog = document.getElementById("clipDialog");
    if (!dialog || typeof dialog.showModal !== "function") return;
    const title = document.getElementById("clipDialogTitle");
    const direct = document.getElementById("clipDirect");
    const slot = document.getElementById("clipFrame");
    const background = document.getElementById("bgMusic");
    let opener = null;
    let resumeBackground = false;

    document.querySelectorAll(".clip-poster[data-clip-title]").forEach(link => {
        const match = /^https:\/\/www\.tiktok\.com\/@notesiskareotus\/video\/(\d+)$/.exec(link.href);
        if (!match) return;
        link.addEventListener("click", event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || dialog.open) return;
            event.preventDefault();
            opener = link;
            resumeBackground = Boolean(background && !background.paused);
            background?.pause();

            title.textContent = link.dataset.clipTitle;
            direct.href = link.href;
            const frame = document.createElement("iframe");
            frame.title = link.dataset.clipTitle;
            frame.allow = "autoplay; fullscreen; picture-in-picture";
            frame.allowFullscreen = true;
            frame.src = "https://www.tiktok.com/player/v1/" + match[1] + "?autoplay=1&rel=0";
            slot.replaceChildren(frame);
            dialog.showModal();
        });
    });
    dialog.addEventListener("close", () => {
        slot.replaceChildren();
        direct.removeAttribute("href");
        if (resumeBackground && background) background.play().catch(() => {});
        resumeBackground = false;
        opener?.focus({preventScroll: true});
        opener = null;
    });
})();
