(() => {
    const decks = [
        ['#nav-tracks', '#fairy-deck', 'deck', '#fairy-playback-status'],
        ['#prav-tracks', '#prav-deck', 'prav', '#prav-status'],
    ].map(([section, deck, ids, status]) =>
        [document.querySelector(section), document.querySelector(deck), ids, status])
        .filter(([section, deck]) => section && deck);
    const players = decks.map(([, deck]) => deck.querySelector('audio'));
    decks.forEach(init);
    function init([section, deck, ids, statusSelector]) {
    const audio = deck.querySelector('audio');
    const controls = deck.querySelector('.fairy-deck-interface');
    const canvas = deck.querySelector('#' + ids + '-spectrum');
    const button = deck.querySelector('#' + ids + '-play');
    const timeline = deck.querySelector('#' + ids + '-position');
    const title = deck.querySelector('#' + ids + '-track-title');
    const elapsed = deck.querySelector('#' + ids + '-elapsed');
    const duration = deck.querySelector('#' + ids + '-duration');
    const status = deck.querySelector(statusSelector);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const g = canvas.getContext('2d');
    let current, ctx, analyser, signal, spectrum, frame = 0, previousDraw = 0, selection = 0;
    let visible = true;
    controls.hidden = false;
    const label = () => current?.dataset.track || '';
    const fmt = (secs) => {
        const t = Math.max(0, Math.floor(secs || 0));
        return Math.floor(t / 60) + ':' + String(t % 60).padStart(2,'0');
    };
    function notify(message, error = false) {
        status.classList.toggle('is-error', error);
        status.textContent = message;
    }
    function syncTransport() {
        const playing = !audio.paused && !audio.ended;
        button.classList.toggle('is-playing', playing);
        button.setAttribute('aria-label', playing ? 'Пауза' : 'Воспроизвести');
        const valid = Number.isFinite(audio.duration) && audio.duration > 0;
        timeline.disabled = !valid;
        timeline.value = valid ? Math.round((audio.currentTime / audio.duration) * 1000) : 0;
        elapsed.value = fmt(audio.currentTime);
        duration.value = valid ? fmt(audio.duration) : '—';
        if (valid) timeline.setAttribute('aria-valuetext', fmt(audio.currentTime) + ' из ' + fmt(audio.duration));
        else timeline.removeAttribute('aria-valuetext');
    }
    function sizeCanvas() {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
        if (!w || !h) return false;
        if (canvas.width !== w) canvas.width = w;
        if (canvas.height !== h) canvas.height = h;
        return true;
    }
    function draw(active) {
        if (!g || !sizeCanvas()) return;
        const w = canvas.width, h = canvas.height;
        g.clearRect(0, 0, w, h);
        if (!active || !analyser) {
            g.strokeStyle='#77cfca9a';g.lineWidth=Math.max(1,h/65);
            g.beginPath();g.moveTo(0,h*.55);g.lineTo(w,h*.55);g.stroke();
            return;
        }
        analyser.getByteTimeDomainData(signal);
        analyser.getByteFrequencyData(spectrum);
        const bars = 36;
        const ink = g.createLinearGradient(0,h,0,0);
        ink.addColorStop(0,'#26777d55');ink.addColorStop(.6,'#33e6cd95');ink.addColorStop(1,'#f5e681de');
        g.fillStyle=ink;
        for (let i=0;i<bars;i++) {
            const x=i*w/bars, index=Math.min(spectrum.length-1,Math.round(2+i*1.27));
            const strength=Math.pow(spectrum[index]/255,2);
            const height=Math.max(1,h*.68*strength);
            g.fillRect(x,h-height,Math.max(1,w/bars-2),height);
        }
        const mid=h*.46, gain=h*.62;
        g.beginPath();
        for (let i=0;i<256;i++) {
            const x=i*w/255,y=mid+(signal[i*2]-128)/128*gain;
            if(i)g.lineTo(x,y);else g.moveTo(x,y);
        }
        g.lineWidth=Math.max(1.6,h/31);g.strokeStyle='#98fff4';
        g.shadowColor='#45ffec';g.shadowBlur=h*.14;g.stroke();g.shadowBlur=0;
    }
    function energized() {
        return Boolean(analyser && g && visible && !document.hidden && !motion.matches && !audio.paused && !audio.ended);
    }
    function tick(ts) {
        frame = 0;
        if (!energized()) {draw(false);return;}
        if (ts-previousDraw>=28) {draw(true);previousDraw=ts;}
        frame=requestAnimationFrame(tick);
    }
    function syncCanvas() {
        if (energized()) {if(!frame)frame=requestAnimationFrame(tick);}
        else {if(frame)cancelAnimationFrame(frame);frame=0;draw(false);}
    }
    function ensureSpectrum() {
        if (!g || motion.matches) return;
        const AudioEngine = window.AudioContext || window.webkitAudioContext;
        if (!AudioEngine) return;
        try {
            ctx ||= new AudioEngine();
            const connect = () => {
                if (analyser || ctx.state !== 'running') return;
                const a=ctx.createAnalyser();
                a.fftSize=1024;a.smoothingTimeConstant=.72;
                // Send audio to the speakers through the same analyser that feeds the canvas.
                a.connect(ctx.destination);
                ctx.createMediaElementSource(audio).connect(a);
                analyser=a;signal=new Uint8Array(a.fftSize);spectrum=new Uint8Array(a.frequencyBinCount);
                syncCanvas();
            };
            if(ctx.state==='running')connect();
            else ctx.resume().then(connect).catch(()=>{});
        } catch (_) {
            // Native audio still plays when the device cannot supply visualization data.
        }
    }
    function start(link) {
        if(!link)return;
        const run = ++selection;
        if(current!==link){
            current?.removeAttribute('aria-current');
            current=link;
            link.setAttribute('aria-current','true');
            audio.src=link.href;
        } else if(audio.error) audio.load();
        deck.classList.add('has-selection');
        title.textContent=label();
        notify('Выбран трек: '+label());
        ensureSpectrum();
        audio.play()?.catch(err=>{
            if(run!==selection || err.name==='AbortError')return;
            notify(audio.error ? 'Не удалось загрузить трек. Можно скачать MP3.' : 'Нажми воспроизведение ещё раз.',true);
        });
        syncTransport();
    }
    section.addEventListener('click', event => {
        const link=event.target.closest('a[data-track]');
        if(!link || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
        event.preventDefault();start(link);
    });
    button.addEventListener('click',()=>{
        if(audio.paused || audio.ended)start(current || section.querySelector('a[data-track]'));
        else audio.pause();
    });
    timeline.addEventListener('input',()=>{
        if(!timeline.disabled && Number.isFinite(audio.duration))audio.currentTime=Number(timeline.value)/1000*audio.duration;
    });
    for(const e of ['timeupdate','durationchange','loadedmetadata','play','pause','ended','emptied'])audio.addEventListener(e,syncTransport);
    audio.addEventListener('play',()=> players.forEach(other=>{
        if(other!==audio && !other.paused)other.pause();
    }));
    audio.addEventListener('playing',()=>{notify('Сейчас играет: '+label());syncCanvas();});
    audio.addEventListener('pause',syncCanvas);
    audio.addEventListener('ended',()=>{notify('Прослушано: '+label());syncCanvas();});
    audio.addEventListener('error',()=>{if(current)notify('Не удалось загрузить: '+label()+'. Попробуй скачать MP3.',true);syncCanvas();});
    if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;syncCanvas();}).observe(deck);
    if('ResizeObserver' in window)new ResizeObserver(syncCanvas).observe(canvas);
    document.addEventListener('visibilitychange',syncCanvas);
    motion.addEventListener?.('change',syncCanvas);
    syncTransport();syncCanvas();
    }
})();
