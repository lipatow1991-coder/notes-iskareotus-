(() => {
    const form = document.querySelector('#artist-feedback');
    const field = document.querySelector('#feedback-message');
    const kind = document.querySelector('#feedback-topic');
    const count = document.querySelector('#feedback-count');
    const status = document.querySelector('#feedback-status');
    const copy = document.querySelector('#feedback-copy');
    const support = document.querySelector('#support-contact');
    const draft = () => ['NOTES ISKAREOTUS | ' + kind.value, field.value.trim()].join('\n\n');
    if (form && field && kind && count && copy && status) {
        const updateCount = () => { count.textContent = field.value.length + ' / ' + field.maxLength; };
        const hasText = () => {
            field.setCustomValidity(field.value.trim() ? '' : 'Напиши несколько слов перед отправкой.');
            return form.reportValidity();
        };
        field.addEventListener('input', () => {
            field.setCustomValidity('');
            status.textContent = '';
            updateCount();
        });
        form.addEventListener('submit', event => {
            if (!hasText()) event.preventDefault();
            else status.textContent = 'Проверь черновик и нажми «Отправить» в Telegram.';
        });
        form.addEventListener('formdata', event => event.formData.set('text', draft()));
        copy.hidden = !navigator.clipboard?.writeText;
        copy.addEventListener('click', async () => {
            if (!hasText()) return;
            try {
                await navigator.clipboard.writeText(draft());
                status.textContent = 'Черновик скопирован.';
            } catch {
                field.focus();
                field.select();
                status.textContent = 'Не удалось скопировать автоматически. Текст выделен для копирования.';
            }
        });
        updateCount();
    }
    if (support) {
        const url = new URL(support.href);
        url.searchParams.set('text', 'Привет! Хочу поддержать NOTES ISKAREOTUS. Подскажи, пожалуйста, как это сделать.');
        support.href = url.href;
    }
})();
