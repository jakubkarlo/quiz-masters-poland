/*
 * Miasta – page behaviour.
 *
 * 1. View switch "Mapa" / "Lokale": ARIA tabs (arrow keys, Home/End, roving
 *    tabindex). The chosen view is stored in section[data-view]; CSS hides the
 *    other panel on desktop. miasta.html#lokale opens on the "Lokale" view and
 *    the hash is kept in sync so the current view can be linked to.
 * 2. Map ↔ list highlight: hovering/focusing a pin or a list row marks the same
 *    city as active in both (bigger pin, orange row).
 * 3. "Chcę quiz w…" demo form: swaps itself for a thank-you note (nothing is
 *    sent anywhere). Text is inserted with textContent only.
 */
(function () {
  'use strict';

  var HASH_FOR_VIEW = { map: '', cards: '#lokale' };

  function initViewTabs() {
    var section = document.querySelector('.cities');
    if (!section) return;
    var tabs = Array.prototype.slice.call(section.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;

    function select(view, opts) {
      opts = opts || {};
      section.setAttribute('data-view', view);
      tabs.forEach(function (tab) {
        var on = tab.getAttribute('data-view') === view;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        if (on && opts.focus) tab.focus();
      });
      if (opts.updateHash && window.history && history.replaceState) {
        var url = location.pathname + location.search + HASH_FOR_VIEW[view];
        history.replaceState(null, '', url);
      }
    }

    function viewFromHash() {
      return location.hash === HASH_FOR_VIEW.cards ? 'cards' : 'map';
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        select(tab.getAttribute('data-view'), { updateHash: true });
      });
      tab.addEventListener('keydown', function (event) {
        var next = null;
        if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        select(tabs[next].getAttribute('data-view'), { focus: true, updateHash: true });
      });
    });

    window.addEventListener('hashchange', function () { select(viewFromHash()); });
    select(viewFromHash());
  }

  function initCityHighlight() {
    var panel = document.getElementById('panel-mapa');
    if (!panel) return;
    var items = Array.prototype.slice.call(panel.querySelectorAll('[data-city]'));

    function activate(city) {
      items.forEach(function (el) {
        el.classList.toggle('is-active', el.getAttribute('data-city') === city);
      });
    }

    items.forEach(function (el) {
      var city = el.getAttribute('data-city');
      el.addEventListener('mouseenter', function () { activate(city); });
      el.addEventListener('focus', function () { activate(city); });
    });
  }

  function initWishForm() {
    var form = document.getElementById('wish-form');
    var status = document.querySelector('.wish__status');
    if (!form || !status) return;
    var input = form.querySelector('.wish__input');

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var city = input.value.trim();
      if (!city) {
        input.focus();
        return;
      }
      var note = document.createElement('p');
      note.className = 'wish__done';
      note.textContent = 'Dzięki! Zapisaliśmy głos na: ' + city + '.';
      form.hidden = true;
      status.appendChild(note);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initViewTabs();
    initCityHighlight();
    initWishForm();
  });
})();
