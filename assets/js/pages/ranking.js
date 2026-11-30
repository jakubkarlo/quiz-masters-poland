/*
 * Ranking – interactions for ranking.html and ranking-krakow.html.
 *
 * - Season picker: button + listbox (aria-expanded / aria-selected).
 *   Demo only: changing the season updates the label, no other data exists.
 * - View tabs (Klasyfikacja generalna / Kolejki): WAI-ARIA tabs with arrow keys.
 * - Round chips: aria-pressed toggle buttons, each shows its round table.
 * - View info under the city name ([data-view-info]) follows the visible
 *   table: its text comes from the data-info attribute of the visible .rk-box.
 *
 * All markup is static in the HTML; this script only flips attributes,
 * the `hidden` property and textContent (no HTML string building).
 */
(function () {
  'use strict';

  /* ── View info (title line) ─────────────────────────────────────────── */
  function updateViewInfo() {
    var target = document.querySelector('[data-view-info]');
    if (!target) return;
    var boxes = document.querySelectorAll('.rk-box[data-info]');
    for (var i = 0; i < boxes.length; i++) {
      // offsetParent is null when the box or its panel is hidden
      if (boxes[i].offsetParent !== null) {
        target.textContent = boxes[i].getAttribute('data-info');
        return;
      }
    }
  }

  /* ── Season picker ───────────────────────────────────────────────────── */
  function initSeasonPicker(root) {
    var button = root.querySelector('.season__btn');
    var list = root.querySelector('[role="listbox"]');
    var label = root.querySelector('[data-season-label]');
    if (!button || !list || !label) return;
    var options = Array.prototype.slice.call(list.querySelectorAll('[role="option"]'));
    if (!options.length) return;

    function isOpen() { return button.getAttribute('aria-expanded') === 'true'; }

    function selectedIndex() {
      for (var i = 0; i < options.length; i++) {
        if (options[i].getAttribute('aria-selected') === 'true') return i;
      }
      return 0;
    }

    function focusOption(index) {
      var i = (index + options.length) % options.length;   // wrap around
      options[i].focus();
    }

    function open() {
      list.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      focusOption(selectedIndex());
    }

    function close(returnFocus) {
      if (!isOpen()) return;
      list.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      if (returnFocus) button.focus();
    }

    function choose(option) {
      options.forEach(function (o) {
        o.setAttribute('aria-selected', String(o === option));
      });
      label.textContent = option.textContent;
      close(true);
    }

    button.addEventListener('click', function () {
      if (isOpen()) close(false); else open();
    });

    button.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        open();
      }
    });

    options.forEach(function (option) {
      option.addEventListener('click', function () { choose(option); });
    });

    list.addEventListener('keydown', function (event) {
      var current = options.indexOf(document.activeElement);
      switch (event.key) {
        case 'ArrowDown': event.preventDefault(); focusOption(current + 1); break;
        case 'ArrowUp':   event.preventDefault(); focusOption(current - 1); break;
        case 'Home':      event.preventDefault(); focusOption(0); break;
        case 'End':       event.preventDefault(); focusOption(options.length - 1); break;
        case 'Enter':
        case ' ':
          event.preventDefault();
          if (current !== -1) choose(options[current]);
          break;
        case 'Escape':    event.preventDefault(); close(true); break;
        case 'Tab':       close(false); break;   // let focus move on naturally
      }
    });

    // Click / tap outside closes the list.
    document.addEventListener('click', function (event) {
      if (isOpen() && !root.contains(event.target)) close(false);
    });
  }

  /* ── Tabs ────────────────────────────────────────────────────────────── */
  function initTabs(tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));

    function activate(tab, moveFocus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      updateViewInfo();
      if (moveFocus) tab.focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { activate(tab, false); });
      tab.addEventListener('keydown', function (event) {
        var next = null;
        if (event.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (event.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (event.key === 'Home') next = tabs[0];
        else if (event.key === 'End') next = tabs[tabs.length - 1];
        if (next) {
          event.preventDefault();
          activate(next, true);
        }
      });
    });
  }

  /* ── Round chips ─────────────────────────────────────────────────────── */
  function initRoundChips(group) {
    var chips = Array.prototype.slice.call(group.querySelectorAll('.chip[aria-controls]'));

    // The pill row scrolls sideways on phones: keep the selected pill in view.
    // The panel starts hidden (zero size), so re-run whenever the row gets a size.
    function revealSelected() {
      var active = group.querySelector('.chip[aria-pressed="true"]');
      if (!active || !group.clientWidth) return;
      var left = active.offsetLeft - group.offsetLeft;
      var right = left + active.offsetWidth;
      if (left < group.scrollLeft || right > group.scrollLeft + group.clientWidth) {
        group.scrollLeft = right - group.clientWidth + 8;
      }
    }
    if ('ResizeObserver' in window) new ResizeObserver(revealSelected).observe(group);

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) {
          var on = c === chip;
          c.setAttribute('aria-pressed', String(on));
          var table = document.getElementById(c.getAttribute('aria-controls'));
          if (table) table.hidden = !on;
        });
        updateViewInfo();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-season]').forEach(initSeasonPicker);
    document.querySelectorAll('[role="tablist"]').forEach(initTabs);
    document.querySelectorAll('.round-chips').forEach(initRoundChips);
    updateViewInfo();
  });
})();
