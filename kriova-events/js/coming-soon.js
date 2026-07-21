/* ===== Coming Soon Splash Overlay Logic ===== */
document.addEventListener('DOMContentLoaded', function () {
  var overlay = document.getElementById('coming-soon-overlay');
  if (!overlay) return;

  document.body.classList.add('splash-active');

  function hideOverlay() {
    overlay.classList.add('hidden');
    document.body.classList.remove('splash-active');
  }

  // Auto-hide after 3.5 seconds
  var autoHideTimer = setTimeout(hideOverlay, 3500);

  // Also allow clicking anywhere on the overlay to dismiss early
  overlay.addEventListener('click', function () {
    clearTimeout(autoHideTimer);
    hideOverlay();
  });
});