/*
 * Zapisy – signup flow behaviour (presentational demo, nothing is sent anywhere).
 *
 * zapisy.html (step 1)
 *   - Filter tabs (Miasto / Miesiąc / Rodzaj) are disclosure buttons; one panel open at a time.
 *   - Picking a city closes the panel; month/kind options toggle on/off.
 *   - The event list shows only the events matching the filters (demo data below).
 *   - Each event has its own −/+ people counter (1–8).
 *   - "Zapisz się" is a plain link to zapisy-dane.html.
 *
 * zapisy-dane.html (step 2 → 3)
 *   - −/+ people counter, client-side validation mirroring the design,
 *     and on success the form is swapped for the confirmation block.
 *
 * Security: user-entered values are only ever written with textContent.
 */
(function () {
  'use strict';

  var MIN_PEOPLE = 1;
  var MAX_PEOPLE = 8;

  function clamp(n) {
    return Math.max(MIN_PEOPLE, Math.min(MAX_PEOPLE, n));
  }

  /* Wires a −/+ group: buttons carry data-step="-1|1", value lives in <output>. */
  function initStepper(group) {
    var out = group.querySelector('output');
    group.addEventListener('click', function (event) {
      var btn = event.target.closest('button[data-step]');
      if (!btn) return;
      var current = parseInt(out.textContent, 10) || MIN_PEOPLE;
      out.textContent = String(clamp(current + Number(btn.getAttribute('data-step'))));
    });
  }

  /* ── Step 1: choose a date ─────────────────────────────────────────────── */

  // Cities with a weekly standard quiz; every city also gets the "Coś nowego" event.
  var STD_CITIES = ['Katowice', 'Kraków', 'Lublin', 'Szczecin', 'Warszawa'];
  // Venue per city – last line of each calendar card (same list as the site footer).
  var VENUES = {
    'Bielsko-Biała': 'Miasto',
    'Gdańsk': 'Kinguin eSports Lounge',
    'Katowice': 'Bajsownia',
    'Kraków': 'Nalej Se',
    'Lublin': 'MoRafi',
    'Poznań': 'Food Hall Stary Browar',
    'Szczecin': "Rocker's",
    'Warszawa': 'Legia Sports Bar'
  };
  var MONTHS = ['Grudzień 2026', 'Styczeń 2027'];
  var EVENT_MONTH = 'Grudzień 2026'; // all demo events are in December

  function initChooseDate(root) {
    var state = { tab: 'city', city: null, month: null, kind: null };

    var tabs = root.querySelectorAll('.ftab');
    var panels = root.querySelectorAll('.filters__panel');
    var clearBtn = root.querySelector('[data-action="clear"]');
    var noCity = root.querySelector('[data-el="no-city"]');
    var calendar = root.querySelector('[data-el="calendar"]');
    var monthLabel = root.querySelector('[data-el="month-label"]');
    var noEvents = root.querySelector('[data-el="no-events"]');
    var events = root.querySelectorAll('[data-event]');

    function render() {
      var month = state.month || MONTHS[0];

      tabs.forEach(function (tab) {
        var key = tab.getAttribute('data-tab');
        var value = tab.querySelector('.ftab__value');
        tab.setAttribute('aria-expanded', String(state.tab === key));
        value.textContent = state[key] || '';
        value.hidden = !state[key];
      });

      panels.forEach(function (panel) {
        var key = panel.getAttribute('data-panel');
        panel.hidden = state.tab !== key;
        panel.querySelectorAll('.fopt').forEach(function (opt) {
          opt.setAttribute('aria-pressed', String(state[key] === opt.getAttribute('data-value')));
        });
      });

      clearBtn.classList.toggle('is-active', !!(state.city || state.month || state.kind));

      noCity.hidden = !!state.city;
      calendar.hidden = !state.city;
      monthLabel.textContent = month;

      var visible = 0;
      events.forEach(function (ev) {
        var kind = ev.getAttribute('data-event');
        var show = !!state.city &&
          month === EVENT_MONTH &&
          (!state.kind || state.kind === kind) &&
          (kind !== 'Standardowy' || STD_CITIES.indexOf(state.city) !== -1);
        ev.hidden = !show;
        if (show) {
          visible += 1;
          // Card text and the city sent to step 2 follow the chosen city (textContent only).
          ev.querySelector('[data-el="venue-line"]').textContent = state.city + ' – ' + (VENUES[state.city] || '');
          ev.querySelector('[data-el="card-city"]').value = state.city;
        }
      });
      noEvents.hidden = visible > 0;
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-tab');
        state.tab = state.tab === key ? null : key;
        render();
      });
    });

    panels.forEach(function (panel) {
      var key = panel.getAttribute('data-panel');
      panel.addEventListener('click', function (event) {
        var opt = event.target.closest('.fopt');
        if (!opt) return;
        var value = opt.getAttribute('data-value');
        if (key === 'city') {
          state.city = value;
          state.tab = null;
          render();
          // The panel (and the focused option) just disappeared – keep focus nearby.
          root.querySelector('.ftab[data-tab="city"]').focus();
          return;
        }
        state[key] = state[key] === value ? null : value;
        render();
      });
    });

    clearBtn.addEventListener('click', function () {
      state.city = null;
      state.month = null;
      state.kind = null;
      state.tab = 'city';
      render();
    });

    root.querySelectorAll('[data-action="prev"], [data-action="next"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = btn.getAttribute('data-action') === 'next' ? 1 : -1;
        var i = MONTHS.indexOf(state.month || MONTHS[0]) + dir;
        state.month = MONTHS[Math.max(0, Math.min(MONTHS.length - 1, i))];
        render();
      });
    });

    render();   // people counters on the cards are handled in main.js (.qm-stepper)
  }

  /* ── Step 2: team data → step 3: confirmation ──────────────────────────── */

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function initTeamForm(form) {
    var errorBox = form.querySelector('[data-el="error"]');
    var done = document.querySelector('[data-el="done"]');
    var team = form.elements.team;
    var email = form.elements.email;
    var consent = form.elements.consent;

    var players = form.querySelector('[data-el="players"]');
    initStepper(players);
    // People count chosen on the calendar card (?osoby=N); anything outside 1–8 is ignored.
    var fromCard = parseInt(new URLSearchParams(window.location.search).get('osoby'), 10);
    if (fromCard >= MIN_PEOPLE && fromCard <= MAX_PEOPLE) {
      players.querySelector('output').textContent = String(fromCard);
    }

    function fail(field, message) {
      field.setAttribute('aria-invalid', 'true');
      errorBox.textContent = message;
      field.focus();
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault(); // presentational only – no backend

      [team, email, consent].forEach(function (f) { f.removeAttribute('aria-invalid'); });
      errorBox.textContent = '';

      var teamName = team.value.trim();
      var mail = email.value.trim();
      if (!teamName) return fail(team, 'Podaj nazwę drużyny.');
      if (!EMAIL_RE.test(mail)) return fail(email, 'Podaj poprawny adres e-mail.');
      if (!consent.checked) return fail(consent, 'Zaakceptuj regulamin, żeby się zapisać.');

      // textContent only – these are raw user input.
      done.querySelector('[data-el="done-team"]').textContent = teamName;
      done.querySelector('[data-el="done-email"]').textContent = mail;

      var step2 = document.querySelector('.steps [data-step="2"]');
      var step3 = document.querySelector('.steps [data-step="3"]');
      step2.removeAttribute('aria-current');
      step3.setAttribute('aria-current', 'step');

      form.hidden = true;
      done.hidden = false;
      done.querySelector('[data-el="done-title"]').focus();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var filters = document.querySelector('.filters');
    if (filters) initChooseDate(document.querySelector('main'));

    var form = document.querySelector('form[data-el="form"]');
    if (form) initTeamForm(form);
  });
})();
