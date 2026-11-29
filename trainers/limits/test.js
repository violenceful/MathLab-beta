/* MathLab Limits — staged single-choice test mode.
   Uses the same explicit-check interaction as the Integration reference.
   The test bank is split into small data files and reuses the approved notes. */
(function (global) {
  'use strict';

  var MISTAKES_KEY = 'mathlab-limits-mistakes-v1';
  var MISTAKES_CHANGE_EVENT = 'mathlab-limits-mistakes-change';

  function shuffle(items) {
    var result = items.slice();
    for (var i = result.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = result[i];
      result[i] = result[j];
      result[j] = temp;
    }
    return result;
  }

  function filterQuestions(questions, sectionId, examQuestion) {
    return (questions || []).filter(function (question) {
      if (sectionId === 'table' && question.tableRelated !== true) return false;
      if (sectionId && sectionId !== 'table' && question.sec !== sectionId) return false;
      if (examQuestion !== null && examQuestion !== undefined) {
        return Array.isArray(question.q) && question.q.indexOf(Number(examQuestion)) !== -1;
      }
      return true;
    });
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }

  function attach(config) {
    config = config || {};
    var root = config.root;
    var course = config.courseData || global.MathLabLimitsData;
    var bank = config.testData || global.MathLabLimitsTestData;
    if (!root || !course || !Array.isArray(course.sections) || !bank || !Array.isArray(bank.questions)) {
      throw new Error('MathLabLimitsTest.attach requires the course data and a test bank.');
    }
    if (!global.MathLabQuiz || typeof global.MathLabQuiz.bindSingleChoice !== 'function') {
      throw new Error('MathLabQuiz must be loaded before the Limits test controller.');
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
    function safeGet(key) {
      try { return global.localStorage ? global.localStorage.getItem(key) : null; }
      catch (error) { return null; }
    }
    function safeSet(key, value) {
      try {
        if (global.localStorage) global.localStorage.setItem(key, value);
        return true;
      } catch (error) { return false; }
    }
    function notifyMistakesChanged() {
      try {
        if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
          global.dispatchEvent(new global.CustomEvent(MISTAKES_CHANGE_EVENT, { detail: { source: 'test' } }));
        }
      } catch (error) {
        // Notification is best-effort; persisted data remain authoritative.
      }
    }
    function updateMistake(question, isCorrect) {
      try {
        var raw = safeGet(MISTAKES_KEY);
        var parsed = raw ? JSON.parse(raw) : null;
        var items = parsed && parsed.items && typeof parsed.items === 'object' && !Array.isArray(parsed.items)
          ? parsed.items : {};
        var key = 't:' + question.id;
        var previous = items[key];
        if (isCorrect) {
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
        // Storage errors must not interrupt a test attempt.
      }
    }
    function renderQuestionFilter() {
      var html = '<option value="">Все вопросы экзамена</option>';
      course.examQuestions.forEach(function (item) {
        html += '<option value="' + item.id + '">Вопрос ' + item.id + ' · ' + escapeHtml(item.title) + '</option>';
      });
      examFilter.innerHTML = html;
    }
    function questionSource(question) {
      var labels = [question.cardObj.src];
      if (Array.isArray(question.q) && question.q.length) labels.push('Экзаменационный вопрос: ' + question.q.join(', '));
      return labels.join(' · ');
    }

    var tableData = config.tableData || global.MathLabLimitsTableData || { groups: [] };
    var tableQuestionIds = Object.create(null);
    (tableData.groups || []).forEach(function (group) {
      (group.questionIds || []).forEach(function (id) { tableQuestionIds[id] = true; });
    });

    var cards = Object.create(null);
    var sections = Object.create(null);
    course.sections.forEach(function (section) {
      sections[section.id] = section;
      section.items.forEach(function (card) { cards[card.id] = card; });
    });
    var questions = bank.questions.map(function (item) {
      var card = cards[item.card];
      if (!card) throw new Error('Limits test question ' + item.id + ' references a missing card: ' + item.card);
      if (!Array.isArray(item.opts) || item.opts.length !== 4) throw new Error('Limits test question ' + item.id + ' must have four options.');
      if (!item.opts[0]) throw new Error('Limits test question ' + item.id + ' must store the correct option first.');
      return Object.assign({}, item, {
        cardObj: card,
        sectionTitle: sections[item.sec] ? sections[item.sec].title : item.sec,
        tableRelated: !!tableQuestionIds[item.id],
        correctIndex: 0
      });
    });

    var topicHost = byId('limits-test-topic-picker');
    var examFilter = byId('limits-test-question-filter');
    var orderButton = byId('limits-test-order');
    var summary = byId('limits-test-summary');
    var restartButton = byId('limits-test-restart');
    var source = byId('limits-test-source');
    var stem = byId('limits-test-stem');
    var optionsHost = byId('limits-test-options');
    var checkButton = byId('limits-test-check');
    var result = byId('limits-test-result');
    var resultHead = byId('limits-test-result-head');
    var trap = byId('limits-test-trap');
    var theory = byId('limits-test-theory');
    var resultSource = byId('limits-test-result-source');
    var nextButton = byId('limits-test-next');

    var activeSection = null;
    var activeExamQuestion = null;
    var order = 'random';
    var queue = [];
    var index = 0;
    var score = 0;
    var skipped = 0;
    var current = null;
    var picker = null;
    var quizController = null;

    function visibleQuestions() {
      return filterQuestions(questions, activeSection, activeExamQuestion);
    }
    function updateSummary() {
      if (!queue.length) return;
      if (index >= queue.length) {
        summary.textContent = 'Завершено: верно ' + score + ' из ' + queue.length + (skipped ? ' · Пропущено: ' + skipped : '') + '.';
      } else {
        summary.textContent = 'Вопрос ' + (index + 1) + ' из ' + queue.length + ' · Верно: ' + score + (skipped ? ' · Пропущено: ' + skipped : '') + ' · ' + (order === 'ordered' ? 'по порядку' : 'случайно') + '.';
      }
    }
    function renderCurrent() {
      result.hidden = true;
      current = null;
      if (!queue.length) {
        summary.textContent = 'По выбранным фильтрам вопросов нет. Выберите другую тему или экзаменационный вопрос.';
        source.textContent = '';
        stem.textContent = 'В этой части курса пока нет вопросов для выбранного фильтра.';
        optionsHost.innerHTML = '';
        quizController.hide();
        nextButton.textContent = 'Следующая';
        return;
      }
      if (index >= queue.length) {
        updateSummary();
        source.textContent = '';
        stem.textContent = 'Тест завершён. Можно изменить фильтры или пройти его заново.';
        optionsHost.innerHTML = '';
        quizController.hide();
        restartButton.hidden = false;
        nextButton.textContent = 'Следующая';
        return;
      }

      current = queue[index];
      updateSummary();
      source.textContent = current.sectionTitle + ' · ' + questionSource(current);
      stem.innerHTML = current.stem;
      var optionItems = shuffle(current.opts.map(function (text, optionIndex) {
        return { text: text, value: String(optionIndex) };
      }));
      optionsHost.innerHTML = optionItems.map(function (option, optionIndex) {
        return '<button class="opt" type="button" data-value="' + option.value + '" aria-pressed="false"><span class="opt-l">' + 'АБВГ'.charAt(optionIndex) + '</span><span class="opt-t">' + option.text + '</span></button>';
      }).join('');
      quizController.reset();
      renderMath(stem);
      renderMath(optionsHost);
      nextButton.textContent = index + 1 >= queue.length ? 'Показать итог' : 'Следующая';
    }
    function resetAttempt() {
      var filtered = visibleQuestions();
      queue = order === 'ordered' ? filtered.slice() : shuffle(filtered);
      index = 0;
      score = 0;
      skipped = 0;
      current = null;
      renderCurrent();
      if (picker) picker.setValue(activeSection);
    }
    function grade(state) {
      if (!current) return;
      if (state.isCorrect) score += 1;
      updateMistake(current, state.isCorrect);
      resultHead.textContent = state.isCorrect ? '✓ Верно' : '✗ Неверно';
      trap.innerHTML = current.trap;
      theory.innerHTML = current.cardObj.html;
      resultSource.textContent = 'Теория по карточке · ' + questionSource(current);
      renderMath(trap);
      renderMath(theory);
      result.hidden = false;
      updateSummary();
    }
    function next(state) {
      if (!state.answered) skipped += 1;
      index += 1;
      renderCurrent();
    }
    function hasProgress() {
      var state = quizController.getState();
      return index > 0 || state.answered || state.selected !== null || score > 0 || skipped > 0;
    }

    var topicSections = course.sections.filter(function (section) {
      return questions.some(function (question) { return question.sec === section.id; });
    }).map(function (section) { return { id: section.id, title: section.title }; });
    if (questions.some(function (question) { return question.tableRelated; })) {
      topicSections.push({ id: 'table', title: 'Таблица' });
    }
    if (global.MathLabChapterPicker && typeof global.MathLabChapterPicker.attach === 'function') {
      picker = global.MathLabChapterPicker.attach({
        element: topicHost,
        sections: topicSections,
        allLabel: 'Все темы',
        onChange: function (sectionId) { activeSection = sectionId; resetAttempt(); }
      });
    }

    renderQuestionFilter();
    examFilter.addEventListener('change', function () {
      activeExamQuestion = examFilter.value === '' ? null : Number(examFilter.value);
      resetAttempt();
    });

    quizController = global.MathLabQuiz.bindSingleChoice({
      optionsId: 'limits-test-options',
      checkId: 'limits-test-check',
      nextId: 'limits-test-next',
      resultId: 'limits-test-result',
      optionSelector: '.opt',
      getQuestion: function () { return current; },
      getCorrectValue: function (question) { return String(question.correctIndex); },
      onCheck: grade,
      onNext: next
    });

    orderButton.addEventListener('click', function () {
      if (hasProgress() && !global.confirm('Изменить порядок и начать тест заново? Текущая попытка будет сброшена. Уже добавленные ошибки останутся в разделе «Ошибки».')) return;
      order = order === 'random' ? 'ordered' : 'random';
      orderButton.textContent = order === 'ordered' ? 'Порядок: по порядку' : 'Порядок: случайно';
      orderButton.setAttribute('aria-pressed', String(order === 'ordered'));
      resetAttempt();
    });
    restartButton.addEventListener('click', function () {
      if (!global.confirm('Перезапустить тест с выбранными фильтрами? Текущая попытка и счёт будут сброшены. Уже добавленные ошибки останутся в разделе «Ошибки».')) return;
      resetAttempt();
    });

    resetAttempt();

    return {
      reset: resetAttempt,
      getState: function () {
        return {
          section: activeSection,
          examQuestion: activeExamQuestion,
          order: order,
          index: index,
          score: score,
          skipped: skipped,
          total: queue.length,
          questionId: current ? current.id : null
        };
      },
      destroy: function () { if (picker) picker.destroy(); }
    };
  }

  global.MathLabLimitsTest = {
    attach: attach,
    filterQuestions: filterQuestions
  };
}(window));
