// Phone menu: on narrow screens the side tabs fold into a menu behind a button
// in the top right corner that slides away as you read down and back when you scroll up, and a quiet up arrow appears once you've scrolled
// down a long page. Both buttons are made here so each page only needs this script.
(() => {
  const tabs = document.querySelector('nav.tabs');
  if (!tabs) return;
  tabs.id = tabs.id || 'site-menu';
  const btn = document.createElement('button');
  btn.className = 'menu-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Menu');
  btn.setAttribute('aria-controls', tabs.id);
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<span></span><span></span><span></span>';
  tabs.before(btn);

  const setOpen = open => {
    tabs.classList.toggle('open', open);
    btn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  };
  btn.addEventListener('click', () => {
    const open = !tabs.classList.contains('open');
    setOpen(open);
    if (open) tabs.querySelector('a').focus();
  });
  // Esc closes and puts focus back on the button; a tap outside the menu closes it.
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && tabs.classList.contains('open')) { setOpen(false); btn.focus(); }
  });
  document.addEventListener('click', e => {
    if (tabs.classList.contains('open') && !tabs.contains(e.target) && !btn.contains(e.target)) setOpen(false);
  });
  // Close it when the screen widens back to the side tabs.
  matchMedia('(min-width: 701px)').addEventListener('change', e => { if (e.matches) setOpen(false); });

  // Back to top: shows after scrolling about a screen and a half. One tap scrolls all the way up.
  // Focus moves to the menu button first, then the scroll starts: moving focus after starting a
  // smooth scroll can stop the scroll on phones, which made the arrow need a second tap.
  const up = document.createElement('button');
  up.className = 'to-top';
  up.type = 'button';
  up.setAttribute('aria-label', 'Back to top');
  up.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.append(up);
  // Newspaper style: hide the menu button while reading down, bring it back on a small scroll up.
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    up.classList.toggle('show', y > innerHeight * 1.5);
    if (y < 80) btn.classList.remove('away');
    else if (y > lastY + 4 && !tabs.classList.contains('open')) btn.classList.add('away');
    else if (y < lastY - 4) btn.classList.remove('away');
    if (Math.abs(y - lastY) > 4) lastY = y;
  };
  btn.addEventListener('focus', () => btn.classList.remove('away'));
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  up.addEventListener('click', () => {
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    btn.focus({ preventScroll: true });
    scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    // Safety net: if the scroll stops short without the reader touching the page, finish it.
    let touched = false;
    const mark = () => { touched = true; };
    addEventListener('touchstart', mark, { once: true, passive: true });
    addEventListener('wheel', mark, { once: true, passive: true });
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      removeEventListener('touchstart', mark); removeEventListener('wheel', mark);
      removeEventListener('scrollend', finish);
      if (!touched && scrollY > 0) scrollTo({ top: 0, behavior: 'auto' });
    };
    addEventListener('scrollend', finish, { once: true });
    setTimeout(finish, 2000);   // for browsers without scrollend, and in case it never fires
  });
})();
