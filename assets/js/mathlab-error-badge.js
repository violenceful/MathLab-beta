/* MathLab shared error-count badge.
   Trainers provide active-error counts and the next scheduled due timestamp. */
(function (global) {
  'use strict';

  function attach(config) {
    config = config || {};
    var doc = global.document || (typeof document !== 'undefined' ? document : null);
    var button = typeof config.button === 'string'
      ? (doc ? doc.querySelector(config.button) : null)
      : config.button;
    if (!button) {
      throw new Error('MathLabErrorBadge: the Errors tab button was not found.');
    }

    var badge = button.querySelector('.mathlab-error-badge');
    if (!badge) {
      badge = doc.createElement('span');
      badge.className = 'mathlab-error-badge';
      badge.hidden = true;
      badge.setAttribute('aria-hidden', 'true');
      button.appendChild(badge);
    }

    var label = config.label || button.textContent.replace(/\s*\d+\+?\s*$/, '').trim() || 'Ошибки';
    var maxDisplay = Number.isFinite(config.maxDisplay) && config.maxDisplay >= 1
      ? Math.floor(config.maxDisplay)
      : 99;
    var timer = null;
    var destroyed = false;

    function clearRefreshTimer() {
      if (timer !== null && typeof global.clearTimeout === 'function') {
        global.clearTimeout(timer);
      }
      timer = null;
    }

    function scheduleRefresh() {
      clearRefreshTimer();
      if (destroyed || typeof config.getNextUpdateAt !== 'function' || typeof global.setTimeout !== 'function') return;
      var nextAt;
      try { nextAt = Number(config.getNextUpdateAt()); }
      catch (error) { return; }
      if (!Number.isFinite(nextAt) || nextAt <= Date.now()) return;
      // Browsers cap a single timeout near 24.8 days. Re-check long delays in chunks.
      var delay = Math.min(Math.max(0, nextAt - Date.now()) + 25, 2147483647);
      timer = global.setTimeout(function () {
        timer = null;
        refresh();
      }, delay);
    }

    function update(value) {
      var count = Number(value);
      if (!Number.isFinite(count) || count < 0) count = 0;
      count = Math.floor(count);

      badge.hidden = count === 0;
      badge.textContent = count > maxDisplay ? String(maxDisplay) + '+' : String(count);
      button.setAttribute('data-error-count', String(count));
      button.setAttribute('aria-label', count > 0 ? label + ': ' + count : label);
      scheduleRefresh();
      return count;
    }

    function refresh() {
      if (destroyed) return 0;
      if (typeof config.getCount !== 'function') return update(0);
      try {
        return update(config.getCount());
      } catch (error) {
        return update(0);
      }
    }

    function onFocus() { refresh(); }
    function onVisibilityChange() {
      if (!doc || doc.visibilityState !== 'hidden') refresh();
    }

    if (typeof global.addEventListener === 'function') global.addEventListener('focus', onFocus);
    if (doc && typeof doc.addEventListener === 'function') doc.addEventListener('visibilitychange', onVisibilityChange);

    refresh();

    return {
      update: update,
      refresh: refresh,
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        clearRefreshTimer();
        if (typeof global.removeEventListener === 'function') global.removeEventListener('focus', onFocus);
        if (doc && typeof doc.removeEventListener === 'function') doc.removeEventListener('visibilitychange', onVisibilityChange);
        if (badge && badge.parentNode) badge.parentNode.removeChild(badge);
        button.removeAttribute('data-error-count');
        button.setAttribute('aria-label', label);
      }
    };
  }

  global.MathLabErrorBadge = { attach: attach };
}(window));
