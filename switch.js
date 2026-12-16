{
  // Stage switchers: tabs (and a tap on the picture) crossfade between images.
  document.querySelectorAll('[data-switch]').forEach(function (box) {
    var imgs = Array.prototype.slice.call(box.querySelectorAll('.stage img'));
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role=tab]'));
    var textEl = box.querySelector('.tabtext');
    var texts = textEl ? textEl.getAttribute('data-text').split('|') : [];
    var cur = 0;
    function show(i) {
      cur = (i + imgs.length) % imgs.length;
      imgs.forEach(function (im, k) { im.classList.toggle('on', k === cur); });
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === cur ? 'true' : 'false'); t.tabIndex = k === cur ? 0 : -1; });
      if (textEl) textEl.textContent = texts[cur] || '';
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { show(k); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { show(cur + 1); tabs[cur].focus(); }
        if (e.key === 'ArrowLeft') { show(cur - 1); tabs[cur].focus(); }
      });
    });
    var stage = box.querySelector('.stage');
    if (stage) { stage.style.cursor = 'pointer'; stage.addEventListener('click', function () { show(cur + 1); }); }
    show(0);
  });

  // Play looping videos only while they are on screen.
  var vids = Array.prototype.slice.call(document.querySelectorAll('video'));
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { vids.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); }); }
  else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
      });
    }, { threshold: 0.2 });
    vids.forEach(function (v) { io.observe(v); });
  }

  // Before/after drag sliders.
  document.querySelectorAll('.ba').forEach(function (ba) {
    var r = ba.querySelector('input');
    function set() { ba.style.setProperty('--p', r.value + '%'); }
    r.addEventListener('input', set); set();
  });

  // Sound toggles for videos with music.
  var sbtns = Array.prototype.slice.call(document.querySelectorAll('[data-sound]'));
  sbtns.forEach(function (btn) {
    var v = document.getElementById(btn.getAttribute('data-sound'));
    if (!v) return;
    btn.addEventListener('click', function () {
      var turnOn = v.muted;
      sbtns.forEach(function (b) {
        var o = document.getElementById(b.getAttribute('data-sound'));
        if (o) o.muted = true;
        b.setAttribute('aria-pressed', 'false'); b.textContent = 'Sound on';
      });
      if (turnOn) {
        v.muted = false; var p = v.play(); if (p && p.catch) p.catch(function () {});
        btn.setAttribute('aria-pressed', 'true'); btn.textContent = 'Sound off';
      }
    });
  });

  // Carousels with arrows and dots.
  document.querySelectorAll('[data-car]').forEach(function (c) {
    var t = c.querySelector('.track'), n = t.children.length, dots = c.querySelectorAll('.dots span');
    function idx() { return Math.round(t.scrollLeft / t.clientWidth); }
    function go(i) { i = (i + n) % n; t.scrollTo({ left: i * t.clientWidth, behavior: 'smooth' }); }
    c.querySelector('[data-prev]').addEventListener('click', function () { go(idx() - 1); });
    c.querySelector('[data-next]').addEventListener('click', function () { go(idx() + 1); });
    t.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1); } });
    t.addEventListener('scroll', function () { var i = idx(); dots.forEach(function (d, k) { d.classList.toggle('on', k === i); }); }, { passive: true });
  });

  // Click an image to see it big.
  var dz = document.getElementById('zoom');
  if (dz && dz.showModal) {
    var zi = dz.querySelector('img');
    document.querySelectorAll('[data-zoom]').forEach(function (im) {
      im.addEventListener('click', function () { zi.src = im.src; zi.alt = im.alt; try { dz.showModal(); } catch (e) {} });
    });
    dz.querySelector('button').addEventListener('click', function () { dz.close(); });
    dz.addEventListener('click', function (e) { if (e.target === dz) dz.close(); });
  }
}
