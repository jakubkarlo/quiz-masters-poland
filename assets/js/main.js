/*
 * Quiz Masters – shared behaviour for every page.
 *
 * - Marks the current page in the header nav (aria-current="page").
 * - Closes the mobile <details> menu on Escape and on outside click.
 * - People counter on calendar cards (.qm-stepper), see initCardSteppers().
 *
 * Page-specific behaviour lives in assets/js/pages/<page>.js.
 */
(function () {
  'use strict';

  function markCurrentNav() {
    var current = location.pathname.split('/').pop() || 'index.html';
    var links = document.querySelectorAll('.main-nav a, .m-menu__panel > a');
    links.forEach(function (link) {
      // Compare file names only; ignore hashes (e.g. o-nas.html#wspolpraca).
      var target = (link.getAttribute('href') || '').split('#')[0];
      if (target && target === current) {
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  function initMobileMenu() {
    var menu = document.querySelector('.m-menu');
    if (!menu) return;

    document.addEventListener('click', function (event) {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });

    menu.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
  }

  /*
   * Calendar card people counter (.qm-stepper): 1–8, default 4. The value goes
   * into the hidden "osoby" field of the card's form and the visible <output>.
   * Delegated, so cards shown or added later work without re-binding.
   */
  var QM_MIN_PEOPLE = 1;
  var QM_MAX_PEOPLE = 8;

  function initCardSteppers() {
    document.addEventListener('click', function (event) {
      var btn = event.target.closest('.qm-stepper [data-step]');
      if (!btn) return;
      var box = btn.closest('.qm-stepper');
      var input = box.querySelector('input[name="osoby"]');
      var current = parseInt(input.value, 10) || 4;
      var next = Math.max(QM_MIN_PEOPLE, Math.min(QM_MAX_PEOPLE, current + Number(btn.getAttribute('data-step'))));
      input.value = String(next);
      box.querySelector('output b').textContent = String(next);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    markCurrentNav();
    initMobileMenu();
    initCardSteppers();
  });
})();
