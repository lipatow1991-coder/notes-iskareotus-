(() => {
  const page = document.body;
  const hero = document.querySelector('.hero');
  const meter = document.querySelector('.press-progress i');
  const motion = document.getElementById('press-motion');
  const audioButton = document.getElementById('press-sound');
  const copy = document.getElementById('copy-press');
  const field = document.getElementById('press-link');
  const status = document.getElementById('copy-press-status');
  const clip = document.querySelector('video');
  const canonical = document.querySelector('link[rel="canonical"]').href;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let manualPause = false;
  const applyMotion = () => {
    const quiet = reduced.matches || manualPause;
    page.toggleAttribute('data-press-quiet', quiet);
    motion.setAttribute('aria-pressed', String(quiet));
    motion.textContent = quiet ? 'Effects: off' : 'Effects: on';
    motion.disabled = reduced.matches;
  };
  motion.hidden = false;
  motion.addEventListener('click', () => { manualPause = !manualPause; applyMotion(); });
  reduced.addEventListener('change', applyMotion);
  applyMotion();
  const navItems = [...document.querySelectorAll('.press-header nav a')].map(a => [a, document.querySelector(a.hash)]);
  let current = null;
  let scrollQueued = false;
  const track = () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      const range = document.documentElement.scrollHeight - innerHeight;
      meter.style.transform = 'scaleX(' + (range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0) + ')';
      let next = null;
      for (const [link, section] of navItems) {
        if (section.getBoundingClientRect().top <= innerHeight * .35) next = link;
      }
      if (range > 0 && scrollY >= range - 4) next = navItems.at(-1)[0];
      if (next !== current) {
        current?.removeAttribute('aria-current');
        next?.setAttribute('aria-current', 'location');
        current = next;
      }
    });
  };
  addEventListener('scroll', track, {passive:true});
  addEventListener('resize', track, {passive:true});
  track();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting}) => {
        if (target === hero) { page.classList.toggle('press-outside', !isIntersecting); return; }
        if (!isIntersecting) return;
        target.classList.add('press-enter');
        observer.unobserve(target);
      });
    }, {threshold:0.09});
    observer.observe(hero);
    document.querySelectorAll('.press-scene,.press-divider').forEach(node => observer.observe(node));
  }
  let ambience, wanted = false, blocked = false;
  const refreshAudio = () => {
    const playing = Boolean(ambience && !ambience.paused);
    audioButton.setAttribute('aria-pressed', String(wanted));
    audioButton.textContent = wanted && !playing ? 'Ambient sound: on (paused)' : (playing ? 'Ambient sound: on' : 'Ambient sound: off');
  };
  const syncAudio = () => {
    if (!ambience) return;
    if (!wanted || document.hidden || blocked) { ambience.pause(); refreshAudio(); return; }
    ambience.play().then(refreshAudio).catch(err => {
      if (err.name !== 'AbortError') { wanted = false; refreshAudio(); }
    });
  };
  audioButton.hidden = false;
  audioButton.addEventListener('click', () => {
    wanted = !wanted;
    if (!ambience && wanted) {
      ambience = new Audio('sounds/ambient.mp3');
      ambience.preload = 'none'; ambience.loop = true; ambience.volume = .2;
    }
    syncAudio(); refreshAudio();
  });
  clip.addEventListener('play', () => { blocked = true; syncAudio(); });
  clip.addEventListener('pause', () => { blocked = false; syncAudio(); });
  clip.addEventListener('ended', () => { blocked = false; syncAudio(); });
  document.addEventListener('visibilitychange', () => { page.classList.toggle('press-tab-hidden', document.hidden); syncAudio(); });
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(canonical);
      field.hidden = true;
      status.textContent = 'Press kit link copied.';
    } catch {
      field.value = canonical; field.hidden = false; field.select();
      status.textContent = 'Select and copy this link.';
    }
  });
})();
