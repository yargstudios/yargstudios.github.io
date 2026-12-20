/* the top bar is just the logo in the corner: it takes you home (nothing to open any more) */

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
  function seen() { if (!real || document.prerendering) return; shown = true; try { sessionStorage.removeItem('yarg.last'); } catch (e) {} save(); }
  addEventListener('pageshow', seen); document.addEventListener('prerenderingchange', seen);
  // what was on screen, not just how far down: the element a third of the way down the window (as a path from the body) and where it sat
  function anchor() {
    var el = document.elementFromPoint(innerWidth / 2, innerHeight / 3), path = [];
    while (el && el !== document.body && el.parentElement) { path.unshift([].indexOf.call(el.parentElement.children, el)); el = el.parentElement; }
    if (el !== document.body) return null;
    var t = document.body; path.forEach(function (i) { t = t.children[i]; });
    return { path: path, top: t.getBoundingClientRect().top };
  }
  // where you are is saved all along (when the page shows, as you scroll, and as you leave), each time with the time, so it's never out of date
  function save() { if (!shown) return; try { sessionStorage.setItem('yarg.a:' + location.pathname, JSON.stringify({ a: anchor(), y: scrollY, t: Date.now() })); } catch (e) {} }
  var st; addEventListener('scroll', function () { clearTimeout(st); st = setTimeout(save, 120); }, { passive: true });
  addEventListener('pagehide', function () { if (!shown) return; save(); try { sessionStorage.setItem('yarg.last', JSON.stringify({ p: location.pathname, t: Date.now() })); } catch (e) {} });
  function fromDesk() { try { var r = new URL(document.referrer); return r.origin === location.origin && r.pathname === '/'; } catch (err) { return false; } }
  var logo = document.querySelector('.bar .home');
  if (logo) logo.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; if (fromDesk() && history.length > 1) { e.preventDefault(); history.back(); } });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Backspace' || e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input,textarea,select,[contenteditable]')) return;
    e.preventDefault();
    if (fromDesk() && history.length > 1) history.back(); else location.href = '/';
  });
})();

/* light and dark: the sun/moon button in the top right corner. What you pick is kept (on this browser) for every page;
   until you pick, the site follows the device's own light or dark setting. The front page swaps its night sky for a day sky. */
(function () {
  var root = document.documentElement, KEY = 'yarg.theme', dev = matchMedia('(prefers-color-scheme: dark)');
  function picked() { try { var t = localStorage.getItem(KEY); return t === 'light' || t === 'dark' ? t : null; } catch (e) { return null; } }
  function want() { return picked() || (dev.matches ? 'dark' : 'light'); }
  function label() { if (btn) btn.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'); }
  function apply(t, smooth) {
    if (root.dataset.theme === t) return;
    var go = function () { root.dataset.theme = t; label(); dispatchEvent(new CustomEvent('yargtheme', { detail: t })); };
    // pages fade from one to the other (the front page fades its skies itself)
    if (smooth && document.startViewTransition && !document.body.classList.contains('desk') && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(go); else go();
  }
  var btn = null, bar = document.querySelector('.bar');
  if (bar) {
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'theme-btn';
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="themeCut"><rect x="-6" y="-6" width="36" height="36" fill="#fff"/><circle class="moon-cut" cx="17" cy="7" r="6" fill="#000"/></mask></defs>' +
      '<circle class="sun-core" cx="12" cy="12" r="5" fill="currentColor" mask="url(#themeCut)"/>' +
      '<g class="sun-rays" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 1.6v2.2M12 20.2v2.2M1.6 12h2.2M20.2 12h2.2M4.65 4.65l1.55 1.55M17.8 17.8l1.55 1.55M4.65 19.35l1.55-1.55M17.8 6.2l1.55-1.55"/></g></svg>';
    btn.addEventListener('click', function () { var t = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(KEY, t); } catch (e) {} apply(t, true); });
    btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); // (not the start of a selection box on the front page)
    bar.append(btn);
  }
  apply(want(), false); label();
  // the device switches between light and dark (at sunset, say): followed, unless you've picked one yourself
  dev.addEventListener && dev.addEventListener('change', function () { if (!picked()) apply(want(), true); });
  // picked in another tab, or on the front page while this page waits in its window there: follow along
  addEventListener('storage', function (e) { if (e.key === KEY) apply(want(), false); });
  addEventListener('pageshow', function () { apply(want(), false); });
})();
