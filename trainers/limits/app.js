(function (global) {
  'use strict';

  var data = global.MathLabLimitsData;
  if (!data || !Array.isArray(data.sections) || !Array.isArray(data.examQuestions)) {
    throw new Error('MathLabLimitsData is not initialized. Check data script order.');
  }

  var root = document.getElementById('limits-app');
  if (!root) return;

  var notesTarget = document.getElementById('limits-notes');
  var summaryTarget = document.getElementById('limits-summary');
  var questionFilter = document.getElementById('limits-question-filter');
  var activeSection = null;
  var activeQuestion = null;
  var chapterPicker = null;

  function byId(id) { return document.getElementById(id); }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }

  function qLabel(item) {
    var directQuestion = Number.isInteger(item.examQuestion)
      ? item.examQuestion
      : (Array.isArray(item.q) && item.q.length === 1 ? item.q[0] : null);
    return directQuestion === null ? '' : ' · Экзаменационный вопрос: ' + directQuestion;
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

  function getVisibleSections() {
    return data.sections.filter(function (section) {
      if (activeSection && section.id !== activeSection) return false;
      return section.items.some(function (item) {
        return activeQuestion === null || (Array.isArray(item.q) && item.q.indexOf(activeQuestion) !== -1);
      });
    });
  }

  function renderNotes() {
    var total = data.sections.reduce(function (sum, section) { return sum + section.items.length; }, 0);
    var visibleSections = getVisibleSections();
    var visibleItems = visibleSections.reduce(function (sum, section) {
      return sum + section.items.filter(function (item) {
        return activeQuestion === null || (Array.isArray(item.q) && item.q.indexOf(activeQuestion) !== -1);
      }).length;
    }, 0);

    if (activeQuestion !== null) {
      var selectedQuestion = data.examQuestions.find(function (question) { return question.id === activeQuestion; });
      summaryTarget.textContent = 'Вопрос ' + activeQuestion + ' · ' + (selectedQuestion ? selectedQuestion.title : '') + ': ' + visibleItems + ' карточек' + (activeSection ? ' · тема «' + data.sections.find(function (section) { return section.id === activeSection; }).title + '»' : '') + '.';
    } else if (activeSection === null) {
      summaryTarget.textContent = 'Всего: ' + total + ' карточек конспекта в ' + data.sections.length + ' тематических группах.';
    } else {
      var picked = data.sections.find(function (section) { return section.id === activeSection; });
      summaryTarget.textContent = 'Тема «' + (picked ? picked.title : '') + '» · ' + visibleItems + ' карточек.';
    }

    var html = '';
    visibleSections.forEach(function (section) {
      var items = section.items.filter(function (item) {
        return activeQuestion === null || (Array.isArray(item.q) && item.q.indexOf(activeQuestion) !== -1);
      });
      if (!items.length) return;
      html += '<section class="limits-section">';
      html += '<h2 class="limits-section-heading"><span>' + escapeHtml(section.title) + '</span><span class="limits-count">' + (activeQuestion === null ? 'всего: ' + items.length : 'показано: ' + items.length + ' из ' + section.items.length) + '</span></h2>';
      items.forEach(function (item) {
        html += '<article class="card">';
        html += '<h3 class="card-t">' + escapeHtml(item.title) + '</h3>';
        html += '<div class="card-b">' + item.html + '</div>';
        var cardLabel = qLabel(item);
        if (cardLabel) html += '<div class="card-s">' + escapeHtml(cardLabel) + '</div>';
        html += '</article>';
      });
      html += '</section>';
    });

    if (!html) html = '<div class="limits-stage-placeholder">По выбранным фильтрам карточек нет. Выберите другую тему или экзаменационный вопрос.</div>';
    notesTarget.innerHTML = html;
    renderMath(notesTarget);
  }

  if (global.MathLabChapterPicker && typeof global.MathLabChapterPicker.attach === 'function') {
    chapterPicker = global.MathLabChapterPicker.attach({
      element: byId('limits-topic-picker'),
      sections: data.sections.map(function (section) { return { id: section.id, title: section.title }; }),
      allLabel: 'Все темы',
      onChange: function (sectionId) {
        activeSection = sectionId;
        renderNotes();
      }
    });
  }

  buildQuestionFilter();
  questionFilter.addEventListener('change', function () {
    activeQuestion = questionFilter.value === '' ? null : Number(questionFilter.value);
    renderNotes();
  });

  var recallController = null;
  if (global.MathLabLimitsRecall && typeof global.MathLabLimitsRecall.attach === 'function') {
    recallController = global.MathLabLimitsRecall.attach({ root: root, data: data });
  }

  var tableController = null;
  if (global.MathLabLimitsTable && typeof global.MathLabLimitsTable.attach === 'function') {
    tableController = global.MathLabLimitsTable.attach({ root: root, data: global.MathLabLimitsTableData });
  }

  var testController = null;
  if (global.MathLabLimitsTest && typeof global.MathLabLimitsTest.attach === 'function') {
    testController = global.MathLabLimitsTest.attach({ root: root, courseData: data, testData: global.MathLabLimitsTestData, tableData: global.MathLabLimitsTableData });
  }

  var taskController = null;
  if (global.MathLabLimitsTasks && typeof global.MathLabLimitsTasks.attach === 'function') {
    taskController = global.MathLabLimitsTasks.attach({ root: root, courseData: data, taskData: global.MathLabLimitsTasksData });
  }

  var errorsController = null;
  if (global.MathLabLimitsErrors && typeof global.MathLabLimitsErrors.attach === 'function') {
    errorsController = global.MathLabLimitsErrors.attach({ root: root, courseData: data, testData: global.MathLabLimitsTestData, tableData: global.MathLabLimitsTableData });
  }

  if (global.MathLabTrainerShell && typeof global.MathLabTrainerShell.bindTabs === 'function') {
    global.MathLabTrainerShell.bindTabs({
      root: root,
      initialTab: 'ref'
    });
  }

  renderNotes();
  global.MathLabLimits = {
    renderNotes: renderNotes,
    getData: function () { return data; },
    getFilters: function () { return { section: activeSection, question: activeQuestion }; },
    recall: recallController,
    table: tableController,
    test: testController,
    tasks: taskController,
    errors: errorsController
  };
}(window));
