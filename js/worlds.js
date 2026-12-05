(() => {
    const worlds = document.querySelector(".worlds");
    if (!worlds) return;
    const group = worlds.querySelector(".world-seals");
    const buttons = [...group.querySelectorAll("button[data-world]")];
    const panels = buttons.map(button => document.getElementById(button.getAttribute("aria-controls")));
    if (panels.some(panel => !panel || !worlds.contains(panel))) return;

    buttons.forEach((button, index) => {
        button.addEventListener("click", () => {
            if (button.getAttribute("aria-pressed") === "true") return;
            buttons.forEach((seal, i) => {
                const active = i === index;
                seal.setAttribute("aria-pressed", String(active));
                seal.classList.toggle("world-seal-struck", active);
                panels[i].classList.toggle("world-reveal", active);
                panels[i].hidden = !active;
            });
        });
    });
    group.hidden = false;
    worlds.querySelector(".worlds-intro").hidden = false;
})();
