/* Rice Village landing page: quick picture fade-in, hero parallax, nav, game card strip. No libraries. */
(function () {
  'use strict';
  var doc = document, win = window;
  var reduce = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var hasIO = 'IntersectionObserver' in win;

  /* ---- pictures fade in once, as soon as they touch the viewport ---- */
  var pics = $('[data-r]');
  if (hasIO && !reduce) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { rootMargin: '0px', threshold: 0 });
    pics.forEach(function (el) { ro.observe(el); });
  } else {
    pics.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- the two lively spots (hero, night) rest while off screen ---- */
  var scopes = $('.hero, .night');
  if (hasIO) {
    scopes.forEach(function (s) { s.setAttribute('data-scope', ''); });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('inview', e.isIntersecting); });
    }, { rootMargin: '60px 0px' });
    scopes.forEach(function (s) { so.observe(s); });
  }

  /* ---- hero parallax + nav: one rAF loop, transform / opacity only ---- */
  var nav = doc.getElementById('nav'), hero = doc.querySelector('.hero');
  var layers = $('.hero [data-depth]').map(function (el) {
    return { el: el, d: parseFloat(el.getAttribute('data-depth')), fade: el.hasAttribute('data-fade') };
  });
  var heroH = hero ? hero.offsetHeight : win.innerHeight;
  var target = 0, cur = 0, running = false;

  function frame() {
    cur += (target - cur) * 0.16;
    if (Math.abs(target - cur) < 0.3) cur = target;
    if (!reduce && cur < heroH) {
      for (var i = 0; i < layers.length; i++) {
        var l = layers[i];
        l.el.style.transform = 'translate3d(0,' + (cur * l.d).toFixed(1) + 'px,0)';
        if (l.fade) l.el.style.opacity = Math.max(0, 1 - cur / (heroH * 0.45)).toFixed(3);
      }
    }
    if (cur !== target) win.requestAnimationFrame(frame); else running = false;
  }
  function onScroll() {
    target = win.pageYOffset;
    if (nav) nav.classList.toggle('show', target > heroH * 0.55);
    if (!running) { running = true; win.requestAnimationFrame(frame); }
  }
  cur = target = win.pageYOffset; onScroll();
  win.addEventListener('scroll', onScroll, { passive: true });
  win.addEventListener('resize', function () { heroH = hero ? hero.offsetHeight : win.innerHeight; onScroll(); });

  /* ---- game card strip: native swipe on touch; arrows, keys and mouse drag on desktop ---- */
  var car = doc.getElementById('car');
  if (car) {
    var cardW = function () {
      var it = car.querySelector('.gcard');
      return it ? it.getBoundingClientRect().width + 18 : 320;
    };
    var step = function (dir) { car.scrollBy({ left: dir * cardW() * 2, behavior: reduce ? 'auto' : 'smooth' }); };
    var prev = doc.getElementById('prev'), next = doc.getElementById('next');
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    car.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { step(1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); }
    });
    var down = false, moved = false, sx = 0, sl = 0;
    car.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = car.scrollLeft;
    });
    win.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 4) { moved = true; car.classList.add('drag'); }
      if (moved) car.scrollLeft = sl - dx;
    });
    win.addEventListener('pointerup', function () {
      if (down && moved) car.classList.remove('drag');
      down = false;
    });
  }
})();
