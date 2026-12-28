(() => {
  'use strict';
  for (const gallery of document.querySelectorAll('.ram-media-gallery')) {
    const shots = [...gallery.querySelectorAll('[data-shot]')];
    const dialog = gallery.querySelector('dialog');
    const picture = dialog.querySelector('.ram-lightbox-image');
    const title = dialog.querySelector('.ram-lightbox-label');
    const original = dialog.querySelector('.ram-lightbox-original');
    let index = 0, opener = null;
    function show(i) {
      index = (i + shots.length) % shots.length;
      const shot = shots[index], label = shot.dataset.label;
      picture.src = shot.href;
      picture.alt = shot.querySelector('img').alt;
      title.textContent = label;
      title.setAttribute('aria-label', label + ', captura ' + (index + 1) + ' de ' + shots.length);
      original.href = shot.href;
    }
    if (typeof dialog.showModal === 'function') {
      shots.forEach((shot, i) => shot.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault(); opener = shot; show(i); dialog.showModal();
        dialog.querySelector('.ram-lightbox-close').focus();
      }));
      dialog.querySelector('.ram-lightbox-close').addEventListener('click', () => dialog.close());
      dialog.querySelector('[data-prev]').addEventListener('click', () => show(index - 1));
      dialog.querySelector('[data-next]').addEventListener('click', () => show(index + 1));
      dialog.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
      });
      dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener('close', () => { picture.removeAttribute('src'); if (opener) opener.focus(); });
    }
    const clips = [...gallery.querySelectorAll('[data-clip]')];
    const timers = new WeakMap();
    function stop(button) {
      const card = button.closest('.ram-clip'), image = card.querySelector('img');
      clearTimeout(timers.get(button)); timers.delete(button);
      image.src = image.dataset.poster; button.setAttribute('aria-pressed', 'false');
      button.querySelector('.ram-clip-icon').textContent = '▶';
      button.setAttribute('aria-label', 'Reproduzir clipe: ' + button.dataset.clipLabel);
    }
    for (const button of clips) {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') { stop(button); return; }
        for (const other of clips) if (other.getAttribute('aria-pressed') === 'true') stop(other);
        const card = button.closest('.ram-clip'), image = card.querySelector('img');
        image.src = image.dataset.animated; button.setAttribute('aria-pressed', 'true');
        button.querySelector('.ram-clip-icon').textContent = 'Ⅱ';
        button.setAttribute('aria-label', 'Pausar clipe: ' + button.dataset.clipLabel);
        timers.set(button, setTimeout(() => stop(button), 9000));
      });
    }
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const button = entry.target.querySelector('[data-clip]');
          if (!entry.isIntersecting && button.getAttribute('aria-pressed') === 'true') stop(button);
        }
      });
      for (const button of clips) observer.observe(button.closest('.ram-clip'));
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) for (const button of clips) if (button.getAttribute('aria-pressed') === 'true') stop(button);
    });
  }
})();
