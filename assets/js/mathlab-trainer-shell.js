/* MathLab shared trainer shell.
   Provides accessible tab switching; course-specific rendering stays in the trainer. */
(function (global) {
  'use strict';

  function bindTabs(config) {
    config = config || {};
    var root = config.root || document;
    var tabs = Array.prototype.slice.call(root.querySelectorAll(config.tabsSelector || '.tabs [data-tab]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll(config.panelsSelector || '[data-view]'));
    var active = config.initialTab || (tabs[0] && tabs[0].getAttribute('data-tab')) || null;
    var onChange = typeof config.onChange === 'function' ? config.onChange : function () {};

    function setActive(key, options) {
      options = options || {};
      var tab = tabs.find(function (item) { return item.getAttribute('data-tab') === key; });
      var panel = panels.find(function (item) { return item.getAttribute('data-view') === key; });
      if (!tab || !panel) return false;

      active = key;
      tabs.forEach(function (item) {
        var selected = item === tab;
        item.setAttribute('aria-selected', selected ? 'true' : 'false');
        item.setAttribute('tabindex', selected ? '0' : '-1');
      });
      panels.forEach(function (item) {
        item.hidden = item !== panel;
      });
      if (options.focus) tab.focus();
      onChange(key, panel, tab);
      return true;
    }

    function handleClick(event) {
      var tab = event.currentTarget;
      setActive(tab.getAttribute('data-tab'));
    }

    function handleKeydown(event) {
      var tab = event.currentTarget;
      var index = tabs.indexOf(tab);
      var targetIndex = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') targetIndex = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') targetIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') targetIndex = 0;
      else if (event.key === 'End') targetIndex = tabs.length - 1;
      else return;
      event.preventDefault();
      setActive(tabs[targetIndex].getAttribute('data-tab'), { focus: true });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', handleClick);
      tab.addEventListener('keydown', handleKeydown);
    });

    if (active && !setActive(active)) {
      var first = tabs.find(function (item) {
        return panels.some(function (panel) { return panel.getAttribute('data-view') === item.getAttribute('data-tab'); });
      });
      if (first) setActive(first.getAttribute('data-tab'));
    }

    return {
      setActive: setActive,
      getActive: function () { return active; },
      destroy: function () {
        tabs.forEach(function (tab) {
          tab.removeEventListener('click', handleClick);
          tab.removeEventListener('keydown', handleKeydown);
        });
      }
    };
  }

  global.MathLabTrainerShell = { bindTabs: bindTabs };
}(window));
