/* MathLab Limits — active recall mode.
   The data is taken directly from the approved notes cards; progress and mistakes
   use limits-specific storage keys and never touch other trainers. */
(function (global) {
  'use strict';

  var RECALL_KEY = 'mathlab-limits-recall-v1';
  var MISTAKES_KEY = 'mathlab-limits-mistakes-v1';
  var MISTAKES_CHANGE_EVENT = 'mathlab-limits-mistakes-change';

  function attach(config) {
    config = config || {};
    var root = config.root;
    var data = config.data;
    if (!root || !data || !Array.isArray(data.sections)) {
      throw new Error('MathLabLimitsRecall.attach requires a root and course data.');
    }

    function byId(id) { return root.querySelector('#' + id); }

    var topicHost = byId('limits-recall-topic-picker');
    var questionFilter = byId('limits-recall-question-filter');
    var summary = byId('limits-recall-summary');
    var source = byId('limits-recall-source');
    var title = byId('limits-recall-title');
    var input = byId('limits-recall-input');
    var checkButton = byId('limits-recall-check');
    var restartButton = byId('limits-recall-restart');
    var result = byId('limits-recall-result');
    var resultSource = byId('limits-recall-result-source');
    var resultBody = byId('limits-recall-result-body');
    var unknownButton = byId('limits-recall-unknown');
    var knownButton = byId('limits-recall-known');
    var nextButton = byId('limits-recall-next');
    var orderButton = byId('limits-recall-order');
    var resetButton = byId('limits-recall-reset');

    var activeSection = null;
    var activeQuestion = null;
    var order = 'random';
    var queue = [];
    var current = null;
    var answered = false;
    var known = loadKnown();
    var total = 0;
    var learned = 0;
    var missed = 0;
    var skipped = 0;
    var topicPicker = null;

    function safeGet(key) {
      try {
        return global.localStorage ? global.localStorage.getItem(key) : null;
      } catch (error) {
        return null;
      }
    }

    function safeSet(key, value) {
      try {
        if (global.localStorage) global.localStorage.setItem(key, value);
        return true;
      } catch (error) {
        return false;
      }
    }

    function notifyMistakesChanged() {
      try {
        if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
          global.dispatchEvent(new global.CustomEvent(MISTAKES_CHANGE_EVENT, { detail: { source: 'recall' } }));
        }
      } catch (error) {
        // The shared storage remains authoritative if event dispatch is unavailable.
      }
    }

    function updateMistake(itemId, isKnown) {
      try {
        var raw = safeGet(MISTAKES_KEY);
        var parsed = raw ? JSON.parse(raw) : null;
        var items = parsed && parsed.items && typeof parsed.items === 'object' && !Array.isArray(parsed.items)
          ? parsed.items : {};
        var key = 'c:' + itemId;
        var previous = items[key];
        if (isKnown) {
          if (!Object.prototype.hasOwnProperty.call(items, key)) return;
          delete items[key];
        } else {
          items[key] = {
            box: 0,
            due: Date.now(),
            wrong: previous && typeof previous === 'object' ? Math.max(1, Number(previous.wrong) || 1) + 1 : 1
          };
        }
        if (safeSet(MISTAKES_KEY, JSON.stringify({ items: items }))) notifyMistakesChanged();
      } catch (error) {
        // Storage failures must not interrupt the recall session.
      }
    }

    function loadKnown() {
      try {
        var raw = safeGet(RECALL_KEY);
        if (!raw) return {};
        var parsed = JSON.parse(raw);
        return parsed && parsed.known && typeof parsed.known === 'object' && !Array.isArray(parsed.known)
          ? parsed.known
          : {};
      } catch (error) {
        return {};
      }
    }

    function saveKnown() {
      safeSet(RECALL_KEY, JSON.stringify({ known: known }));
    }

    function allItems() {
      var items = [];
      data.sections.forEach(function (section) {
        section.items.forEach(function (item) {
          items.push({
            id: item.id,
            title: item.title,
            html: item.html,
            src: item.src,
            q: Array.isArray(item.q) ? item.q.slice() : [],
            sectionId: section.id,
            sectionTitle: section.title,
            sectionShort: section.short
          });
        });
      });
      return items;
    }

    var all = allItems();

    function escapeHtml(value) {
      return String(value).replace(/[&<>"']/g, function (char) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
      });
    }

    function questionLabel(item) {
      return item.q.length ? ' · Экзаменационный вопрос: ' + item.q.join(', ') : '';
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

    function buildQuestionFilter() {
      var html = '<option value="">Все вопросы экзамена</option>';
      data.examQuestions.forEach(function (question) {
        html += '<option value="' + question.id + '">Вопрос ' + question.id + ' · ' + escapeHtml(question.title) + '</option>';
      });
      questionFilter.innerHTML = html;
    }

    function filteredItems() {
      return all.filter(function (item) {
        if (activeSection && item.sectionId !== activeSection) return false;
        if (activeQuestion !== null && item.q.indexOf(activeQuestion) === -1) return false;
        return true;
      });
    }

    function shuffle(items) {
      var copy = items.slice();
      for (var index = copy.length - 1; index > 0; index -= 1) {
        var other = Math.floor(Math.random() * (index + 1));
        var temporary = copy[index];
        copy[index] = copy[other];
        copy[other] = temporary;
      }
      return copy;
    }

    function updateSummary() {
      if (!current) return;
      summary.textContent = 'Выучено: ' + learned + ' из ' + total +
        ' · В очереди: ' + (queue.length + 1) +
        (skipped ? ' · Пропущено: ' + skipped : '') +
        (missed ? ' · Не знал: ' + missed : '') + '.';
    }

    function showFinishedState() {
      result.hidden = true;
      input.hidden = true;
      input.readOnly = false;
      checkButton.hidden = true;
      restartButton.hidden = false;
      nextButton.disabled = true;
      source.textContent = '';
      if (total === 0) {
        title.textContent = 'По выбранным фильтрам формулировок нет. Выберите другую тему или экзаменационный вопрос.';
        summary.textContent = 'Нет карточек для выбранного сочетания фильтров.';
      } else if (learned === total) {
        title.textContent = 'Все формулировки этого набора выучены. Можно выбрать другую тему или начать заново.';
        summary.textContent = 'Выучено: ' + learned + ' из ' + total +
          (skipped ? ' · Пропущено без отметки: ' + skipped : '') +
          (missed ? ' · Не знал за сессию: ' + missed : '') + '.';
      } else {
        title.textContent = 'Набор просмотрен. Непомеченные формулировки можно пройти ещё раз.';
        summary.textContent = 'Выучено: ' + learned + ' из ' + total +
          (skipped ? ' · Пропущено без отметки: ' + skipped : '') +
          (missed ? ' · Не знал за сессию: ' + missed : '') + '.';
      }
    }

    function nextCard() {
      result.hidden = true;
      input.readOnly = false;
      input.value = '';
      input.hidden = false;
      checkButton.hidden = false;
      restartButton.hidden = true;
      answered = false;
      current = null;

      if (!queue.length) {
        showFinishedState();
        return;
      }

      current = queue.shift();
      nextButton.disabled = false;
      source.textContent = current.sectionTitle + ' · ' + current.src;
      title.textContent = current.title;
      updateSummary();
    }

    function resetSession() {
      var filtered = filteredItems();
      var remaining = filtered.filter(function (item) { return !known[item.id]; });
      total = filtered.length;
      learned = total - remaining.length;
      queue = order === 'slides' ? remaining.slice() : shuffle(remaining);
      missed = 0;
      skipped = 0;
      orderButton.textContent = order === 'slides' ? 'Порядок: по слайдам' : 'Порядок: случайно';
      orderButton.setAttribute('aria-pressed', order === 'slides' ? 'true' : 'false');
      nextCard();
    }

    topicPicker = global.MathLabChapterPicker && typeof global.MathLabChapterPicker.attach === 'function'
      ? global.MathLabChapterPicker.attach({
          element: topicHost,
          sections: data.sections.map(function (section) { return { id: section.id, title: section.title }; }),
          allLabel: 'Все темы',
          onChange: function (sectionId) {
            activeSection = sectionId;
            resetSession();
          }
        })
      : null;

    buildQuestionFilter();
    questionFilter.addEventListener('change', function () {
      activeQuestion = questionFilter.value === '' ? null : Number(questionFilter.value);
      resetSession();
    });

    checkButton.addEventListener('click', function () {
      if (!current || answered) return;
      answered = true;
      resultSource.textContent = 'Источник: ' + current.src + questionLabel(current);
      resultBody.innerHTML = current.html;
      renderMath(resultBody);
      result.hidden = false;
      checkButton.hidden = true;
      input.readOnly = true;
    });

    nextButton.addEventListener('click', function () {
      if (!current) return;
      skipped += 1;
      nextCard();
    });

    knownButton.addEventListener('click', function () {
      if (!current || !answered) return;
      known[current.id] = true;
      saveKnown();
      updateMistake(current.id, true);
      learned += 1;
      nextCard();
    });

    unknownButton.addEventListener('click', function () {
      if (!current || !answered) return;
      missed += 1;
      updateMistake(current.id, false);
      var position = Math.min(queue.length, 3 + Math.floor(Math.random() * 4));
      queue.splice(position, 0, current);
      nextCard();
    });

    orderButton.addEventListener('click', function () {
      order = order === 'slides' ? 'random' : 'slides';
      resetSession();
    });

    restartButton.addEventListener('click', function () {
      filteredItems().forEach(function (item) { delete known[item.id]; });
      saveKnown();
      resetSession();
    });

    resetButton.addEventListener('click', function () {
      var count = Object.keys(known).filter(function (id) { return !!known[id]; }).length;
      if (!count) {
        summary.textContent = 'Пока нет выученных формулировок для сброса.';
        return;
      }
      if (typeof global.confirm === 'function' && !global.confirm('Сбросить отметки «Знал» для всех формулировок? Прогресс других режимов и список ошибок не изменятся.')) return;
      known = {};
      saveKnown();
      resetSession();
    });

    resetSession();

    return {
      getItems: function () { return all.slice(); },
      getState: function () {
        return {
          total: total,
          learned: learned,
          queued: queue.length,
          currentId: current ? current.id : null,
          answered: answered,
          order: order,
          section: activeSection,
          question: activeQuestion,
          missed: missed,
          skipped: skipped
        };
      },
      addMistake: function (cardId) { updateMistake(cardId, false); },
      clearMistake: function (cardId) { updateMistake(cardId, true); },
      destroy: function () { if (topicPicker && topicPicker.destroy) topicPicker.destroy(); }
    };
  }

  global.MathLabLimitsRecall = { attach: attach };
}(window));
