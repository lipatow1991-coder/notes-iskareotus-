(() => {
    const canonical = document.querySelector('link[rel="canonical"]');
    const page = new URL(canonical?.href || location.href);
    page.search = "";
    document.querySelectorAll(".clip-card[id^='clip-']").forEach(card => {
        const group = card.querySelector(".clip-share");
        if (!group) return;
        const button = group.querySelector("button");
        const fallback = group.querySelector("label");
        const field = fallback.querySelector("input");
        const status = group.querySelector("[role='status']");
        const link = new URL(page);
        link.hash = card.id;
        field.value = link.href;
        group.hidden = false;
        button.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(link.href);
                fallback.hidden = true;
                status.textContent = "Ссылка скопирована";
            } catch {
                fallback.hidden = false;
                status.textContent = "Скопируйте выделенную ссылку вручную.";
                field.focus();
                field.select();
            }
        });
    });
})();
