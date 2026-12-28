(() => {
  'use strict';
  const mobile = matchMedia('(max-width:820px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const tracks = [...document.querySelectorAll('.cards,.jobs,.mini-grid,.ram-shot-grid,.ram-clip-grid')].filter(t => t.children.length > 2);
  tracks.forEach((track, number) => {
    const slides = [...track.children];
    const heading = track.previousElementSibling;
    const section = track.closest('section');
    const sectionLabel = (heading && (heading.matches('h2,h3') ? heading.textContent : heading.querySelector('h2,h3')?.textContent)) || section?.querySelector('h2')?.textContent || 'Projetos';
    const label = sectionLabel.trim();
    track.id ||= 'mobile-rail-' + (number + 1);
    track.classList.add('mobile-rail');
    const bar = document.createElement('div');
    bar.className = 'ram-carousel-controls mobile-rail-controls';
    const prev = document.createElement('button'), next = document.createElement('button'), toggle = document.createElement('button');
    const count = document.createElement('span');
    prev.type = next.type = toggle.type = 'button';
    prev.className = next.className = 'rail-step';
    toggle.className = 'rail-toggle';
    prev.textContent = '←'; next.textContent = '→';
    prev.setAttribute('aria-label', 'Anterior: ' + label); next.setAttribute('aria-label', 'Próximo: ' + label);
    for (const button of [prev,next,toggle]) button.setAttribute('aria-controls',track.id);
    count.className = 'ram-carousel-count'; count.setAttribute('aria-live','polite');
    toggle.textContent = 'Ver tudo'; toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-label','Ver tudo: ' + label);
    bar.append(prev,count,next,toggle);
    if (heading?.classList.contains('ram-gallery-category')) {
      const row = document.createElement('div'); row.className = 'ram-category-row';
      heading.before(row); row.append(heading,bar);
    } else { track.before(bar); }
    let active = 0, lastActive = 0, expanded = false, pending = false;
    function indexAtScroll() {
      if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) return slides.length - 1;
      const left = track.getBoundingClientRect().left + 3;
      let nearest = 0, distance = Infinity;
      slides.forEach((slide, i) => { const d = Math.abs(slide.getBoundingClientRect().left-left); if(d<distance){nearest=i;distance=d;} });
      return nearest;
    }
    function update() {
      pending = false;
      if (!mobile.matches) return;
      if (expanded) {
        count.textContent = slides.length + ' itens';
      } else {
        active = indexAtScroll();
        const value = (active+1) + ' / ' + slides.length;
        if (count.textContent !== value) count.textContent = value;
        prev.disabled = active === 0; next.disabled = active === slides.length - 1;
      }
    }
    function move(i, instant=false) {
      if (!mobile.matches || expanded) return;
      i=Math.max(0,Math.min(slides.length-1,i));
      const left = i === 0 ? 0 : i === slides.length-1 ? track.scrollWidth-track.clientWidth : track.scrollLeft+slides[i].getBoundingClientRect().left-track.getBoundingClientRect().left-3;
      track.scrollTo({left,behavior:instant||reduced.matches?'instant':'smooth'});
    }
    function syncPresentation() {
      track.classList.toggle('rail-expanded',expanded);
      bar.classList.toggle('rail-expanded-controls',expanded);
      toggle.setAttribute('aria-expanded',String(expanded));
      toggle.textContent=expanded?'Ver menos':'Ver tudo';
      toggle.setAttribute('aria-label',(expanded?'Ver menos: ':'Ver tudo: ')+label);
      prev.hidden=next.hidden=expanded;
      if(mobile.matches){
        track.setAttribute('role','region');
        track.setAttribute('aria-label',(expanded?'Lista: ':'Carrossel: ')+label);
        if(expanded) track.removeAttribute('tabindex'); else track.tabIndex=0;
        update();
      } else {
        track.removeAttribute('tabindex');track.removeAttribute('role');track.removeAttribute('aria-label');track.scrollLeft=0;
      }
    }
    toggle.addEventListener('click', () => {
      if (!mobile.matches) return;
      if (!expanded) { lastActive=active;expanded=true;syncPresentation();track.scrollLeft=0; }
      else { expanded=false;syncPresentation();move(lastActive,true);requestAnimationFrame(update); }
    });
    prev.addEventListener('click',()=>move(active-1));next.addEventListener('click',()=>move(active+1));
    track.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update);}}, {passive:true});
    track.addEventListener('keydown',e=>{
      if(e.target!==track||!mobile.matches||expanded)return;
      if(e.key==='ArrowLeft'){e.preventDefault();move(active-1);}
      if(e.key==='ArrowRight'){e.preventDefault();move(active+1);}
      if(e.key==='Home'){e.preventDefault();move(0);}
      if(e.key==='End'){e.preventDefault();move(slides.length-1);}
    });
    mobile.addEventListener?.('change',syncPresentation);
    if('ResizeObserver' in window) new ResizeObserver(update).observe(track);
    syncPresentation();
  });
})();
