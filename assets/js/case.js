// Case study page. Everything here is an extra: the page reads in full without it.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Header dots: a field that breathes, with the three dimensions gathering out of it
  var hero = document.querySelector('.cs-hero');
  var canvas = hero && hero.querySelector('canvas');
  var slot = hero && hero.querySelector('.cs-word');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var GAP = 22, STEP = 4.6, CYCLE = 8;             // spacing of the field, of the letters, seconds per phrase
    var phrases = canvas.getAttribute('data-lines').split('|').map(function (s) { return s.split('/'); });
    var W, H, box, field, letters, sprite, rings = [], nextRing = 1.5;
    var clock = 0, last = 0, running = false, visible = true, held = false;

    var ease = function (t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    var between = function (a, b, x) { return ease((x - a) / (b - a)); };

    var makeSprite = function (dpr) {                // one soft-edged dot, stamped many times
      var s = document.createElement('canvas'), r = 8 * dpr; s.width = s.height = r * 2;
      var c = s.getContext('2d'); c.fillStyle = '#525ea6'; c.beginPath(); c.arc(r, r, r - 1, 0, 6.2832); c.fill();
      return s;
    };

    var spell = function (lines, size, lead, base) { // where the dots of a phrase sit; base is the first baseline, if set
      var s = document.createElement('canvas'), c, pts = [];
      s.width = Math.ceil(box.w); s.height = Math.ceil(lead * (lines.length - 1) + size * 1.2);
      c = s.getContext('2d', { willReadFrequently: true });
      c.font = '600 ' + size + 'px Geist, "Helvetica Neue", Arial, sans-serif';
      lines.forEach(function (l, i) { c.fillText(l, 0, size * .86 + i * lead); });
      var d = c.getImageData(0, 0, s.width, s.height).data;
      var top = base ? base - size * .86 : box.y + Math.max(0, (box.h - s.height) / 2);
      for (var y = STEP / 2; y < s.height; y += STEP) for (var x = STEP / 2; x < s.width; x += STEP) {
        if (d[((y | 0) * s.width + (x | 0)) * 4 + 3] < 120) continue;
        var tx = box.x + x, ty = top + y;
        pts.push({ x: tx, y: ty, lag: x / box.w * .5 + Math.random() * .12,
          fx: Math.round((tx + (Math.random() - .5) * 170) / GAP) * GAP, fy: Math.round((ty + (Math.random() - .5) * 150) / GAP) * GAP });
      }
      return { pts: pts, x0: box.x - 20, x1: box.x + box.w, y0: top - 14, y1: top + s.height + 6 };
    };

    var measure = function () {
      var r = hero.getBoundingClientRect(), q = slot.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      box = { x: q.left - r.left, y: q.top - r.top, w: q.width, h: q.height };
      sprite = makeSprite(dpr);
      ctx.font = '600 100px Geist, "Helvetica Neue", Arial, sans-serif';
      var widest = 0, most = 0;
      phrases.forEach(function (ls) { most = Math.max(most, ls.length); ls.forEach(function (l) { widest = Math.max(widest, ctx.measureText(l).width); }); });
      var size = Math.min(82, (box.w - 6) / widest * 100, (box.h - 4) / (most * 1.04 + .3));
      STEP = Math.max(3.1, size * .068);
      var narrow = W < 900, lead = size * 1.04, base = 0;
      if (!narrow) {                                 // beside the title, the dotted words share its baselines
        var h = hero.querySelector('h1'), cs = getComputedStyle(h), f = parseFloat(cs.fontSize);
        lead = parseFloat(cs.lineHeight) || f;
        ctx.font = cs.fontWeight + ' ' + f + 'px ' + cs.fontFamily;
        var m = ctx.measureText('H'), up = m.fontBoundingBoxAscent || f, down = m.fontBoundingBoxDescent || f * .22;
        base = h.getBoundingClientRect().top - r.top + (lead - up - down) / 2 + up;
      }
      letters = phrases.map(function (ls) { return spell(ls, size, lead, base); });
      var from = narrow ? 0 : box.x - W * .26, to = narrow ? 1 : box.x - 10;
      field = [];
      for (var y = GAP / 2; y < H; y += GAP) for (var x = GAP / 2; x < W; x += GAP) {
        var keep = (narrow ? .45 : .22 + .78 * between(from, to, x)) * (1 - .9 * between(H - 110, H, y));
        field.push({ x: x, y: y, keep: keep });
      }
    };

    var stamp = function (x, y, r, a) {
      if (a < .012) return;
      ctx.globalAlpha = a > 1 ? 1 : a; ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
    };

    var draw = function () {
      ctx.clearRect(0, 0, W, H);
      var t = clock % CYCLE, word = letters[Math.floor(clock / CYCLE) % letters.length];
      var shown = reduce ? 1 : between(0, 1.7, t) * (1 - between(5.9, 7.4, t));
      var i, k, p, g, a, dx, d;
      for (i = 0; i < field.length; i++) {
        p = field[i];
        a = .10 + .15 * (.5 + .5 * Math.sin(p.x * .011 + clock * .55) * Math.cos(p.y * .016 - clock * .38));
        for (k = 0; k < rings.length; k++) {
          g = rings[k]; dx = p.x - g.x; d = Math.abs(Math.sqrt(dx * dx + (p.y - g.y) * (p.y - g.y)) - g.r);
          if (d < 26) a += .42 * (1 - d / 26) * g.life;
        }
        if (p.x > word.x0 && p.x < word.x1 && p.y > word.y0 && p.y < word.y1) a *= 1 - .82 * shown;
        stamp(p.x, p.y, 1.35, a * p.keep);
      }
      for (i = 0; i < word.pts.length; i++) {
        p = word.pts[i];
        k = reduce ? 1 : ease((t - p.lag) / 1.25) * (1 - ease((t - 5.7 - p.lag) / 1.15));
        if (k <= 0) continue;
        stamp(p.fx + (p.x - p.fx) * k, p.fy + (p.y - p.fy) * k, 1.1 + (STEP * .37 - 1.1) * k, k * .92);
      }
      ctx.globalAlpha = 1;
    };

    var tick = function (now) {
      if (!running) return;
      requestAnimationFrame(tick);
      var dt = (now - last) / 1000; if (dt < .03) return;
      last = now; dt = Math.min(dt, .1);
      var t = clock % CYCLE;
      if (!(held && t > 2.4 && t < 5.4)) clock += dt;  // a phrase waits while someone is reading its questions
      nextRing -= dt;
      if (nextRing <= 0) { rings.push({ x: box.x + Math.random() * box.w, y: H * (.15 + .6 * Math.random()), r: 0, life: 1 }); nextRing = 4 + Math.random() * 2.5; }
      rings = rings.filter(function (g) { g.r += dt * 62; g.life = Math.max(0, 1 - g.r / 330); return g.life > 0; });
      draw(); card();
    };
    var play = function () {
      var want = visible && !document.hidden && !reduce;
      if (want && !running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
      if (!want) running = false;
    };

    // the questions behind each dimension, read from the list further down the page
    var tip = slot.querySelector('.cs-card'), rows = document.querySelectorAll('.cs-dims > div'), on = -1;
    var card = function () {
      var n = Math.floor(clock / CYCLE) % phrases.length;
      tip.classList.toggle('ready', held);
      if (n === on || !rows[n]) return; on = n; tip.textContent = '';
      tip.style.top = Math.round(letters[n].y1 - box.y - 2) + 'px';
      var b = document.createElement('b'); b.textContent = rows[n].querySelector('dt').textContent; tip.appendChild(b);
      rows[n].querySelectorAll('li').forEach(function (li) { var s = document.createElement('span'); s.textContent = li.textContent; tip.appendChild(s); });
    };
    slot.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { held = true; card(); } });
    slot.addEventListener('pointerleave', function () { held = false; card(); });

    var begin = function () { measure(); if (reduce) clock = 3; draw(); card(); play(); };
    var ready = document.fonts && document.fonts.load ? document.fonts.load('600 80px Geist') : null;
    if (ready && ready.then) ready.then(begin, begin); else begin();
    var wait; window.addEventListener('resize', function () { clearTimeout(wait); wait = setTimeout(function () { measure(); on = -1; draw(); card(); }, 120); });
    document.addEventListener('visibilitychange', play);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; play(); }).observe(hero);
  }

  // ---- The title moves into the header, and the contents list follows the reading
  if ('IntersectionObserver' in window) {
    var crumb = document.querySelector('.cs-crumb'), h1 = document.querySelector('.cs-hero h1');
    if (crumb && h1) new IntersectionObserver(function (e) { crumb.classList.toggle('on', !e[0].isIntersecting); }, { rootMargin: '-60px 0px 0px 0px' }).observe(h1);
    var links = {};
    document.querySelectorAll('.cs-toc a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
        if (links[e.target.id]) links[e.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-28% 0px -66% 0px' });
    document.querySelectorAll('.cs-sec').forEach(function (s) { spy.observe(s); });
    var toc = document.querySelector('.cs-toc'), near = [];
    if (toc) {
      var clear = new IntersectionObserver(function (es) {
        es.forEach(function (e) { near = near.filter(function (n) { return n !== e.target; }); if (e.isIntersecting) near.push(e.target); });
        toc.classList.toggle('away', near.length > 0);
      }, { rootMargin: '-80px 0px -' + Math.max(0, window.innerHeight - 110 - toc.offsetHeight) + 'px 0px' });
      document.querySelectorAll('.cs-wide').forEach(function (f) { clear.observe(f); });
    }
  }

  // ---- Chart: point at a day in one panel and all four show that day
  document.querySelectorAll('.cs-chart').forEach(function (c) {
    var set = function (e) { var r = e.target.closest && e.target.closest('.hit'); if (r) c.setAttribute('data-day', r.getAttribute('data-d')); };
    c.addEventListener('pointerover', set); c.addEventListener('pointerdown', set);
    c.querySelector('.panels').addEventListener('pointerleave', function () { c.removeAttribute('data-day'); });
  });

})();
