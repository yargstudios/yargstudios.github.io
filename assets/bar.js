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
