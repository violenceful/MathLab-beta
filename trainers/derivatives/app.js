(function (global) {
  'use strict';

  var THEORY = global.MathLabDerivativesTheory;
  var TABLE = global.MathLabDerivativesTable;
  var TEST_BANK = global.MathLabDerivativesTests;
  var TASK_BANK = global.MathLabDerivativesTasks;
  var DAY_MS = 86400000;
  var EXAM_LABELS = {
    1: 'Производная и обратная функция',
    2: 'Таблица производных',
    3: 'Производные выражений и сложной функции',
    4: 'Дифференцируемость и дифференциал',
    5: 'Высшие производные и формула Лейбница',
    6: 'Дифференциалы высших порядков',
    7: 'Монотонность в точке, Ферма и Ролль',
    8: 'Теоремы Лагранжа и Коши',
    9: 'Правило Лопиталя',
    10: 'Локальная формула Тейлора',
    11: 'Глобальная формула Тейлора',
    12: 'Монотонность на промежутке и экстремум',
    13: 'Первое достаточное условие экстремума',
    14: 'Второе достаточное условие экстремума',
    15: 'Третье условие экстремума и значения на отрезке',
    16: 'Выпуклость функции',
    17: 'Точки перегиба',
    18: 'Асимптоты и исследование функции'
  };
  var KEYS = {
    recall: 'mathlab-derivatives-recall-v1',
    mistakes: 'mathlab-derivatives-mistakes-v1',
    tasks: 'mathlab-derivatives-tasks-v1'
  };

  var $ = function (id) { return document.getElementById(id); };
  var theorySections = THEORY.sections;
  var cards = [];
  var cardById = Object.create(null);
  var tests = TEST_BANK.questions;
  var testById = Object.create(null);
  var tasks = TASK_BANK.tasks;
  var taskBlocks = TASK_BANK.blocks;
  var taskById = Object.create(null);
  var sectionById = Object.create(null);
  var sectionIdToTitle = Object.create(null);
  var chapterPickers = Object.create(null);

  theorySections.forEach(function (section) {
    sectionById[section.id] = section;
    sectionIdToTitle[section.id] = section.title;
    section.items.forEach(function (item) {
      var enriched = {
        id: item.id,
        title: item.title,
        html: item.html,
        examQuestion: item.examQuestion,
        q: item.q || [],
        sectionId: section.id,
        sectionTitle: section.title,
        source: item.source || {}
      };
      cards.push(enriched);
      cardById[item.id] = enriched;
    });
  });
  tests.forEach(function (question) { testById[question.id] = question; });
  taskBlocks.forEach(function (block) { sectionIdToTitle[block.id] = block.title; });
  tasks.forEach(function (task) { taskById[task.id] = task; });

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  /* Theory source contains only intentional <b> and <br> tags. Escape everything
     else before restoring those two tags; mathematical comparisons stay text. */
  function safeTheoryHtml(value) {
    return escapeHtml(value)
      .replace(/&lt;b&gt;/gi, '<b>')
      .replace(/&lt;\/b&gt;/gi, '</b>')
      .replace(/&lt;br\s*\/?&gt;/gi, '<br>');
  }

  function setRich(element, value) {
    element.innerHTML = safeTheoryHtml(value || '');
  }

  function setText(element, value) {
    element.textContent = value == null ? '' : String(value);
  }

  function shuffle(list) {
    var result = list.slice();
    for (var i = result.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = result[i];
      result[i] = result[j];
      result[j] = temp;
    }
    return result;
  }

  function renderMath(element) {
    if (!element || typeof global.renderMathInElement !== 'function') return;
    global.renderMathInElement(element, {
      delimiters: [
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false }
      ],
      throwOnError: true,
      strict: 'error',
      ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code']
    });
  }

  function makeMathNode(element, latex, display) {
    element.textContent = display ? '\\[' + latex + '\\]' : '\\(' + latex + '\\)';
  }

  function readStorage(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try { global.localStorage.setItem(key, JSON.stringify(value)); }
    catch (error) { /* The active session remains usable when storage is unavailable. */ }
  }

  function examFilterOptions(selectId, includeAllLabel) {
    var select = $(selectId);
    var html = '<option value="">' + escapeHtml(includeAllLabel || 'Все вопросы экзамена') + '</option>';
    for (var number = 1; number <= 18; number++) {
      html += '<option value="' + number + '">Пункт ' + number + ' · ' + escapeHtml(EXAM_LABELS[number]) + '</option>';
    }
    select.innerHTML = html;
  }

  function attachChapterPicker(id, sections, selected, onChange, allLabel) {
    if (chapterPickers[id]) chapterPickers[id].destroy();
    chapterPickers[id] = global.MathLabChapterPicker.attach({
      element: $(id),
      sections: sections.map(function (section) { return { id: section.id, title: section.title }; }),
      allId: 'all',
      allLabel: allLabel || 'Все разделы',
      selectedId: selected || 'all',
      toggleSelected: true,
      onChange: onChange
    });
  }

  function renderNotes() {
    var sectionFilter = notesSection;
    var examValue = notesExam;
    var shown = 0;
    var html = '';
    theorySections.forEach(function (section) {
      if (sectionFilter && section.id !== sectionFilter) return;
      var filtered = section.items.filter(function (item) {
        if (examValue && !(item.q || []).some(function (number) { return Number(number) === examValue; })) return false;
        return true;
      });
      if (!filtered.length) return;
      shown += filtered.length;
      html += '<section class="sec"><h2 class="sec-h"><span>' + escapeHtml(section.title) + '</span><span class="cnt">' + filtered.length + '</span></h2>';
      filtered.forEach(function (item) {
        html += '<article class="card"><h3 class="card-t">' + escapeHtml(item.title) + '</h3><div class="card-b theory-body">' + safeTheoryHtml(item.html) + '</div>';
        html += '<div class="card-s">Теоретическая карточка · ' + escapeHtml(section.title);
        if (item.examQuestion) html += ' · экзаменационный пункт ' + escapeHtml(item.examQuestion);
        html += '</div></article>';
      });
      html += '</section>';
    });
    if (!shown) html = '<div class="summary">По выбранным фильтрам карточек нет.</div>';
    $('notes-list').innerHTML = html;
    setText($('notes-summary'), 'Показано ' + shown + ' из ' + cards.length + ' карточек теории.');
    renderMath($('notes-list'));
  }

  var notesSection = null;
  var notesExam = null;
  attachChapterPicker('notes-chapters', theorySections, null, function (value) {
    notesSection = value;
    renderNotes();
  });
  examFilterOptions('notes-exam');
  $('notes-exam').addEventListener('change', function () {
    notesExam = this.value ? Number(this.value) : null;
    renderNotes();
  });
  renderNotes();

  /* Active recall. Marking a card as known is a self-assessment; it does not
     remove or advance an existing spaced-repetition mistake. */
  var recallState = readStorage(KEYS.recall, { known: {} });
  var recallKnown = recallState.known && typeof recallState.known === 'object' ? recallState.known : {};
  var recallSection = null;
  var recallExam = null;
  var recallOrder = 'random';
  var recallQueue = [];
  var recallCurrent = null;
  var recallLearned = 0;
  var recallSkipped = 0;
  var recallMissed = 0;
  var recallTotal = 0;
  var recallRevealed = false;

  function saveRecall() { writeStorage(KEYS.recall, { known: recallKnown }); }

  function recallFiltered() {
    return cards.filter(function (card) {
      if (recallSection && card.sectionId !== recallSection) return false;
      if (recallExam && !(card.q || []).some(function (n) { return Number(n) === recallExam; })) return false;
      return true;
    });
  }

  function recallNext() {
    recallCurrent = null;
    recallRevealed = false;
    $('recall-answer').hidden = true;
    $('recall-grade').hidden = true;
    $('recall-reveal').hidden = false;
    $('recall-skip').hidden = false;
    $('recall-input').value = '';
    $('recall-input').readOnly = false;

    if (!recallQueue.length) {
      setText($('recall-section'), 'Набор завершён');
      setText($('recall-title'), recallTotal ? 'Все формулировки просмотрены.' : 'По этому фильтру формулировок нет.');
      setText($('recall-summary'), 'Отмечено «Знал»: ' + recallLearned + ' · Не знал: ' + recallMissed + ' · Пропущено: ' + recallSkipped + '.');
      $('recall-reveal').hidden = true;
      $('recall-skip').hidden = true;
      $('recall-restart').hidden = recallTotal === 0;
      return;
    }

    $('recall-restart').hidden = true;
    recallCurrent = recallQueue.shift();
    setText($('recall-section'), recallCurrent.sectionTitle);
    setText($('recall-title'), recallCurrent.title);
    setText($('recall-summary'), 'Отмечено «Знал»: ' + recallLearned + ' из ' + recallTotal + ' · В очереди: ' + (recallQueue.length + 1) + '.');
  }

  function recallStart() {
    var filtered = recallFiltered();
    var unlearned = filtered.filter(function (card) { return !recallKnown[card.id]; });
    recallTotal = filtered.length;
    recallLearned = filtered.length - unlearned.length;
    recallSkipped = 0;
    recallMissed = 0;
    recallQueue = recallOrder === 'random' ? shuffle(unlearned) : unlearned.slice();
    recallNext();
  }

  attachChapterPicker('recall-chapters', theorySections, null, function (value) {
    recallSection = value;
    recallStart();
  });
  examFilterOptions('recall-exam');
  $('recall-exam').addEventListener('change', function () {
    recallExam = this.value ? Number(this.value) : null;
    recallStart();
  });
  $('recall-order').addEventListener('click', function () {
    recallOrder = recallOrder === 'random' ? 'source' : 'random';
    this.textContent = recallOrder === 'random' ? 'Порядок: случайно' : 'Порядок: по конспекту';
    this.setAttribute('aria-pressed', String(recallOrder === 'source'));
    recallStart();
  });
  $('recall-reveal').addEventListener('click', function () {
    if (!recallCurrent || recallRevealed) return;
    recallRevealed = true;
    setRich($('recall-answer-body'), recallCurrent.html);
    $('recall-answer').hidden = false;
    $('recall-grade').hidden = false;
    $('recall-reveal').hidden = true;
    $('recall-input').readOnly = true;
    renderMath($('recall-answer-body'));
  });
  $('recall-yes').addEventListener('click', function () {
    if (!recallCurrent || !recallRevealed) return;
    recallKnown[recallCurrent.id] = true;
    saveRecall();
    recallLearned++;
    recallNext();
  });
  $('recall-no').addEventListener('click', function () {
    if (!recallCurrent || !recallRevealed) return;
    recallMissed++;
    addMistake('c:' + recallCurrent.id);
    var insertAt = Math.min(recallQueue.length, 2 + Math.floor(Math.random() * 3));
    recallQueue.splice(insertAt, 0, recallCurrent);
    recallNext();
  });
  $('recall-skip').addEventListener('click', function () {
    if (!recallCurrent) return;
    recallSkipped++;
    recallNext();
  });
  $('recall-restart').addEventListener('click', function () {
    recallFiltered().forEach(function (card) { delete recallKnown[card.id]; });
    saveRecall();
    recallStart();
  });
  recallStart();

  /* Exam question metadata. */
  function questionSectionTitle(id) {
    return sectionIdToTitle[id] || 'Раздел';
  }

  /* Test mode. The shared MathLabQuiz component only records the selection;
     grading is always explicit through the visible button. */
  var testSection = null;
  var testExam = null;
  var testOrder = 'random';
  var testQueue = [];
  var testIndex = 0;
  var testCurrent = null;
  var testAnswered = 0;
  var testCorrect = 0;
  var testSkipped = 0;
  var testScore = 0;
  var testController = global.MathLabQuiz.bindSingleChoice({
    optionsId: 'test-options',
    checkId: 'test-check',
    nextId: 'test-next',
    optionSelector: '.opt',
    nextHiddenUntilCheck: false,
    getQuestion: function () { return testCurrent; },
    getCorrectValue: function (question) {
      var correct = question.options.filter(function (option) { return option.isCorrect; })[0];
      return correct ? String(correct.id) : '';
    },
    onCheck: function (state) {
      testAnswered++;
      if (state.isCorrect) testCorrect++;
      else addMistake('t:' + state.question.id);
      testScore = Math.round((testCorrect / testAnswered) * 100);
      var buttons = $('test-options').querySelectorAll('.opt');
      Array.prototype.forEach.call(buttons, function (button) {
        var option = state.question.options.filter(function (item) { return String(item.id) === button.getAttribute('data-value'); })[0];
        var feedback = button.querySelector('.option-feedback');
        if (feedback && option) {
          setRich(feedback, option.feedback);
          feedback.hidden = false;
        }
      });
      $('test-feedback').hidden = false;
      $('test-feedback').innerHTML = '<div class="feedback-result ' + (state.isCorrect ? 'good' : 'bad') + '">' + (state.isCorrect ? 'Верно.' : 'Неверно.') + '</div><div>Проверено вопросов: ' + testAnswered + ' · Правильных: ' + testCorrect + ' (' + testScore + '%).' + (testSkipped ? ' · Пропущено: ' + testSkipped + '.' : '') + '</div>';
      renderMath($('test-options'));
      setText($('test-summary'), 'Вопросов в наборе: ' + testQueue.length + ' · Проверено: ' + testAnswered + ' · Верно: ' + testCorrect + (testSkipped ? ' · Пропущено: ' + testSkipped : '') + '.');
    },
    onNext: function (state) {
      /* Advancing without an explicit grade is a skip, not an incorrect answer.
         Only the explicit check action can add an item to the mistake queue. */
      if (!state.answered) testSkipped++;
      testIndex++;
      testNext();
    }
  });

  function testFiltered() {
    return tests.filter(function (question) {
      if (testSection && question.sectionId !== testSection) return false;
      if (testExam && Number(question.examQuestion) !== testExam) return false;
      return true;
    });
  }

  function testFinish() {
    testCurrent = null;
    $('test-stem').textContent = 'Набор завершён.';
    $('test-meta').textContent = '';
    $('test-options').innerHTML = '';
    $('test-options').removeAttribute('data-question-id');
    $('test-options').hidden = true;
    $('test-check').hidden = true;
    $('test-next').hidden = true;
    $('test-feedback').hidden = false;
    var resultText = testAnswered ? 'Результат: ' + testCorrect + ' из ' + testAnswered + ' проверенных (' + testScore + '%).' : 'Нет проверенных ответов.';
    $('test-feedback').innerHTML = '<div class="feedback-result good">' + resultText + '</div><div>Пропущено без проверки: ' + testSkipped + ' из ' + testQueue.length + '.</div><div>Только проверенные неверные ответы сохранены в режиме «Ошибки».</div>';
    setText($('test-summary'), 'Тест завершён · ' + testQueue.length + ' вопросов · Проверено: ' + testAnswered + ' · Пропущено: ' + testSkipped + '.');
    $('test-restart').hidden = false;
  }

  function testNext() {
    $('test-feedback').hidden = true;
    $('test-feedback').textContent = '';
    $('test-options').hidden = false;
    $('test-check').hidden = false;
    if (testIndex >= testQueue.length) { testFinish(); return; }
    testCurrent = testQueue[testIndex];
    $('test-options').setAttribute('data-question-id', testCurrent.id);
    var section = sectionById[testCurrent.sectionId];
    setText($('test-meta'), (testIndex + 1) + ' из ' + testQueue.length + ' · ' + (section ? section.title : 'Раздел') + (testCurrent.examQuestion ? ' · экзаменационный пункт ' + testCurrent.examQuestion : ''));
    setRich($('test-stem'), testCurrent.stem);
    var visible = shuffle(testCurrent.options);
    var html = '';
    visible.forEach(function (option, index) {
      html += '<button class="opt" type="button" data-value="' + escapeHtml(option.id) + '" aria-pressed="false"><span class="opt-l">' + 'АБВГ'.charAt(index) + '</span><span class="opt-t">' + safeTheoryHtml(option.text) + '<span class="option-feedback" hidden></span></span></button>';
    });
    $('test-options').innerHTML = html;
    $('test-restart').hidden = false;
    testController.reset();
    $('test-next').textContent = testIndex + 1 >= testQueue.length ? 'Показать итог' : 'Следующая';
    setText($('test-summary'), 'Вопросов в наборе: ' + testQueue.length + ' · Проверено: ' + testAnswered + ' · Верно: ' + testCorrect + (testSkipped ? ' · Пропущено: ' + testSkipped : '') + '.');
    renderMath($('test-stem'));
    renderMath($('test-options'));
  }

  function testStart() {
    var filtered = testFiltered();
    testQueue = testOrder === 'random' ? shuffle(filtered) : filtered.slice();
    testIndex = 0;
    testCurrent = null;
    testAnswered = 0;
    testCorrect = 0;
    testSkipped = 0;
    testScore = 0;
    $('test-options').hidden = false;
    $('test-feedback').hidden = true;
    $('test-restart').hidden = false;
    if (!filtered.length) {
      $('test-stem').textContent = 'По выбранным фильтрам вопросов нет.';
      $('test-meta').textContent = '';
      $('test-options').innerHTML = '';
      $('test-options').hidden = true;
      $('test-check').hidden = true;
      $('test-next').hidden = true;
      setText($('test-summary'), 'Измените фильтр раздела или экзаменационного пункта.');
      return;
    }
    testNext();
  }

  attachChapterPicker('test-chapters', theorySections, null, function (value) {
    testSection = value;
    testStart();
  });
  examFilterOptions('test-exam');
  $('test-exam').addEventListener('change', function () {
    testExam = this.value ? Number(this.value) : null;
    testStart();
  });
  $('test-order').addEventListener('click', function () {
    var nextOrder = testOrder === 'random' ? 'source' : 'random';
    var hasProgress = testAnswered > 0 || testIndex > 0 || !!$('test-options').querySelector('.opt[aria-pressed="true"]');
    if (hasProgress && !global.confirm('Изменить порядок и начать тест заново? Текущая попытка будет сброшена. Уже добавленные ошибки останутся в разделе «Ошибки».')) return;
    testOrder = nextOrder;
    this.textContent = testOrder === 'random' ? 'Порядок: случайно' : 'Порядок: по порядку';
    this.setAttribute('aria-pressed', String(testOrder === 'source'));
    testStart();
  });
  $('test-restart').addEventListener('click', function () {
    if (!global.confirm('Перезапустить тест с выбранными фильтрами? Текущая попытка и счёт будут сброшены. Уже добавленные ошибки останутся в разделе «Ошибки».')) return;
    testStart();
  });
  testStart();

  /* Table mode: formulas are assigned through textContent before KaTeX parses
     them, so < and > inside mathematics can never become HTML tags. */
  function renderTable() {
    var html = '<section class="sec"><h2 class="sec-h"><span>Основные производные</span><span class="cnt">' + TABLE.items.length + ' формул</span></h2>';
    TABLE.items.forEach(function (item) {
      html += '<article class="card"><h3 class="card-t">' + escapeHtml(item.name) + '</h3><div class="formula-box" data-formula-id="' + escapeHtml(item.id) + '"></div><div class="formula-conditions" id="condition-' + escapeHtml(item.id) + '"></div></article>';
    });
    html += '</section>';
    $('table-list').innerHTML = html;
    TABLE.items.forEach(function (item) {
      var formula = $('table-list').querySelector('[data-formula-id="' + item.id + '"]');
      makeMathNode(formula, item.formula, true);
      setRich($('condition-' + item.id), item.conditions);
    });
    renderMath($('table-list'));
  }
  renderTable();

  /* Spaced repetition. A wrong answer returns the item to due-now. Consecutive
     correct reviews schedule 1, 3 and 7 days; one final correct review removes it. */
  var mistakesState = readStorage(KEYS.mistakes, { items: {} });
  var mistakes = mistakesState.items && typeof mistakesState.items === 'object' ? mistakesState.items : {};
  var mistakesSection = null;
  var mistakeQueue = [];
  var mistakeIndex = 0;
  var mistakeCurrent = null;
  var mistakeBadge = null;
  var mistakeAnswered = false;
  var mistakeSessionCorrect = 0;
  var mistakeQuizController = global.MathLabQuiz.bindSingleChoice({
    optionsId: 'mistake-options',
    checkId: 'mistake-check',
    nextId: 'mistake-next',
    optionSelector: '.opt',
    nextHiddenUntilCheck: true,
    getQuestion: function () { return mistakeCurrent && mistakeCurrent.kind === 'test' ? mistakeCurrent.question : null; },
    getCorrectValue: function (question) {
      var correct = question.options.filter(function (option) { return option.isCorrect; })[0];
      return correct ? String(correct.id) : '';
    },
    onCheck: function (state) {
      mistakeAnswered = true;
      var stage = gradeMistakeItem(state.isCorrect);
      if (state.isCorrect) mistakeSessionCorrect++;
      var buttons = $('mistake-options').querySelectorAll('.opt');
      Array.prototype.forEach.call(buttons, function (button) {
        var option = state.question.options.filter(function (item) { return String(item.id) === button.getAttribute('data-value'); })[0];
        var feedback = button.querySelector('.option-feedback');
        if (feedback && option) {
          setRich(feedback, option.feedback);
          feedback.hidden = false;
        }
      });
      $('mistake-feedback').hidden = false;
      $('mistake-feedback').innerHTML = '<div class="feedback-result ' + (state.isCorrect ? 'good' : 'bad') + '">' + (state.isCorrect ? 'Верно.' : 'Неверно.') + '</div><div>' + escapeHtml(stage.label) + '</div>';
      renderMath($('mistake-options'));
      setText($('mistakes-progress'), 'Повторение ' + (mistakeIndex + 1) + ' из ' + mistakeQueue.length + ' · Правильных в сессии: ' + mistakeSessionCorrect + '.');
    },
    onNext: function () { mistakeIndex++; mistakeNext(); }
  });

  function saveMistakes() { writeStorage(KEYS.mistakes, { items: mistakes }); }
  function dueCount() {
    var now = Date.now();
    return Object.keys(mistakes).filter(function (key) { return mistakes[key] && Number(mistakes[key].due) <= now; }).length;
  }
  function nextDueAt() {
    var now = Date.now();
    var values = Object.keys(mistakes).map(function (key) { return Number(mistakes[key] && mistakes[key].due); }).filter(function (due) { return Number.isFinite(due) && due > now; });
    return values.length ? Math.min.apply(null, values) : null;
  }
  function addMistake(key) {
    var item = mistakes[key];
    if (item) {
      item.box = 0;
      item.due = Date.now();
      item.wrong = (item.wrong || 1) + 1;
    } else {
      mistakes[key] = { box: 0, due: Date.now(), wrong: 1 };
    }
    saveMistakes();
    if (mistakeBadge) mistakeBadge.refresh();
  }
  function resolveMistake(key) {
    var split = key.indexOf(':');
    if (split < 0) return null;
    var kind = key.slice(0, split);
    var id = key.slice(split + 1);
    if (kind === 'c' && cardById[id]) return { key: key, kind: 'card', card: cardById[id], sectionId: cardById[id].sectionId, record: mistakes[key] };
    if (kind === 't' && testById[id]) return { key: key, kind: 'test', question: testById[id], sectionId: testById[id].sectionId, record: mistakes[key] };
    return null;
  }
  function filteredMistakes() {
    var result = [];
    Object.keys(mistakes).forEach(function (key) {
      var resolved = resolveMistake(key);
      if (!resolved) { delete mistakes[key]; return; }
      if (mistakesSection && resolved.sectionId !== mistakesSection) return;
      result.push(resolved);
    });
    return result.sort(function (a, b) { return Number(a.record.due) - Number(b.record.due); });
  }
  function dueLabel(record) {
    var remaining = Number(record.due) - Date.now();
    if (remaining <= 0) return 'сейчас';
    if (remaining < DAY_MS) return 'через ' + Math.ceil(remaining / 3600000) + ' ч';
    return 'через ' + Math.ceil(remaining / DAY_MS) + ' дн.';
  }
  function renderMistakes() {
    var all = filteredMistakes();
    var due = all.filter(function (item) { return Number(item.record.due) <= Date.now(); });
    var totalAll = Object.keys(mistakes).length;
    var next = nextDueAt();
    if (!all.length) {
      setText($('mistakes-summary'), totalAll ? 'В выбранном разделе ошибок нет.' : 'Пока нет ошибок. Неверные ответы теста и отметки «Не знал» в формулировках появятся здесь.');
    } else {
      var summary = 'В списке: ' + all.length + ' · К повторению сейчас: ' + due.length + '.';
      if (!due.length && next) summary += ' Ближайшее повторение — ' + dueLabel({ due: next }) + '.';
      setText($('mistakes-summary'), summary);
    }
    $('mistakes-start').textContent = 'Повторить ошибки сейчас (' + due.length + ')';
    $('mistakes-start').disabled = due.length === 0;
    $('mistakes-clear').hidden = totalAll === 0;
    var html = '';
    all.forEach(function (item) {
      var title = item.kind === 'card' ? escapeHtml(item.card.title) : escapeHtml(item.question.stem);
      html += '<div class="mrow"><div class="mrow-t">' + title + '<small>' + (item.kind === 'card' ? 'Формулировка' : 'Тест') + ' · ошибок: ' + Number(item.record.wrong || 1) + '</small></div><div class="mrow-s">' + escapeHtml(dueLabel(item.record)) + '</div></div>';
    });
    $('mistakes-list').innerHTML = html;
    renderMath($('mistakes-list'));
    if (mistakeBadge) mistakeBadge.refresh();
    saveMistakes();
  }

  function gradeMistakeItem(correct) {
    if (!mistakeCurrent || !mistakes[mistakeCurrent.key]) return { label: 'Запись уже отсутствует.' };
    var record = mistakes[mistakeCurrent.key];
    if (!correct) {
      record.box = 0;
      record.due = Date.now();
      record.wrong = (record.wrong || 1) + 1;
      saveMistakes();
      if (mistakeBadge) mistakeBadge.refresh();
      return { label: 'Ошибка возвращена в очередь немедленного повторения.' };
    }
    record.box = Number(record.box || 0) + 1;
    if (record.box > 3) {
      delete mistakes[mistakeCurrent.key];
      saveMistakes();
      if (mistakeBadge) mistakeBadge.refresh();
      return { label: 'Освоено: запись удалена после полного цикла повторения.' };
    }
    var days = [1, 3, 7][record.box - 1];
    record.due = Date.now() + days * DAY_MS;
    saveMistakes();
    if (mistakeBadge) mistakeBadge.refresh();
    return { label: 'Следующее повторение через ' + days + ' дн.' };
  }

  function mistakeNext() {
    mistakeCurrent = null;
    mistakeAnswered = false;
    $('mistake-card-answer').hidden = true;
    $('mistake-card-grade').hidden = true;
    $('mistake-reveal').hidden = true;
    $('mistake-options').hidden = true;
    $('mistake-options').innerHTML = '';
    $('mistake-feedback').hidden = true;
    $('mistake-check').hidden = true;
    $('mistake-next').hidden = true;
    $('mistake-title').textContent = '';
    if (mistakeIndex >= mistakeQueue.length) {
      $('mistakes-training').hidden = true;
      $('mistakes-menu').hidden = false;
      setText($('mistakes-summary'), 'Сессия завершена. Правильных ответов: ' + mistakeSessionCorrect + '. ' + $('mistakes-summary').textContent);
      renderMistakes();
      return;
    }
    mistakeCurrent = mistakeQueue[mistakeIndex];
    $('mistake-options').removeAttribute('data-question-id');
    $('mistakes-menu').hidden = true;
    $('mistakes-training').hidden = false;
    var section = questionSectionTitle(mistakeCurrent.sectionId);
    setText($('mistake-kind'), section + (mistakeCurrent.kind === 'card' ? ' · Формулировка' : ' · Тест'));
    if (mistakeCurrent.kind === 'card') {
      setText($('mistake-title'), mistakeCurrent.card.title);
      $('mistake-reveal').hidden = false;
    } else {
      setRich($('mistake-title'), mistakeCurrent.question.stem);
      $('mistake-options').setAttribute('data-question-id', mistakeCurrent.question.id);
      $('mistake-options').hidden = false;
      $('mistake-check').hidden = false;
      var opts = shuffle(mistakeCurrent.question.options);
      var html = '';
      opts.forEach(function (option, index) {
        html += '<button class="opt" type="button" data-value="' + escapeHtml(option.id) + '" aria-pressed="false"><span class="opt-l">' + 'АБВГ'.charAt(index) + '</span><span class="opt-t">' + safeTheoryHtml(option.text) + '<span class="option-feedback" hidden></span></span></button>';
      });
      $('mistake-options').innerHTML = html;
      mistakeQuizController.reset();
      renderMath($('mistake-title'));
      renderMath($('mistake-options'));
    }
    setText($('mistakes-progress'), 'Повторение ' + (mistakeIndex + 1) + ' из ' + mistakeQueue.length + ' · Правильных в сессии: ' + mistakeSessionCorrect + '.');
  }

  function startMistakeReview() {
    mistakeQueue = filteredMistakes().filter(function (item) { return Number(item.record.due) <= Date.now(); });
    mistakeQueue = shuffle(mistakeQueue);
    if (!mistakeQueue.length) return;
    mistakeIndex = 0;
    mistakeSessionCorrect = 0;
    $('mistakes-menu').hidden = true;
    $('mistakes-training').hidden = false;
    mistakeNext();
  }

  function leaveMistakeReview() {
    mistakeQueue = [];
    mistakeCurrent = null;
    $('mistakes-training').hidden = true;
    $('mistakes-menu').hidden = false;
    renderMistakes();
  }

  $('mistake-reveal').addEventListener('click', function () {
    if (!mistakeCurrent || mistakeCurrent.kind !== 'card') return;
    setRich($('mistake-card-body'), mistakeCurrent.card.html);
    $('mistake-card-answer').hidden = false;
    $('mistake-card-grade').hidden = false;
    $('mistake-reveal').hidden = true;
    renderMath($('mistake-card-body'));
  });
  $('mistake-card-yes').addEventListener('click', function () {
    if (!mistakeCurrent || mistakeCurrent.kind !== 'card') return;
    gradeMistakeItem(true);
    mistakeIndex++;
    mistakeNext();
  });
  $('mistake-card-no').addEventListener('click', function () {
    if (!mistakeCurrent || mistakeCurrent.kind !== 'card') return;
    gradeMistakeItem(false);
    mistakeIndex++;
    mistakeNext();
  });
  $('mistake-stop').addEventListener('click', leaveMistakeReview);
  $('mistakes-start').addEventListener('click', startMistakeReview);
  $('mistakes-clear').addEventListener('click', function () {
    if (!global.confirm('Очистить весь список ошибок? Отметки «Знал» и прогресс задач не изменятся.')) return;
    mistakes = {};
    saveMistakes();
    renderMistakes();
  });
  attachChapterPicker('mistakes-chapters', theorySections, null, function (value) {
    mistakesSection = value;
    renderMistakes();
  });
  mistakeBadge = global.MathLabErrorBadge.attach({
    button: document.querySelector('.tabs button[data-tab="mistakes"]'),
    label: 'Ошибки',
    getCount: dueCount,
    getNextUpdateAt: nextDueAt
  });
  renderMistakes();

  /* Tasks. Progress is a self-reported completion mark; answers are never
     graded automatically. Each task remains available until marked solved. */
  var taskState = readStorage(KEYS.tasks, { done: {} });
  var taskDone = taskState.done && typeof taskState.done === 'object' ? taskState.done : {};
  var taskBlock = null;
  var taskQueue = [];
  var taskIndex = 0;
  var taskCurrent = null;
  var taskHintsShown = 0;
  var taskAnswerShown = false;
  var taskSolvedThisRun = 0;
  var taskSkipped = 0;

  function saveTasks() { writeStorage(KEYS.tasks, { done: taskDone }); }
  function filteredTasks() { return tasks.filter(function (task) { return !taskBlock || task.block === taskBlock; }); }

  function taskNext() {
    taskCurrent = null;
    taskHintsShown = 0;
    taskAnswerShown = false;
    $('task-hints').innerHTML = '';
    $('task-answer').hidden = true;
    $('task-actions').hidden = false;
    $('task-grade').hidden = true;
    $('task-hint').disabled = false;
    $('task-next').hidden = false;
    if (taskIndex >= taskQueue.length) {
      setText($('task-source'), 'Набор завершён');
      $('task-stem').textContent = taskQueue.length ? 'Все задачи текущего набора просмотрены.' : 'По выбранному блоку задач нет.';
      setText($('tasks-summary'), 'Отмечено решёнными за эту сессию: ' + taskSolvedThisRun + ' · Пропущено: ' + taskSkipped + '.');
      $('task-actions').hidden = true;
      $('task-next').hidden = true;
      $('task-restart').hidden = taskQueue.length === 0;
      renderMath($('task-stem'));
      return;
    }
    $('task-restart').hidden = true;
    taskCurrent = taskQueue[taskIndex];
    /* Keep the source badge compact; page coordinates remain in taskSource
       and in the internal source audit, not in this user-facing card label. */
    setText($('task-source'), 'Демидович, № ' + taskCurrent.dn);
    setRich($('task-stem'), taskCurrent.stem);
    var total = filteredTasks().length;
    var solved = filteredTasks().filter(function (task) { return !!taskDone[task.id]; }).length;
    setText($('tasks-summary'), 'Решено: ' + solved + ' из ' + total + ' · В очереди: ' + (taskQueue.length - taskIndex) + '.');
    $('task-hint').textContent = taskCurrent.hints.length ? 'Подсказка (1 из ' + taskCurrent.hints.length + ')' : 'Подсказок нет';
    $('task-hint').disabled = !taskCurrent.hints.length;
    renderMath($('task-stem'));
  }

  function taskStart() {
    var filtered = filteredTasks();
    taskQueue = filtered.filter(function (task) { return !taskDone[task.id]; });
    taskIndex = 0;
    taskSolvedThisRun = 0;
    taskSkipped = 0;
    $('task-reset').hidden = false;
    if (!taskQueue.length && filtered.length) {
      setText($('tasks-summary'), 'Все задачи этого блока уже отмечены решёнными. Можно пройти блок заново.');
      $('task-source').textContent = 'Набор завершён';
      $('task-stem').textContent = 'Все задачи блока отмечены решёнными.';
      $('task-actions').hidden = true;
      $('task-grade').hidden = true;
      $('task-next').hidden = true;
      $('task-restart').hidden = false;
      $('task-answer').hidden = true;
      $('task-hints').innerHTML = '';
      return;
    }
    taskNext();
  }

  attachChapterPicker('tasks-chapters', taskBlocks, null, function (value) {
    taskBlock = value;
    taskStart();
  }, 'Все блоки задач');
  $('task-hint').addEventListener('click', function () {
    if (!taskCurrent || taskAnswerShown || taskHintsShown >= taskCurrent.hints.length) return;
    var box = document.createElement('div');
    box.className = 'hint';
    box.innerHTML = '<b>Подсказка ' + (taskHintsShown + 1) + '.</b> ' + safeTheoryHtml(taskCurrent.hints[taskHintsShown]);
    $('task-hints').appendChild(box);
    taskHintsShown++;
    $('task-hint').textContent = taskHintsShown < taskCurrent.hints.length ? 'Подсказка (' + (taskHintsShown + 1) + ' из ' + taskCurrent.hints.length + ')' : 'Все подсказки показаны';
    $('task-hint').disabled = taskHintsShown >= taskCurrent.hints.length;
    renderMath(box);
  });
  $('task-show').addEventListener('click', function () {
    if (!taskCurrent || taskAnswerShown) return;
    taskAnswerShown = true;
    setRich($('task-answer-body'), taskCurrent.ans);
    setRich($('task-solution-body'), taskCurrent.sol);
    setText($('task-check-title'), taskCurrent.checkTitle || 'Проверка результата');
    setRich($('task-check-body'), taskCurrent.chk || '');
    $('task-answer').hidden = false;
    $('task-actions').hidden = true;
    $('task-grade').hidden = false;
    renderMath($('task-answer'));
  });
  $('task-yes').addEventListener('click', function () {
    if (!taskCurrent || !taskAnswerShown) return;
    taskDone[taskCurrent.id] = true;
    saveTasks();
    taskSolvedThisRun++;
    taskIndex++;
    taskNext();
  });
  $('task-no').addEventListener('click', function () {
    if (!taskCurrent || !taskAnswerShown) return;
    taskSkipped++;
    taskQueue.splice(taskIndex, 1);
    var target = Math.min(taskQueue.length, taskIndex + 2 + Math.floor(Math.random() * 3));
    taskQueue.splice(target, 0, taskCurrent);
    taskNext();
  });
  $('task-next').addEventListener('click', function () {
    if (!taskCurrent) return;
    taskSkipped++;
    taskIndex++;
    taskNext();
  });
  $('task-restart').addEventListener('click', function () {
    filteredTasks().forEach(function (task) { delete taskDone[task.id]; });
    saveTasks();
    taskStart();
  });
  $('task-reset').addEventListener('click', function () {
    var ids = filteredTasks().map(function (task) { return task.id; });
    var hasDone = ids.some(function (id) { return !!taskDone[id]; });
    if (!hasDone) { setText($('tasks-summary'), 'В выбранном блоке пока нет отмеченных решённых задач.'); return; }
    if (!global.confirm('Сбросить отметки о решении задач в выбранном блоке?')) return;
    ids.forEach(function (id) { delete taskDone[id]; });
    saveTasks();
    taskStart();
  });
  taskStart();

  /* Global tab shell is the only tab event controller. */
  var tabController = global.MathLabTrainerShell.bindTabs({
    root: document,
    initialTab: 'notes',
    onChange: function (tab) {
      if (tab === 'mistakes') renderMistakes();
      if (tab === 'tasks') setTimeout(function () { renderMath($('task-stem')); }, 0);
    }
  });

  /* Keep the error list and badge accurate when another open tab updates it. */
  global.addEventListener('storage', function (event) {
    if (event.key === KEYS.mistakes) {
      var next = readStorage(KEYS.mistakes, { items: {} });
      mistakes = next.items && typeof next.items === 'object' ? next.items : {};
      renderMistakes();
    }
  });

  /* Public, read-only diagnostics help the automated test validate wiring. */
  global.MathLabDerivativesApp = {
    getCounts: function () {
      return { cards: cards.length, tableItems: TABLE.items.length, questions: tests.length, tasks: tasks.length, sections: theorySections.length };
    },
    getTabController: function () { return tabController; }
  };
}(window));
