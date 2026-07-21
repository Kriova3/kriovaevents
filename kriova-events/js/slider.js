/* =========================================================
   KRIOVA EVENTS — SLIDER.JS
   Lightweight dependency-free slider used for testimonials
   and featured-event carousels. Supports multiple sliders
   per page via [data-slider] attribute.
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  var sliders = document.querySelectorAll('[data-slider]');

  sliders.forEach(function (root) {
    var track = root.querySelector('.slider-track');
    var slides = root.querySelectorAll('.slide');
    var dotsWrap = root.querySelector('.slider-nav');
    var prevBtn = root.querySelector('.slider-prev');
    var nextBtn = root.querySelector('.slider-next');
    if (!track || !slides.length) return;

    var index = 0;
    var autoplayDelay = parseInt(root.getAttribute('data-autoplay'), 10) || 6000;
    var timer = null;

    // Build dots
    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      slides.forEach(function (_, i) {
        var dot = document.createElement('button');
        dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        dot.addEventListener('click', function () { goTo(i); });
        dotsWrap.appendChild(dot);
      });
    }

    function update() {
      track.style.transform = 'translateX(-' + (index * 100) + '%)';
      if (dotsWrap) {
        dotsWrap.querySelectorAll('.slider-dot').forEach(function (d, i) {
          d.classList.toggle('active', i === index);
        });
      }
    }

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      update();
      resetAutoplay();
    }

    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }

    if (nextBtn) nextBtn.addEventListener('click', next);
    if (prevBtn) prevBtn.addEventListener('click', prev);

    function resetAutoplay() {
      if (timer) clearInterval(timer);
      if (autoplayDelay > 0) timer = setInterval(next, autoplayDelay);
    }

    // Swipe support
    var startX = null;
    track.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; });
    track.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var diff = e.changedTouches[0].clientX - startX;
      if (diff > 40) prev();
      else if (diff < -40) next();
      startX = null;
    });

    update();
    resetAutoplay();
  });
});
