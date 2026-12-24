// Phone menu: on narrow screens the side tabs fold into a menu behind a button
// in the top right corner. The button is made here so each page only needs this script.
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
})();
