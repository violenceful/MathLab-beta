/* MathLab shared theme preference and catalog toggle. */
(function () {
  'use strict';

  var KEY = 'mathlab-theme-v1';
  var LEGACY_KEYS = ['higher-algebra-theme-v1', 'theme'];
  var DARK_COLOR = '#0e1a24';
  var LIGHT_COLOR = '#f2f5f7';

  function valid(value) {
    return value === 'light' || value === 'dark';
  }

  function systemTheme() {
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    } catch (error) {
      return 'light';
    }
  }

  function currentTheme() {
    var explicit = document.documentElement.getAttribute('data-theme');
    return valid(explicit) ? explicit : systemTheme();
  }

  function updateControls() {
    var value = currentTheme();
    var buttons = document.querySelectorAll('[data-mathlab-theme-toggle]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].textContent = value === 'dark' ? '☀' : '🌙';
      buttons[i].setAttribute(
        'aria-label',
        value === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'
      );
      buttons[i].setAttribute('aria-pressed', value === 'dark' ? 'true' : 'false');
    }
  }

  function updateMetaColor() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', currentTheme() === 'dark' ? DARK_COLOR : LIGHT_COLOR);
  }

  function updateAppearance() {
    updateMetaColor();
    updateControls();
  }

  function apply(value) {
    if (valid(value)) {
      document.documentElement.setAttribute('data-theme', value);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    updateAppearance();
  }

  function save(value) {
    if (!valid(value)) return;
    apply(value);
    try {
      localStorage.setItem(KEY, value);
    } catch (error) {
      // Theme still changes for this page even when storage is unavailable.
    }
  }

  var preference = null;
  try {
    preference = localStorage.getItem(KEY);
    if (!valid(preference)) {
      for (var i = 0; i < LEGACY_KEYS.length; i++) {
        var legacy = localStorage.getItem(LEGACY_KEYS[i]);
        if (valid(legacy)) {
          preference = legacy;
          localStorage.setItem(KEY, preference);
          break;
        }
      }
    }
  } catch (error) {
    preference = null;
  }

  if (valid(preference)) apply(preference);

  document.addEventListener('DOMContentLoaded', function () {
    updateAppearance();
    var buttons = document.querySelectorAll('[data-mathlab-theme-toggle]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        save(currentTheme() === 'dark' ? 'light' : 'dark');
      });
    }
  });

  window.addEventListener('storage', function (event) {
    if (event.key === KEY) apply(valid(event.newValue) ? event.newValue : null);
  });

  try {
    var colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
    var onSystemThemeChange = function () {
      try {
        if (!valid(localStorage.getItem(KEY))) apply(null);
      } catch (error) {
        apply(null);
      }
    };
    if (colorScheme.addEventListener) colorScheme.addEventListener('change', onSystemThemeChange);
    else if (colorScheme.addListener) colorScheme.addListener(onSystemThemeChange);
  } catch (error) {
    // matchMedia is optional; CSS still handles the system theme.
  }
})();
