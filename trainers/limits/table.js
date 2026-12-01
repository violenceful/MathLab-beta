/* MathLab Limits — formula reference table. */
(function (global) {
  'use strict';

  function attach(config) {
    config = config || {};
    var root = config.root;
    var data = config.data || global.MathLabLimitsTableData;
    if (!root || !data || !Array.isArray(data.groups)) {
      throw new Error('MathLabLimitsTable.attach requires a root and table data.');
    }

    function byId(id) { return root.querySelector('#' + id); }
    function escapeHtml(value) {
      return String(value).replace(/[&<>"']/g, function (char) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
      });
    }
    function renderMath(element) {
      if (!element || typeof global.renderMathInElement !== 'function') return;
      global.renderMathInElement(element, {
        delimiters: [
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false }
        ],
        throwOnError: false
      });
    }

    var pickerHost = byId('limits-table-topic-picker');
    var summary = byId('limits-table-summary');
    var body = byId('limits-table-body');
    var hideButton = byId('limits-table-hide');
    var activeGroup = null;
    var hideAnswers = false;
    var revealed = Object.create(null);
    var picker = null;
    var byItemId = Object.create(null);

    data.groups.forEach(function (group) {
      group.items.forEach(function (item) {
        if (byItemId[item.id]) throw new Error('Duplicate limits table item ID: ' + item.id);
        byItemId[item.id] = item;
      });
    });

    function displayTableSource(src) {
      var value = String(src || '').trim();
      if (/^вне\s+материалов\s+презентации\.?$/i.test(value)) return '';
      value = value.replace(/\s*[·,;:–—-]\s*вне\s+материалов\s+презентации\.?$/i, '');
      return value.replace(/,?\s*(?:со\s+слайда|слайда|слайд|сл\.)\s*\d+/gi, '')
        .replace(/\s*[·,;:–—-]\s*$/, '').trim();
    }

    function visibleGroups() {
      return data.groups.filter(function (group) {
        return activeGroup === null || group.id === activeGroup;
      });
    }

    function render() {
      var groups = visibleGroups();
      var total = data.groups.reduce(function (sum, group) { return sum + group.items.length; }, 0);
      var visibleCount = groups.reduce(function (sum, group) { return sum + group.items.length; }, 0);
      if (activeGroup === null) {
        summary.textContent = 'Всего: ' + total + ' формул в ' + data.groups.length + ' разделах.';
      } else {
        summary.textContent = 'Раздел «' + groups[0].title + '» — ' + visibleCount + ' формул.';
      }

      var html = '';
      groups.forEach(function (group) {
        html += '<section class="limits-table-section">';
        html += '<h2 class="limits-section-heading"><span>' + escapeHtml(group.title) + '</span><span class="limits-count">всего: ' + group.items.length + '</span></h2>';
        group.items.forEach(function (item) {
          var hidden = hideAnswers && !revealed[item.id];
          var formula = '\\[' + item.left + ' ' + item.relation + ' ' + (hidden ? '\\;\\text{?}' : item.right) + '\\]';
          html += '<article class="card limits-table-card">';
          html += '<h3 class="card-t">' + escapeHtml(item.title) + '</h3>';
          html += '<div class="card-b limits-table-formula">' + formula + '</div>';
          if (item.conditions) html += '<div class="limits-table-conditions">' + item.conditions + '</div>';
          if (hidden) html += '<button class="btn alt limits-table-reveal" type="button" data-id="' + escapeHtml(item.id) + '">Показать ответ</button>';
          if (item.note) html += '<div class="limits-table-note">' + escapeHtml(item.note) + '</div>';
          var tableSource = displayTableSource(item.src);
          if (tableSource) html += '<div class="card-s">' + escapeHtml(tableSource) + '</div>';
          html += '</article>';
        });
        html += '</section>';
      });

      body.innerHTML = html || '<div class="limits-stage-placeholder">В этом разделе пока нет формул.</div>';
      body.querySelectorAll('.limits-table-reveal').forEach(function (button) {
        button.addEventListener('click', function () {
          var id = button.getAttribute('data-id');
          if (!byItemId[id]) return;
          revealed[id] = true;
          render();
        });
      });
      renderMath(body);
      if (picker) picker.setValue(activeGroup);
    }

    if (global.MathLabChapterPicker && typeof global.MathLabChapterPicker.attach === 'function') {
      picker = global.MathLabChapterPicker.attach({
        element: pickerHost,
        sections: data.groups.map(function (group) { return { id: group.id, title: group.title }; }),
        allLabel: 'Все разделы',
        onChange: function (groupId) {
          activeGroup = groupId;
          render();
        }
      });
    }

    function toggleHide() {
      hideAnswers = !hideAnswers;
      revealed = Object.create(null);
      hideButton.setAttribute('aria-pressed', hideAnswers ? 'true' : 'false');
      hideButton.textContent = hideAnswers ? 'Показать ответы' : 'Скрыть ответы';
      render();
    }

    hideButton.addEventListener('click', toggleHide);

    render();

    return {
      render: render,
      getState: function () {
        return { activeGroup: activeGroup, hideAnswers: hideAnswers, revealed: Object.keys(revealed) };
      },
      destroy: function () {
        if (picker) picker.destroy();
        hideButton.removeEventListener('click', toggleHide);
      }
    };
  }

  global.MathLabLimitsTable = { attach: attach };
}(window));
