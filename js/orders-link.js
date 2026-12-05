(() => {
    const followOldOrderLink = () => {
        if (location.hash === "#orders") {
            location.replace(new URL("music-na-zakaz.html", location.href).href);
        }
    };
    followOldOrderLink();
    window.addEventListener("hashchange", followOldOrderLink);
})();
