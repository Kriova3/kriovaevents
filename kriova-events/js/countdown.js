/* =========================================================
   KRIOVA EVENTS — COUNTDOWN.JS
   Departure-board style countdown for the Summit page.
   Reads the target date from the [data-countdown] element's
   data-target attribute (ISO string), e.g.
   <div data-countdown data-target="2026-11-14T09:00:00">
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  var board = document.querySelector('[data-countdown]');
  if (!board) return;

  var targetDate = new Date(board.getAttribute('data-target'));
  var daysEl = board.querySelector('[data-unit="days"] .flip-value');
  var hoursEl = board.querySelector('[data-unit="hours"] .flip-value');
  var minsEl = board.querySelector('[data-unit="mins"] .flip-value');
  var secsEl = board.querySelector('[data-unit="secs"] .flip-value');
  var expiredMsg = document.querySelector('[data-countdown-expired]');

  var previous = { d: null, h: null, m: null, s: null };

  function pad(n) { return n.toString().padStart(2, '0'); }

  function tick(unitEl, value, prevKey) {
    if (!unitEl) return;
    var formatted = pad(value);
    if (previous[prevKey] !== formatted) {
      var wrap = unitEl.closest('.flip-unit');
      if (wrap) {
        wrap.classList.remove('tick');
        // force reflow so the animation can retrigger
        void wrap.offsetWidth;
        wrap.classList.add('tick');
      }
      unitEl.textContent = formatted;
      previous[prevKey] = formatted;
    }
  }

  function update() {
    var now = new Date();
    var diff = targetDate.getTime() - now.getTime();

    if (isNaN(targetDate.getTime())) {
      board.style.display = 'none';
      return;
    }

    if (diff <= 0) {
      tick(daysEl, 0, 'd');
      tick(hoursEl, 0, 'h');
      tick(minsEl, 0, 'm');
      tick(secsEl, 0, 's');
      if (expiredMsg) expiredMsg.style.display = 'block';
      clearInterval(interval);
      return;
    }

    var days = Math.floor(diff / (1000 * 60 * 60 * 24));
    var hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    var mins = Math.floor((diff / (1000 * 60)) % 60);
    var secs = Math.floor((diff / 1000) % 60);

    tick(daysEl, days, 'd');
    tick(hoursEl, hours, 'h');
    tick(minsEl, mins, 'm');
    tick(secsEl, secs, 's');
  }

  update();
  var interval = setInterval(update, 1000);
});
