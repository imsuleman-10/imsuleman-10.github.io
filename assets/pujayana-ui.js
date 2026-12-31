(function () {
  // Persisted Light / Dark theme toggle
  var saved = localStorage.getItem('pj-theme');
  if (saved === 'dark') document.documentElement.setAttribute('data-theme', 'dark');

  document.addEventListener('DOMContentLoaded', function () {
    var header = document.querySelector('.pj-header');
    window.addEventListener('scroll', function () {
      if (header) header.classList.toggle('scrolled', window.scrollY > 12);
    }, { passive: true });

    var themeBtn = document.getElementById('pjThemeToggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
          document.documentElement.removeAttribute('data-theme');
          localStorage.setItem('pj-theme', 'light');
        } else {
          document.documentElement.setAttribute('data-theme', 'dark');
          localStorage.setItem('pj-theme', 'dark');
        }
      });
    }

    var burger = document.getElementById('pjHamburger');
    var drawer = document.getElementById('pjMobileDrawer');
    if (burger && drawer) {
      burger.addEventListener('click', function () {
        var open = drawer.classList.toggle('open');
        burger.setAttribute('aria-expanded', String(open));
      });
      drawer.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          drawer.classList.remove('open');
          burger.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // 4-Photo Shuffleable Polaroid Deck + Lightbox
    var deck = document.getElementById('pjPolaroidDeck');
    if (deck) {
      var cards = Array.prototype.slice.call(deck.querySelectorAll('.pj-polaroid'));
      var counter = document.getElementById('pjDeckCounter');
      var shuffleBtn = document.getElementById('pjShuffleBtn');
      var lightbox = document.getElementById('pjLightbox');
      var lbImg = document.getElementById('pjLightboxImg');
      var lbCap = document.getElementById('pjLightboxCaption');
      var lbClose = document.getElementById('pjLightboxClose');
      var order = [0, 1, 2, 3];

      function renderDeck() {
        order.forEach(function (cardIdx, pos) {
          if (cards[cardIdx]) cards[cardIdx].setAttribute('data-pos', String(pos));
        });
        if (counter) counter.textContent = (order[0] + 1) + ' / ' + cards.length;
      }

      function shuffleNext() {
        order.push(order.shift());
        renderDeck();
      }

      deck.addEventListener('click', function (e) {
        if (e.target.closest('.pj-open-btn')) {
          var front = cards[order[0]];
          var img = front.querySelector('img');
          var cap = front.querySelector('.pj-polaroid-caption');
          if (lightbox && lbImg && img) {
            lbImg.src = img.src;
            lbImg.alt = img.alt || 'Suleman Zaheer';
            if (lbCap && cap) lbCap.textContent = cap.textContent;
            lightbox.classList.add('open');
          }
          return;
        }
        shuffleNext();
      });

      if (shuffleBtn) shuffleBtn.addEventListener('click', shuffleNext);
      if (lbClose) lbClose.addEventListener('click', function () { lightbox.classList.remove('open'); });
      if (lightbox) {
        lightbox.addEventListener('click', function (e) {
          if (e.target === lightbox) lightbox.classList.remove('open');
        });
        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') lightbox.classList.remove('open');
        });
      }
      renderDeck();
    }
  });

  // Fail-safe: guarantee preloader never traps the user
  window.setTimeout(function () {
    var pl = document.getElementById('preloader');
    if (pl && !pl.classList.contains('hidden')) {
      pl.classList.add('hidden');
      pl.style.opacity = '0';
      pl.style.visibility = 'hidden';
      pl.style.pointerEvents = 'none';
    }
  }, 2800);
})();
