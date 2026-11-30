/*
 * Strona główna – FAQ flip cards.
 * Each .qcard is a <button aria-pressed>; CSS rotates the card when pressed.
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.qcard').forEach(function (card) {
      card.addEventListener('click', function () {
        var pressed = card.getAttribute('aria-pressed') === 'true';
        card.setAttribute('aria-pressed', String(!pressed));
      });
    });
  });
})();
