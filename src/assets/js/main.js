// Site-wide behaviour: mobile menu, scroll reveal, footer year.
(function () {
  'use strict';

  // Mobile navigation
  var toggle = document.querySelector('[data-nav-toggle]');
  var panel = document.getElementById('mobile-nav');
  if (toggle && panel) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      panel.hidden = !open;
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
  }

  // Reveal on scroll. Only elements below the fold are hidden, so nothing flashes on load.
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-pending');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    var vh = window.innerHeight;
    var pending = [];
    document.querySelectorAll('.reveal').forEach(function (el) {
      if (el.getBoundingClientRect().top > vh) pending.push(el);
    });
    // Stagger siblings slightly so lists build in sequence.
    pending.forEach(function (el) {
      var siblings = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(siblings, 6) * 40 + 'ms';
      el.classList.add('is-pending');
      io.observe(el);
    });
  }

  // Review strip pause/play
  var marquee = document.querySelector('[data-marquee]');
  var mToggle = document.querySelector('[data-marquee-toggle]');
  if (marquee && mToggle) {
    mToggle.addEventListener('click', function () {
      var paused = mToggle.getAttribute('aria-pressed') !== 'true';
      mToggle.setAttribute('aria-pressed', String(paused));
      mToggle.querySelector('span').textContent = paused ? 'Play reviews' : 'Pause reviews';
      marquee.classList.toggle('is-paused', paused);
    });
  }

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
