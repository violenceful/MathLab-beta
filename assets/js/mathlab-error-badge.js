/* MathLab shared error-count badge.
   Shows the number of active error items on a trainer's "Ошибки" tab.
   Each trainer owns its own error storage and calls update() after mutations. */
(function (global) {
  'use strict';

  function attach(config) {
    config = config || {};
    var button = typeof config.button === 'string'
      ? document.querySelector(config.button)
      : config.button;
    if (!button) {
      throw new Error('MathLabErrorBadge: the Errors tab button was not found.');
    }

    var badge = button.querySelector('.mathlab-error-badge');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'mathlab-error-badge';
      badge.hidden = true;
      badge.setAttribute('aria-hidden', 'true');
      button.appendChild(badge);
    }

    var label = config.label || button.textContent.replace(/\s*\d+\+?\s*$/, '').trim() || 'Ошибки';
    var maxDisplay = Number.isFinite(config.maxDisplay) && config.maxDisplay >= 1
      ? Math.floor(config.maxDisplay)
      : 99;

    function update(value) {
      var count = Number(value);
      if (!Number.isFinite(count) || count < 0) count = 0;
      count = Math.floor(count);

      badge.hidden = count === 0;
      badge.textContent = count > maxDisplay ? String(maxDisplay) + '+' : String(count);
      button.setAttribute('data-error-count', String(count));
      button.setAttribute('aria-label', count > 0 ? label + ': ' + count : label);
      return count;
    }

    function refresh() {
      if (typeof config.getCount !== 'function') return update(0);
      try {
        return update(config.getCount());
      } catch (error) {
        return update(0);
      }
    }

    refresh();

    return {
      update: update,
      refresh: refresh,
      destroy: function () {
        if (badge && badge.parentNode) badge.parentNode.removeChild(badge);
        button.removeAttribute('data-error-count');
        button.setAttribute('aria-label', label);
      }
    };
  }

  global.MathLabErrorBadge = { attach: attach };
}(window));
