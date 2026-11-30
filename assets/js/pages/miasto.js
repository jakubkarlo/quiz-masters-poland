/*
 * Strona miasta – Google map loaded on demand.
 *
 * Until the visitor clicks "Pokaż mapę" nothing is requested from Google
 * (no IP transfer, no cookies – GDPR); a drawn preview is shown instead.
 * The click creates the iframe with the address from data-map-src. Only
 * Google Maps embed URLs are accepted, so a bad value in the markup can never
 * frame another site. No HTML strings are built – DOM API only.
 */
(function () {
  'use strict';

  var ALLOWED_PREFIX = 'https://www.google.com/maps/embed?';

  function loadMap(map) {
    var src = map.getAttribute('data-map-src') || '';
    if (src.indexOf(ALLOWED_PREFIX) !== 0) return;

    var frame = document.createElement('iframe');
    frame.src = src;
    frame.title = map.getAttribute('data-map-title') || 'Mapa Google';
    frame.loading = 'lazy';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;

    map.querySelectorAll('.map__consent, .map__art').forEach(function (el) { el.remove(); });
    map.appendChild(frame);
    frame.focus();
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.map[data-map-src]').forEach(function (map) {
      var button = map.querySelector('.map__load');
      if (button) button.addEventListener('click', function () { loadMap(map); });
    });
  });
})();
