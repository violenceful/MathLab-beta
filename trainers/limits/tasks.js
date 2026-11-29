/* MathLab Limits — practical task mode.
   Mirrors the Integration reference interaction while keeping isolated progress. */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'mathlab-limits-tasks-v1';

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

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }

  function attach(config) {
    config = config || {};
    var root = config.root;
    var course = config.courseData || global.MathLabLimitsData;
    var bank = config.taskData || global.MathLabLimitsTasksData;
    if (!root || !course || !Array.isArray(course.sections) || !bank || !Array.isArray(bank.blocks) || !Array.isArray(bank.tasks)) {
      throw new Error('MathLabLimitsTasks.attach requires course data and a task bank.');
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

    var cards = Object.create(null);
    course.sections.forEach(function (section) {
      (section.items || []).forEach(function (card) { cards[card.id] = card; });
    });
    var blockMap = Object.create(null);
    bank.blocks.forEach(function (block) {
      if (!block || typeof block.id !== 'string' || !block.id || blockMap[block.id]) {
        throw new Error('Limits task blocks must have unique non-empty IDs.');
      }
      blockMap[block.id] = block;
    });
    var taskIds = Object.create(null);
    var tasks = bank.tasks.map(function (task) {
      if (!task || typeof task.id !== 'string' || !task.id || taskIds[task.id]) {
        throw new Error('Limits tasks must have unique non-empty IDs.');
      }
      taskIds[task.id] = true;
      if (!blockMap[task.block]) throw new Error('Limits task ' + task.id + ' references a missing block: ' + task.block);
      if (!Array.isArray(task.hints) || !task.hints.length) throw new Error('Limits task ' + task.id + ' must have at least one hint.');
      if (!Array.isArray(task.cards) || !task.cards.length) throw new Error('Limits task ' + task.id + ' must reference theory cards.');
      task.cards.forEach(function (id) {
        if (!cards[id]) throw new Error('Limits task ' + task.id + ' references a missing theory card: ' + id);
      });
      ['stem', 'ans', 'sol', 'chk', 'src', 'dn'].forEach(function (field) {
        if (typeof task[field] !== 'string' || !task[field].trim()) throw new Error('Limits task ' + task.id + ' has an empty ' + field + '.');
      });
      return task;
    });

    var topicHost = byId('limits-task-topic-picker');
    var summary = byId('limits-task-summary');
    var resetButton = byId('limits-task-reset');
    var source = byId('limits-task-source');
    var stem = byId('limits-task-stem');
    var hintsHost = byId('limits-task-hints');
    var controls = byId('limits-task-controls');
    var hintButton = byId('limits-task-hint');
    var showButton = byId('limits-task-show');
    var restartButton = byId('limits-task-restart');
    var result = byId('limits-task-result');
    var answer = byId('limits-task-answer');
    var solution = byId('limits-task-solution');
    var checkTitle = byId('limits-task-check-title');
    var check = byId('limits-task-check');
    var resultSource = byId('limits-task-result-source');
    var unsolvedButton = byId('limits-task-unsolved');
    var solvedButton = byId('limits-task-solved');
    var nextButton = byId('limits-task-next');
    var required = [topicHost, summary, resetButton, source, stem, hintsHost, controls, hintButton, showButton,
      restartButton, result, answer, solution, checkTitle, check, resultSource, unsolvedButton, solvedButton, nextButton];
    if (required.some(function (node) { return !node; })) {
      throw new Error('Limits task mode markup is incomplete.');
    }

    var saved = null;
    try { saved = JSON.parse(safeGet(STORAGE_KEY) || 'null'); } catch (error) { saved = null; }
    var done = saved && saved.done && typeof saved.done === 'object' && !Array.isArray(saved.done) ? saved.done : {};
    Object.keys(done).forEach(function (id) { if (!taskIds[id] || done[id] !== true) delete done[id]; });

    var activeBlock = null;
    var queue = [];
    var solvedThisSession = 0;
    var skipped = 0;
    var current = null;
    var revealedHints = 0;
    var answerShown = false;
    var picker = null;

    function save() {
      safeSet(STORAGE_KEY, JSON.stringify({ version: 1, done: done }));
    }
    function visibleTasks() {
      return tasks.filter(function (task) { return !activeBlock || task.block === activeBlock; });
    }
    function doneCount(items) {
      return items.reduce(function (count, task) { return count + (done[task.id] ? 1 : 0); }, 0);
    }
    function updateSummary() {
      var visible = visibleTasks();
      var completed = doneCount(visible);
      var label = activeBlock ? blockMap[activeBlock].title : 'Все блоки';
      var queued = queue.length + (current ? 1 : 0);
      summary.textContent = label + ' · Решено: ' + completed + ' из ' + visible.length +
        (current ? ' · В очереди: ' + queued : '') + (skipped ? ' · Пропущено: ' + skipped : '') + '.';
    }
    function completeView() {
      current = null;
      var visible = visibleTasks();
      var completed = doneCount(visible);
      source.textContent = '';
      hintsHost.innerHTML = '';
      stem.textContent = visible.length === 0
        ? 'В этом блоке пока нет задач.'
        : (completed === visible.length
          ? 'Все задачи этого набора решены. Можно выбрать другой блок или начать заново.'
          : 'Просмотр завершён. Пропущенные задачи не отмечены как решённые; их можно пройти заново.');
      controls.hidden = true;
      result.hidden = true;
      restartButton.hidden = visible.length === 0;
      nextButton.disabled = true;
      nextButton.hidden = false;
      updateSummary();
    }
    function renderCurrent() {
      while (queue.length && done[queue[0].id]) queue.shift();
      if (!queue.length) {
        completeView();
        return;
      }
      current = queue.shift();
      revealedHints = 0;
      answerShown = false;
      source.textContent = current.src;
      stem.innerHTML = current.stem;
      hintsHost.innerHTML = '';
      answer.innerHTML = '';
      solution.innerHTML = '';
      check.innerHTML = '';
      checkTitle.textContent = current.checkTitle || 'Проверка';
      resultSource.textContent = '';
      controls.hidden = false;
      result.hidden = true;
      restartButton.hidden = true;
      nextButton.hidden = false;
      nextButton.disabled = false;
      hintButton.disabled = false;
      hintButton.textContent = 'Подсказка (1 из ' + current.hints.length + ')';
      updateSummary();
      renderMath(stem);
    }
    function startSession() {
      var candidates = visibleTasks().filter(function (task) { return !done[task.id]; });
      queue = shuffle(candidates);
      solvedThisSession = 0;
      skipped = 0;
      current = null;
      renderCurrent();
      if (picker) picker.setValue(activeBlock);
    }
    function revealHint() {
      if (!current || answerShown || revealedHints >= current.hints.length) return;
      var hint = document.createElement('div');
      hint.className = 'limits-task-hint';
      hint.innerHTML = '<strong>Подсказка ' + (revealedHints + 1) + ':</strong> ' + current.hints[revealedHints];
      hintsHost.appendChild(hint);
      revealedHints += 1;
      hintButton.textContent = revealedHints < current.hints.length
        ? 'Подсказка (' + revealedHints + ' из ' + current.hints.length + ')'
        : 'Все подсказки показаны';
      hintButton.disabled = revealedHints >= current.hints.length;
      renderMath(hint);
    }
    function revealAnswer() {
      if (!current || answerShown) return;
      answerShown = true;
      answer.innerHTML = current.ans;
      solution.innerHTML = current.sol;
      check.innerHTML = current.chk;
      resultSource.textContent = current.src;
      controls.hidden = true;
      result.hidden = false;
      renderMath(result);
    }
    function markSolved() {
      if (!current || !answerShown) return;
      done[current.id] = true;
      save();
      solvedThisSession += 1;
      current = null;
      renderCurrent();
    }
    function markUnsolved() {
      if (!current || !answerShown) return;
      var deferred = current;
      current = null;
      var position = Math.min(queue.length, 2 + Math.floor(Math.random() * 3));
      queue.splice(position, 0, deferred);
      renderCurrent();
    }
    function skipCurrent() {
      if (!current) return;
      skipped += 1;
      current = null;
      renderCurrent();
    }
    function restartBlock() {
      var targetIds = visibleTasks().map(function (task) { return task.id; });
      if (!targetIds.length) return;
      if (typeof global.confirm === 'function' && !global.confirm('Начать выбранный блок задач заново? Отметки «Решил» в нём будут сброшены.')) return;
      targetIds.forEach(function (id) { delete done[id]; });
      save();
      startSession();
    }
    function resetAll() {
      var count = Object.keys(done).length;
      if (!count) {
        summary.textContent = 'Пока нет решённых задач для сброса.';
        return;
      }
      if (typeof global.confirm === 'function' && !global.confirm('Сбросить отметки о решении всех задач по пределам? Прогресс теста и формулировок не изменится.')) return;
      done = {};
      save();
      startSession();
    }

    if (global.MathLabChapterPicker && typeof global.MathLabChapterPicker.attach === 'function') {
      picker = global.MathLabChapterPicker.attach({
        element: topicHost,
        sections: bank.blocks.map(function (block) { return { id: block.id, title: block.title }; }),
        allLabel: 'Все блоки задач',
        onChange: function (blockId) {
          activeBlock = blockId;
          startSession();
        }
      });
    }

    hintButton.addEventListener('click', revealHint);
    showButton.addEventListener('click', revealAnswer);
    unsolvedButton.addEventListener('click', markUnsolved);
    solvedButton.addEventListener('click', markSolved);
    nextButton.addEventListener('click', skipCurrent);
    restartButton.addEventListener('click', restartBlock);
    resetButton.addEventListener('click', resetAll);

    startSession();

    return {
      getState: function () {
        return {
          block: activeBlock,
          index: solvedThisSession + skipped,
          total: visibleTasks().length,
          currentId: current ? current.id : null,
          hints: revealedHints,
          answerShown: answerShown,
          solved: doneCount(visibleTasks()),
          queued: queue.length + (current ? 1 : 0),
          skipped: skipped
        };
      },
      getTasks: function () { return tasks.slice(); },
      reset: resetAll,
      destroy: function () { if (picker && typeof picker.destroy === 'function') picker.destroy(); }
    };
  }

  global.MathLabLimitsTasks = { attach: attach, storageKey: STORAGE_KEY };
}(window));
