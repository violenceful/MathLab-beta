/* MathLab shared single-choice test interaction.
   Selection never grades an answer. Grading happens only after "Проверить ответ".
   Course-specific scoring, mistake storage and feedback remain in each trainer. */
(function (global) {
  'use strict';

  function bindSingleChoice(config) {
    if (!config || !config.optionsId || !config.checkId || !config.nextId) {
      throw new Error('MathLabQuiz: optionsId, checkId and nextId are required.');
    }

    var optionsElement = document.getElementById(config.optionsId);
    var checkButton = document.getElementById(config.checkId);
    var nextButton = document.getElementById(config.nextId);
    var resultElement = config.resultId ? document.getElementById(config.resultId) : null;
    var optionSelector = config.optionSelector || '.opt';
    var selectedValue = null;
    var answered = false;

    if (!optionsElement || !checkButton || !nextButton) {
      throw new Error('MathLabQuiz: one or more configured elements were not found.');
    }

    function buttons() {
      return Array.prototype.slice.call(optionsElement.querySelectorAll(optionSelector));
    }

    function optionValue(button) {
      return String(config.getValue ? config.getValue(button) : button.getAttribute('data-value'));
    }

    function currentQuestion() {
      return config.getQuestion ? config.getQuestion() : null;
    }

    function reset() {
      selectedValue = null;
      answered = false;
      buttons().forEach(function (button) {
        button.disabled = false;
        button.classList.remove('selected', config.correctClass || 'ok', config.wrongClass || 'bad');
        button.setAttribute('aria-pressed', 'false');
        if (button.hasAttribute('aria-checked')) button.setAttribute('aria-checked', 'false');
      });
      checkButton.hidden = false;
      checkButton.disabled = true;
      nextButton.hidden = !!config.nextHiddenUntilCheck;
      nextButton.disabled = !!config.nextHiddenUntilCheck;
      if (resultElement) resultElement.hidden = true;
    }

    function hide() {
      selectedValue = null;
      answered = false;
      checkButton.hidden = true;
      checkButton.disabled = true;
      nextButton.hidden = true;
      nextButton.disabled = true;
      if (resultElement) resultElement.hidden = true;
    }

    optionsElement.addEventListener('click', function (event) {
      var button = event.target.closest ? event.target.closest(optionSelector) : null;
      if (!button || !optionsElement.contains(button) || button.disabled || answered) return;

      selectedValue = optionValue(button);
      buttons().forEach(function (candidate) {
        var selected = candidate === button;
        candidate.classList.toggle('selected', selected);
        candidate.setAttribute('aria-pressed', selected ? 'true' : 'false');
        if (candidate.hasAttribute('aria-checked')) candidate.setAttribute('aria-checked', selected ? 'true' : 'false');
      });
      checkButton.disabled = false;
      if (typeof config.onSelect === 'function') {
        config.onSelect({ question: currentQuestion(), selected: selectedValue, button: button });
      }
    });

    checkButton.addEventListener('click', function () {
      if (answered || selectedValue === null) return;
      var question = currentQuestion();
      if (!question) return;

      var correctValue = String(config.getCorrectValue ? config.getCorrectValue(question) : '');
      var isCorrect = selectedValue === correctValue;
      answered = true;

      buttons().forEach(function (button) {
        var value = optionValue(button);
        button.disabled = true;
        if (value === correctValue) button.classList.add(config.correctClass || 'ok');
        if (value === selectedValue && !isCorrect) button.classList.add(config.wrongClass || 'bad');
      });

      checkButton.hidden = true;
      checkButton.disabled = true;
      nextButton.hidden = false;
      nextButton.disabled = false;

      if (typeof config.onCheck === 'function') {
        config.onCheck({
          question: question,
          selected: selectedValue,
          correct: correctValue,
          isCorrect: isCorrect
        });
      }
    });

    nextButton.addEventListener('click', function () {
      var question = currentQuestion();
      if (!question) return;
      if (typeof config.onNext === 'function') {
        config.onNext({ question: question, selected: selectedValue, answered: answered });
      }
    });

    return {
      reset: reset,
      hide: hide,
      getState: function () {
        return { selected: selectedValue, answered: answered };
      }
    };
  }

  global.MathLabQuiz = {
    bindSingleChoice: bindSingleChoice
  };
}(window));
