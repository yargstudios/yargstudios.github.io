/* the top bar tucks itself away into just the logo once you scroll down; point at the logo (or tap it) to bring it back */
(function () {
  var bar = document.querySelector('.bar'); if (!bar) return;
  var inn = bar.querySelector('.bar-in'), home = bar.querySelector('.home'), open = false, t;
  function set() { bar.classList.toggle('mini', scrollY > 90 && !open); }
  function close() { open = false; set(); }
  addEventListener('scroll', function () { if (open && !inn.matches(':hover') && !inn.matches(':focus-within')) open = false; set(); }, { passive: true });
  inn.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(t); open = true; set(); });
  inn.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(t); t = setTimeout(function () { if (!inn.matches(':focus-within') || !inn.querySelector('.dd.open')) close(); }, 250); });
  inn.addEventListener('focusin', function () { open = true; set(); });
  inn.addEventListener('focusout', function (e) { if (!inn.contains(e.relatedTarget)) close(); });
  // a touch screen has no pointing: the first tap on the logo opens the bar, the next one goes home
  var wasMini = false; // (read as the finger lands: focus opens the bar before the click arrives)
  home.addEventListener('pointerdown', function () { wasMini = bar.classList.contains('mini'); });
  home.addEventListener('click', function (e) { if (wasMini || bar.classList.contains('mini')) { wasMini = false; e.preventDefault(); open = true; set(); } });
  document.addEventListener('click', function (e) { if (open && !inn.contains(e.target)) close(); });
  set();
})();
