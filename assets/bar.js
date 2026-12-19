/* the top bar stays tucked away as just the logo; point at the logo (or tap it) to open it.
   Once open it stays open while the pointer is anywhere near it (a generous margin round it), so a slip of the mouse doesn't fold it. */
(function () {
  var bar = document.querySelector('.bar'); if (!bar) return;
  var inn = bar.querySelector('.bar-in'), home = bar.querySelector('.home'), open = false, t, mx = -1, my = -1, mouse = false;
  var NEAR = 56; // pixels of slack round the bar (and round the AnyItem menu while it's open)
  function set() { bar.classList.toggle('mini', !open); }
  function close() { clearTimeout(t); open = false; set(); }
  function within(el, x, y, pad) { var r = el.getBoundingClientRect(); return r.width && x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; }
  function near(x, y) { var m = inn.querySelector('.dd-menu'); return within(inn, x, y, NEAR) || (m && getComputedStyle(m).visibility !== 'hidden' && within(m, x, y, NEAR / 2)); }
  inn.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(t); open = true; set(); });
  document.addEventListener('pointermove', function (e) {
    mouse = e.pointerType === 'mouse'; mx = e.clientX; my = e.clientY;
    if (!open || !mouse || inn.matches(':focus-within')) return;
    if (near(mx, my)) clearTimeout(t); else { clearTimeout(t); t = setTimeout(function () { if (!near(mx, my)) close(); }, 90); }
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { if (open && !inn.matches(':focus-within')) close(); });
  addEventListener('scroll', function () { if (open && !inn.matches(':focus-within') && !(mouse && near(mx, my))) close(); }, { passive: true });
  inn.addEventListener('focusin', function () { open = true; set(); });
  inn.addEventListener('focusout', function (e) { if (!inn.contains(e.relatedTarget)) close(); });
  // a touch screen has no pointing: the first tap on the logo opens the bar, the next one goes home
  var wasMini = false; // (read as the finger lands: focus opens the bar before the click arrives)
  home.addEventListener('pointerdown', function () { wasMini = bar.classList.contains('mini'); });
  home.addEventListener('click', function (e) { if (wasMini || bar.classList.contains('mini')) { wasMini = false; e.preventDefault(); open = true; set(); } });
  document.addEventListener('click', function (e) { if (open && !inn.contains(e.target)) close(); });
  set();
})();

/* the little scenes above feature notes act out once as they scroll into view */
(function () {
  var s = document.querySelectorAll('.ic'); if (!s.length || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { var c = e.target.closest('.card,.feat'); c.classList.add('play'); io.unobserve(e.target); setTimeout(function () { c.classList.remove('play'); }, 2200); } });
  }, { threshold: 0.9 });
  s.forEach(function (el) { if (el.closest('.card,.feat')) io.observe(el); });
})();

/* the front page is a desktop: each page remembers how far down you were (so closing it back into its icon shows what you saw),
   and Backspace goes back to the desktop when that's where you came from */
(function () {
  if (location.pathname === '/') return;
  // only a page someone actually had open counts: not the quiet copies the desktop loads behind the scenes (in a frame, or built ahead of time)
  var real = window.top === window, shown = false;
  function seen() { if (!real || document.prerendering) return; shown = true; try { sessionStorage.removeItem('yarg.last'); } catch (e) {} }
  addEventListener('pageshow', seen); document.addEventListener('prerenderingchange', seen);
  addEventListener('pagehide', function () { if (!shown) return; try { sessionStorage.setItem('yarg.y:' + location.pathname, String(scrollY)); sessionStorage.setItem('yarg.last', JSON.stringify({ p: location.pathname, t: Date.now() })); } catch (e) {} });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Backspace' || e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input,textarea,select,[contenteditable]')) return;
    var fromDesk = false; try { fromDesk = new URL(document.referrer).origin === location.origin && new URL(document.referrer).pathname === '/'; } catch (err) {}
    e.preventDefault();
    if (fromDesk && history.length > 1) history.back(); else location.href = '/';
  });
})();
