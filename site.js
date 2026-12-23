// Shared by the home page (slideshow + viewer) and the gallery page (viewer).
  // Crossfade the hero photos every 5 seconds; hold still for people who turn off motion.
  const slides = [...document.querySelectorAll('.hero .slide')];
  let i = 0, paused = false;
  const show = n => {
    slides[i].classList.remove('on'); slides[i].querySelector('img').tabIndex = -1;
    i = (n + slides.length) % slides.length;
    slides[i].classList.add('on'); slides[i].querySelector('img').tabIndex = 0;
  };
  if (slides.length) slides[0].classList.add('on');   // only the home page has the slideshow
  if (slides.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => { if (!paused) show(i + 1); }, 5000);
  }

  // Photo viewer: click a hero photo or a gallery piece to open it full size.
  // Arrows step through the photos in the same group; Esc or a click outside closes.
  const viewer = document.getElementById('viewer');
  const vImg = viewer.querySelector('img'), vCap = viewer.querySelector('figcaption');
  let group = [], v = 0, fromHero = false;
  const caption = fig => {
    const c = fig && fig.querySelector('figcaption');
    if (!c) return '';
    const t = c.querySelector('.art-title');
    if (!t) return c.textContent.trim();
    const rest = c.textContent.replace(t.textContent, '').trim();
    return rest ? t.textContent + ' · ' + rest : t.textContent;
  };
  const open = n => {
    v = (n + group.length) % group.length;
    vImg.src = group[v].src; vImg.alt = group[v].alt; vCap.textContent = group[v].cap;
    const many = group.length > 1;
    viewer.querySelector('.prev').hidden = !many; viewer.querySelector('.next').hidden = !many;
  };
  const launch = (items, n, hero) => { group = items; fromHero = hero; if (hero) paused = true; open(n); viewer.showModal(); };
  const clickable = (el, fn) => {
    el.addEventListener('click', e => { e.preventDefault(); fn(); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  };

  // Hero
  const heroItems = slides.map(sl => { const im = sl.querySelector('img'); return { src: im.src, alt: im.alt, cap: caption(sl) }; });
  slides.forEach((sl, n) => {
    const img = sl.querySelector('img');
    img.tabIndex = n === 0 ? 0 : -1; img.setAttribute('role', 'button');
    clickable(img, () => launch(heroItems, n, true));
  });

  // Gallery rows (each row is its own group)
  document.querySelectorAll('.gallery').forEach(row => {
    const links = [...row.querySelectorAll('a[href]')];
    const items = links.map(a => { const im = a.querySelector('img'); return { src: a.href, alt: im.alt, cap: caption(a.closest('figure')) }; });
    links.forEach((a, n) => clickable(a, () => launch(items, n, false)));
  });

  viewer.querySelector('.prev').onclick = () => open(v - 1);
  viewer.querySelector('.next').onclick = () => open(v + 1);
  viewer.querySelector('.close').onclick = () => viewer.close();
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') open(v - 1); if (e.key === 'ArrowRight') open(v + 1); });
  viewer.addEventListener('close', () => { if (fromHero) { show(v); paused = false; } });
