(() => {
    const section = document.querySelector('#nav-tracks');
    const player = document.querySelector('#fairy-album-audio');
    const status = document.querySelector('#fairy-playback-status');
    if (!section || !player || !status) return;

    let current = null;
    let selection = 0;
    const label = () => current?.dataset.track || '';
    const announce = (words) => { status.textContent = words; };
    section.addEventListener('click', (event) => {
        const link = event.target.closest('a[data-track]');
        if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const run = ++selection;
        if (current !== link) {
            current?.removeAttribute('aria-current');
            current = link;
            current.setAttribute('aria-current','true');
            player.src = link.href;
        } else if (player.error) {
            player.load();
        }
        player.hidden = false;
        player.setAttribute('aria-label', 'Плеер: ' + label());
        announce('Выбран трек: ' + label());
        const play = player.play();
        if (play?.catch) {
            play.catch((error) => {
                if (run !== selection || error.name === 'AbortError') return;
                announce(player.error ? 'Не удалось загрузить: ' + label() + '. Попробуй скачать MP3.' : 'Нажми кнопку воспроизведения в плеере: ' + label());
            });
        }
    });
    player.addEventListener('playing', () => announce('Сейчас играет: ' + label()));
    player.addEventListener('ended', () => announce('Прослушано: ' + label()));
    player.addEventListener('error', () => {
        if (current) announce('Не удалось загрузить: ' + label() + '. Попробуй скачать MP3.');
    });
})();
