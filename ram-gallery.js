(() => {
  'use strict';
  for (const gallery of document.querySelectorAll('.ram-media-gallery')) {
    // Enhance each native mobile scroller with position and accessible navigation.
    const mobile = matchMedia('(max-width:820px)');
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    let carouselNumber = 0;
    for (const track of gallery.querySelectorAll('.ram-shot-grid,.ram-clip-grid')) {
      const slides = [...track.children];
      const heading = track.previousElementSibling;
      const sectionLabel = heading ? heading.textContent.trim() : 'Galeria';
      track.id = 'ram-carousel-' + (++carouselNumber);
      const bar = document.createElement('div');
      bar.className = 'ram-carousel-controls';
      const prev = document.createElement('button'), next = document.createElement('button');
      const count = document.createElement('span');
      prev.type = next.type = 'button';
      prev.textContent = '←'; next.textContent = '→';
      prev.setAttribute('aria-label', 'Anterior: ' + sectionLabel);
      next.setAttribute('aria-label', 'Próximo: ' + sectionLabel);
      prev.setAttribute('aria-controls', track.id); next.setAttribute('aria-controls', track.id);
      count.className = 'ram-carousel-count'; count.setAttribute('aria-live', 'polite');
      bar.append(prev, count, next); track.before(bar);
      let active = 0, pending = false;
      function currentIndex() {
        if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) return slides.length - 1;
        const left = track.getBoundingClientRect().left + 3;
        let nearest = 0, distance = Infinity;
        slides.forEach((slide, i) => {
          const d = Math.abs(slide.getBoundingClientRect().left - left);
          if (d < distance) { nearest = i; distance = d; }
        });
        return nearest;
      }
      function update() {
        pending = false;
        if (!mobile.matches) return;
        active = currentIndex();
        const label = (active + 1) + ' / ' + slides.length + ' · Deslize';
        if (count.textContent !== label) count.textContent = label;
        prev.disabled = active === 0; next.disabled = active === slides.length - 1;
      }
      function move(i) {
        if (!mobile.matches) return;
        i = Math.max(0, Math.min(slides.length - 1, i));
        const left = i === slides.length - 1 ? track.scrollWidth - track.clientWidth :
          track.scrollLeft + slides[i].getBoundingClientRect().left - track.getBoundingClientRect().left - 3;
        track.scrollTo({left, behavior: reduced.matches ? 'instant' : 'smooth'});
      }
      function configure() {
        if (mobile.matches) {
          track.tabIndex = 0; track.setAttribute('role', 'region');
          track.setAttribute('aria-label', 'Carrossel: ' + sectionLabel);
          update();
        } else {
          track.removeAttribute('tabindex'); track.removeAttribute('role'); track.removeAttribute('aria-label');
          track.scrollLeft = 0;
        }
      }
      track.addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(update); } }, {passive:true});
      prev.addEventListener('click', () => move(active - 1));
      next.addEventListener('click', () => move(active + 1));
      track.addEventListener('keydown', e => {
        if (e.target !== track || !mobile.matches) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); move(active - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); move(active + 1); }
        if (e.key === 'Home') { e.preventDefault(); move(0); }
        if (e.key === 'End') { e.preventDefault(); move(slides.length - 1); }
      });
      mobile.addEventListener?.('change', configure);
      if ('ResizeObserver' in window) new ResizeObserver(update).observe(track);
      configure();
    }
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
      title.textContent = (index + 1) + ' / ' + shots.length + ' · ' + label;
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
    function stop(button) {
      const card = button.closest('.ram-clip'), image = card.querySelector('img');
      image.src = image.dataset.poster; button.setAttribute('aria-pressed', 'false');
      button.textContent = '▶ Animar'; button.setAttribute('aria-label', 'Animar clipe: ' + card.querySelector('h4').textContent);
    }
    for (const button of clips) {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') { stop(button); return; }
        for (const other of clips) if (other.getAttribute('aria-pressed') === 'true') stop(other);
        const card = button.closest('.ram-clip'), image = card.querySelector('img');
        image.src = image.dataset.animated; button.setAttribute('aria-pressed', 'true');
        button.textContent = '■ Parar'; button.setAttribute('aria-label', 'Parar clipe: ' + card.querySelector('h4').textContent);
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
