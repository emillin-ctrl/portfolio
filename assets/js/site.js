// Small enhancements only. Every page works without this file.
(function () {
  // Header border once the page scrolls
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Fade sections in as they enter the screen
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Click a picture to see it full size
  var box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Full-size picture');
  box.innerHTML = '<button type="button" aria-label="Close">&times;</button><img alt="">';
  document.body.appendChild(box);
  var big = box.querySelector('img');
  var last = null;
  function close() { box.classList.remove('open'); big.removeAttribute('src'); if (last) last.focus(); }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a.zoom');
    if (a) {
      ev.preventDefault(); last = a;
      big.src = a.getAttribute('href');
      var inner = a.querySelector('img'); big.alt = inner ? inner.alt : '';
      box.classList.add('open'); box.querySelector('button').focus();
      return;
    }
    if (box.classList.contains('open') && (ev.target === box || ev.target.closest('.lightbox button'))) close();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && box.classList.contains('open')) close(); });

  // "Watch the demo" buttons scroll to the video and start it
  document.querySelectorAll('[data-play]').forEach(function (btn) {
    btn.addEventListener('click', function (ev) {
      var v = document.getElementById(btn.getAttribute('data-play'));
      if (!v) return;
      ev.preventDefault();
      v.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      setTimeout(function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); }, reduce ? 0 : 450);
    });
  });
})();
