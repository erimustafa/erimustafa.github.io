// Runs before first paint: marks JS as available and decides whether to play the intro / entry wipe.
(function () {
  var d = document.documentElement, reduce = false, seen = true, wiped = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  try { seen = sessionStorage.getItem('stx-intro') === '1'; wiped = sessionStorage.getItem('stx-wipe') === '1'; sessionStorage.removeItem('stx-wipe'); } catch (e) {}
  d.classList.add('js');
  var home = /^\/(en\/?)?$/.test(location.pathname);
  if (home && !seen && !reduce) d.classList.add('intro-on');
  else if (wiped && !reduce) d.classList.add('entering');
})();
