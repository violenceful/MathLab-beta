/* MathLab Limits — spaced repetition for mistakes from tests and formulations.
   Storage is shared only inside the Limits trainer: t:<test-id>, c:<card-id>. */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'mathlab-limits-mistakes-v1';
  var CHANGE_EVENT = 'mathlab-limits-mistakes-change';
  var LEGACY_MAX_BOX = 3; // keep validating the existing box field without migrating stored records
  var MISTAKE_STEPS = [1, 3, 7];
  var DAY_MS = 86400000;

  function shuffle(items) {
    var result = items.slice();
    for (var i = result.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var temporary = result[i];
      result[i] = result[j];
      result[j] = temporary;
    }
    return result;
  }

  function attach(config) {
    config = config || {};
    var root = config.root;
    var course = config.courseData || global.MathLabLimitsData;
    var bank = config.testData || global.MathLabLimitsTestData;
    if (!root || !course || !Array.isArray(course.sections) || !bank || !Array.isArray(bank.questions)) {
      throw new Error('MathLabLimitsErrors.attach requires course data and the test bank.');
    }
    if (!global.MathLabQuiz || typeof global.MathLabQuiz.bindSingleChoice !== 'function') {
      throw new Error('MathLabQuiz must be loaded before the Limits Errors controller.');
    }

    function byId(id) { return root.querySelector('#' + id); }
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
    function safeGet() {
      try { return global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null; }
      catch (error) { return null; }
    }
    function safeSet(value) {
      try {
        if (global.localStorage) global.localStorage.setItem(STORAGE_KEY, value);
        return true;
      } catch (error) { return false; }
    }
    function escapeHtml(value) {
      return String(value).replace(/[&<>"']/g, function (char) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
      });
    }

    var cards = Object.create(null);
    var cardSections = Object.create(null);
    var sections = Object.create(null);
    course.sections.forEach(function (section) {
      sections[section.id] = section;
      (section.items || []).forEach(function (card) {
        cards[card.id] = card;
        cardSections[card.id] = section.id;
      });
    });

    var questions = Object.create(null);
    bank.questions.forEach(function (question) {
      if (!question || typeof question.id !== 'string') return;
      var card = cards[question.card];
      if (card) questions[question.id] = { question: question, card: card, sectionId: cardSections[card.id] };
    });

    var menu = byId('limits-errors-menu');
    var topicHost = byId('limits-errors-topic-picker');
    var summary = byId('limits-errors-summary');
    var startButton = byId('limits-errors-start');
    var listHost = byId('limits-errors-list');
    var clearButton = byId('limits-errors-clear');
    var train = byId('limits-errors-train');
    var progress = byId('limits-errors-progress');
    var source = byId('limits-errors-source');
    var stem = byId('limits-errors-stem');
    var optionsHost = byId('limits-errors-options');
    var checkButton = byId('limits-errors-check');
    var result = byId('limits-errors-result');
    var resultHead = byId('limits-errors-result-head');
    var resultTrap = byId('limits-errors-result-trap');
    var resultBody = byId('limits-errors-result-body');
    var resultSource = byId('limits-errors-result-source');
    var gradeRow = byId('limits-errors-grade');
    var knownButton = byId('limits-errors-known');
    var unknownButton = byId('limits-errors-unknown');
    var nextButton = byId('limits-errors-next');
    var stopButton = byId('limits-errors-stop');
    var required = [menu, topicHost, summary, startButton, listHost, clearButton, train, progress, source, stem,
      optionsHost, checkButton, result, resultHead, resultTrap, resultBody, resultSource, gradeRow,
      knownButton, unknownButton, nextButton, stopButton];
    if (required.some(function (node) { return !node; })) {
      throw new Error('Limits Errors markup is incomplete.');
    }

    var mistakes = loadMistakes();
    var activeSection = null;
    var queue = [];
    var index = 0;
    var correctCount = 0;
    var masteredCount = 0;
    var current = null;
    var currentAnswered = false;
    var quizController = null;
    var picker = null;
    var clearTimer = null;
    var badge = null;

    function loadMistakes() {
      var raw = safeGet();
      var parsed = null;
      try { parsed = JSON.parse(raw || 'null'); } catch (error) { parsed = null; }
      var incoming = parsed && parsed.items && typeof parsed.items === 'object' && !Array.isArray(parsed.items)
        ? parsed.items : {};
      var clean = Object.create(null);
      Object.keys(incoming).forEach(function (key) {
        var exists = key.indexOf('t:') === 0 ? !!questions[key.slice(2)]
          : key.indexOf('c:') === 0 ? !!cards[key.slice(2)] : false;
        if (!exists) return;
        var item = incoming[key];
        if (!item || typeof item !== 'object') return;
        var box = Math.floor(Number(item.box));
        var due = Number(item.due);
        var wrong = Math.floor(Number(item.wrong));
        clean[key] = {
          box: Number.isFinite(box) ? Math.max(0, Math.min(LEGACY_MAX_BOX, box)) : 0,
          due: Number.isFinite(due) && due > 0 ? due : Date.now(),
          wrong: Number.isFinite(wrong) ? Math.max(1, wrong) : 1
        };
      });
      if ((raw && (!parsed || !parsed.items || Object.keys(clean).length !== Object.keys(incoming).length)) ||
          (parsed && !parsed.items)) {
        safeSet(JSON.stringify({ items: clean }));
      }
      return clean;
    }

    function saveMistakes() {
      safeSet(JSON.stringify({ items: mistakes }));
      updateBadge();
    }

    function addMistake(key) {
      var previous = mistakes[key];
      mistakes[key] = {
        box: 0,
        due: Date.now(),
        wrong: previous ? Math.max(1, Number(previous.wrong) || 1) + 1 : 1
      };
      saveMistakes();
    }

    function gradeMistake(key, isCorrect) {
      var item = mistakes[key];
      if (!item) return null;
      if (!isCorrect) {
        item.box = 0;
        item.due = Date.now();
        item.wrong = Math.max(1, Number(item.wrong) || 1) + 1;
        saveMistakes();
        return 'again';
      }
      item.box = Math.max(0, Number(item.box) || 0) + 1;
      if (item.box > MISTAKE_STEPS.length) {
        delete mistakes[key];
        saveMistakes();
        return 'done';
      }
      item.due = Date.now() + MISTAKE_STEPS[item.box - 1] * DAY_MS;
      saveMistakes();
      return 'next';
    }

    function resolve(key) {
      var kind = key.slice(0, 1);
      var id = key.slice(2);
      var entry;
      if (kind === 't') {
        entry = questions[id];
        if (!entry) return null;
        return {
          key: key,
          kind: 't',
          question: entry.question,
          card: entry.card,
          sectionId: entry.sectionId,
          mistake: mistakes[key]
        };
      }
      if (kind === 'c' && cards[id]) {
        return {
          key: key,
          kind: 'c',
          card: cards[id],
          sectionId: cardSections[id],
          mistake: mistakes[key]
        };
      }
      return null;
    }

    function whenDue(item) {
      var remaining = item.due - Date.now();
      if (remaining <= 0) return 'сейчас';
      var hours = Math.ceil(remaining / 3600000);
      if (hours < 24) return 'через ' + hours + ' ч';
      return 'через ' + Math.ceil(hours / 24) + ' дн.';
    }

    function withPeriod(value) { return /[.!?]$/.test(value) ? value : value + '.'; }

    function getItems() {
      var items = [];
      var changed = false;
      Object.keys(mistakes).forEach(function (key) {
        var item = resolve(key);
        if (!item) {
          delete mistakes[key];
          changed = true;
          return;
        }
        if (activeSection !== null && item.sectionId !== activeSection) return;
        items.push(item);
      });
      if (changed) saveMistakes();
      return items;
    }

    function dueCount() {
      var now = Date.now();
      return Object.keys(mistakes).filter(function (key) {
        return mistakes[key] && Number(mistakes[key].due) <= now;
      }).length;
    }

    function nextDueAt() {
      var now = Date.now();
      var future = Object.keys(mistakes).map(function (key) {
        return Number(mistakes[key] && mistakes[key].due);
      }).filter(function (due) { return Number.isFinite(due) && due > now; });
      return future.length ? Math.min.apply(null, future) : null;
    }

    function updateBadge() {
      if (badge) badge.refresh();
    }

    function renderMenu() {
      var items = getItems();
      var now = Date.now();
      var due = items.filter(function (item) { return item.mistake.due <= now; });
      var allCount = Object.keys(mistakes).length;
      var section = activeSection !== null ? sections[activeSection] : null;
      if (!items.length) {
        summary.textContent = allCount
          ? 'В выбранной теме ошибок нет.'
          : 'Пока пусто. Сюда попадают неверные ответы в «Тесте» и отметки «Не знал» в «Формулировках».';
      } else {
        summary.textContent = 'В списке: ' + items.length + (section ? ' · ' + section.title : '') +
          ' · К повторению сейчас: ' + due.length + '.';
        if (!due.length) {
          var nextDue = Math.min.apply(null, items.map(function (item) { return item.mistake.due; }));
          summary.textContent += ' Ближайшее повторение: ' + withPeriod(whenDue({ due: nextDue }));
        }
      }
      startButton.textContent = 'Повторить сейчас (' + due.length + ')';
      startButton.disabled = due.length === 0;
      clearButton.hidden = allCount === 0;

      items.sort(function (a, b) { return a.mistake.due - b.mistake.due; });
      listHost.innerHTML = items.map(function (item) {
        var title = escapeHtml(item.card.title || 'Без названия');
        var kind = item.kind === 't' ? 'тест' : 'формулировка';
        return '<div class="limits-errors-row"><div class="limits-errors-row-title">' + title +
          '<small>' + kind + ' · ошибок: ' + item.mistake.wrong + '</small></div>' +
          '<div class="limits-errors-row-due">' + escapeHtml(whenDue(item.mistake)) + '</div></div>';
      }).join('');
      renderMath(listHost);
      updateBadge();
    }

    function showMenu() {
      train.hidden = true;
      menu.hidden = false;
      renderMenu();
    }

    function showTraining() {
      menu.hidden = true;
      train.hidden = false;
      renderNext();
    }

    function currentReviewNote(status) {
      if (status === 'done') return 'Освоено: удалено из списка ошибок.';
      if (status === 'again') return 'Ответ неверный — задача вернётся в повторение сразу.';
      var item = mistakes[current.key];
      return item ? 'Следующее повторение: ' + withPeriod(whenDue(item)) : '';
    }

    function renderNext() {
      result.hidden = true;
      gradeRow.hidden = true;
      nextButton.hidden = true;
      checkButton.hidden = true;
      optionsHost.innerHTML = '';
      stem.textContent = '';
      currentAnswered = false;
      current = null;
      if (quizController) quizController.hide();

      if (index >= queue.length) {
        var finished = 'Готово: верно ' + correctCount + ' из ' + queue.length +
          (masteredCount ? ' · освоено: ' + masteredCount : '') + '.';
        showMenu();
        summary.textContent = finished + ' ' + summary.textContent;
        return;
      }

      current = queue[index];
      var title = current.kind === 't' ? current.question.stem : current.card.title;
      source.textContent = (sections[current.sectionId] ? sections[current.sectionId].title : 'Теория пределов') +
        ' · ' + (current.kind === 't' ? 'тест' : 'формулировка') + ' · ' + current.card.src + questionLabel(current.card);
      if (current.kind === 't') {
        stem.innerHTML = title;
        var options = shuffle(current.question.opts.map(function (option, optionIndex) {
          return { text: option, value: String(optionIndex) };
        }));
        optionsHost.innerHTML = options.map(function (option, optionIndex) {
          return '<button class="opt" type="button" data-value="' + option.value + '" aria-pressed="false">' +
            '<span class="opt-l">' + 'АБВГ'.charAt(optionIndex) + '</span>' +
            '<span class="opt-t">' + option.text + '</span></button>';
        }).join('');
        checkButton.textContent = 'Проверить ответ';
        quizController.reset();
      } else {
        stem.textContent = title;
        checkButton.textContent = 'Проверка';
        checkButton.hidden = false;
        checkButton.disabled = false;
      }
      progress.textContent = 'Повторение ' + (index + 1) + ' из ' + queue.length + ' · Верно: ' + correctCount + '.';
      renderMath(stem);
      renderMath(optionsHost);
    }

    function finishGrade(key, isCorrect) {
      var status = gradeMistake(key, isCorrect);
      if (isCorrect) correctCount += 1;
      if (status === 'done') masteredCount += 1;
      return status;
    }

    function gradeTest(state) {
      currentAnswered = true;
      var status = finishGrade(current.key, state.isCorrect);
      resultHead.textContent = (state.isCorrect ? '✓ Верно' : '✗ Неверно') + ' · ' + currentReviewNote(status);
      resultTrap.innerHTML = current.question.trap || 'Для этого вопроса отдельное объяснение не добавлено.';
      resultBody.innerHTML = current.card.html;
      resultSource.textContent = 'Связанная теория · ' + current.card.src + questionLabel(current.card);
      result.hidden = false;
      progress.textContent = 'Повторение ' + (index + 1) + ' из ' + queue.length + ' · Верно: ' + correctCount + '.';
      renderMath(resultTrap);
      renderMath(resultBody);
      renderMath(resultSource);
    }

    function questionLabel(card) {
      var directQuestion = Number.isInteger(card.examQuestion)
        ? card.examQuestion
        : (Array.isArray(card.q) && card.q.length === 1 ? card.q[0] : null);
      return directQuestion === null ? '' : ' · Экзаменационный вопрос: ' + directQuestion;
    }

    function nextItem() {
      index += 1;
      renderNext();
    }

    function exitReview() {
      current = null;
      showMenu();
    }

    function startReview() {
      var due = getItems().filter(function (item) { return item.mistake.due <= Date.now(); });
      if (!due.length) return;
      queue = shuffle(due);
      index = 0;
      correctCount = 0;
      masteredCount = 0;
      current = null;
      showTraining();
    }

    function clearErrors() {
      if (clearButton.getAttribute('data-armed') !== '1') {
        clearButton.setAttribute('data-armed', '1');
        clearButton.textContent = 'Нажмите ещё раз, чтобы очистить всё';
        clearTimer = global.setTimeout(function () {
          clearButton.removeAttribute('data-armed');
          clearButton.textContent = 'Очистить список ошибок';
        }, 4000);
        return;
      }
      if (clearTimer !== null) global.clearTimeout(clearTimer);
      clearTimer = null;
      clearButton.removeAttribute('data-armed');
      clearButton.textContent = 'Очистить список ошибок';
      mistakes = Object.create(null);
      saveMistakes();
      renderMenu();
    }

    function addCardFromRecall(cardId) {
      if (cards[cardId]) addMistake('c:' + cardId);
    }

    function addTestFromResult(questionId) {
      if (questions[questionId]) addMistake('t:' + questionId);
    }

    function refreshFromStorage() {
      mistakes = loadMistakes();
      renderMenu();
    }
    function onMistakesChanged(event) {
      if (event && event.detail && event.detail.source === 'errors') return;
      refreshFromStorage();
    }
    function onStorageChanged(event) {
      if (!event || event.key === STORAGE_KEY || event.key === null) refreshFromStorage();
    }

    if (typeof global.addEventListener === 'function') {
      global.addEventListener(CHANGE_EVENT, onMistakesChanged);
      global.addEventListener('storage', onStorageChanged);
    }

    picker = global.MathLabChapterPicker && typeof global.MathLabChapterPicker.attach === 'function'
      ? global.MathLabChapterPicker.attach({
          element: topicHost,
          sections: course.sections.map(function (section) { return { id: section.id, title: section.title }; }),
          allLabel: 'Все разделы',
          onChange: function (sectionId) {
            activeSection = sectionId;
            renderMenu();
          }
        })
      : null;

    quizController = global.MathLabQuiz.bindSingleChoice({
      optionsId: 'limits-errors-options',
      checkId: 'limits-errors-check',
      nextId: 'limits-errors-next',
      resultId: 'limits-errors-result',
      optionSelector: '.opt',
      nextHiddenUntilCheck: true,
      getQuestion: function () { return current && current.kind === 't' ? current : null; },
      getCorrectValue: function () { return '0'; },
      onCheck: gradeTest,
      onNext: nextItem
    });

    checkButton.addEventListener('click', function () {
      if (!current || current.kind !== 'c' || currentAnswered) return;
      currentAnswered = true;
      resultHead.textContent = '';
      resultTrap.textContent = '';
      resultBody.innerHTML = current.card.html;
      resultSource.textContent = 'Источник: ' + current.card.src + questionLabel(current.card);
      result.hidden = false;
      gradeRow.hidden = false;
      checkButton.hidden = true;
      renderMath(resultBody);
      renderMath(resultSource);
    });

    knownButton.addEventListener('click', function () {
      if (!current || current.kind !== 'c' || !currentAnswered) return;
      finishGrade(current.key, true);
      nextItem();
    });
    unknownButton.addEventListener('click', function () {
      if (!current || current.kind !== 'c' || !currentAnswered) return;
      finishGrade(current.key, false);
      nextItem();
    });
    startButton.addEventListener('click', startReview);
    stopButton.addEventListener('click', exitReview);
    clearButton.addEventListener('click', clearErrors);

    if (global.MathLabErrorBadge && typeof global.MathLabErrorBadge.attach === 'function') {
      badge = global.MathLabErrorBadge.attach({
        button: byId('limits-tab-mist'),
        label: 'Ошибки',
        getCount: dueCount,
        getNextUpdateAt: nextDueAt
      });
    }
    renderMenu();

    return {
      refresh: refreshFromStorage,
      addCard: addCardFromRecall,
      addTest: addTestFromResult,
      getState: function () {
        var due = Object.keys(mistakes).filter(function (key) { return mistakes[key].due <= Date.now(); }).length;
        return {
          count: Object.keys(mistakes).length,
          due: due,
          section: activeSection,
          mode: train.hidden ? 'menu' : 'review',
          index: index,
          total: queue.length,
          correct: correctCount,
          mastered: masteredCount,
          currentKey: current ? current.key : null,
          currentKind: current ? current.kind : null,
          currentAnswered: currentAnswered
        };
      },
      destroy: function () {
        if (typeof global.removeEventListener === 'function') {
          global.removeEventListener(CHANGE_EVENT, onMistakesChanged);
          global.removeEventListener('storage', onStorageChanged);
        }
        if (picker) picker.destroy();
        if (badge) badge.destroy();
        if (clearTimer !== null) global.clearTimeout(clearTimer);
      }
    };
  }

  global.MathLabLimitsErrors = { attach: attach };
}(window));
