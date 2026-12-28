(() => {
  'use strict';
  for (const poster of document.querySelectorAll('[data-ram-embed]')) {
    const frame = poster.parentElement.querySelector('iframe[data-src]');
    if (!frame) continue;
    poster.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return;
      event.preventDefault();
      const url = new URL(frame.dataset.src);
      url.searchParams.set('autoplay','1');
      frame.src = url.href;
      frame.hidden = false;
      poster.hidden = true;
      frame.focus();
    });
  }
})();
