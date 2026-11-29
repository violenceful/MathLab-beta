/* MathLab Limits — reference table.
   Exactly the two groups approved by the user: remarkable limits and the first
   six standard equivalent infinitesimals (all with x -> 0). */
(function (global) {
  'use strict';

  global.MathLabLimitsTableData = {
    groups: [
      {
        id: 'remarkable',
        title: 'Замечательные пределы',
        short: 'Замечательные пределы',
        questionIds: [
          'lim-test-fn-053', 'lim-test-fn-054',
          'lim-test-fn-055', 'lim-test-fn-056',
          'lim-test-fn-057', 'lim-test-fn-058',
          'lim-test-fn-059', 'lim-test-fn-060',
          'lim-test-fn-061', 'lim-test-fn-062'
        ],
        items: [
          {
            id: 'lim-table-r01',
            title: 'Первый замечательный предел',
            left: '\\lim_{x\\to 0}\\frac{\\sin x}{x}',
            relation: '=',
            right: '1',
            src: 'Слайд 26',
            conditions: 'Угол измеряется в радианах.',
            note: 'Первый замечательный предел.'
          },
          {
            id: 'lim-table-r02',
            title: 'Второй замечательный предел',
            left: '\\lim_{x\\to +\\infty}\\left(1+\\frac{1}{x}\\right)^x',
            relation: '=',
            right: 'e',
            src: 'Слайд 26',
            note: 'Второй замечательный предел.'
          },
          {
            id: 'lim-table-r03',
            title: 'Следствие второго замечательного предела',
            left: '\\lim_{x\\to 0}(1+x)^{\\frac{1}{x}}',
            relation: '=',
            right: 'e',
            src: 'Слайд 26',
            note: 'Первое следствие второго замечательного предела.'
          },
          {
            id: 'lim-table-r04',
            title: 'Предел логарифма',
            left: '\\lim_{x\\to 0}\\frac{\\ln(1+x)}{x}',
            relation: '=',
            right: '1',
            src: 'Слайд 26',
            note: 'Второе следствие второго замечательного предела.'
          },
          {
            id: 'lim-table-r05',
            title: 'Предел показательной функции',
            left: '\\lim_{x\\to 0}\\frac{a^x-1}{x}',
            relation: '=',
            right: '\\ln a',
            src: 'Слайд 26',
            conditions: 'Условие: \\(a>0\\).',
            note: 'Третье следствие второго замечательного предела.'
          },
          {
            id: 'lim-table-r06',
            title: 'Следствие первого замечательного предела: тангенс',
            left: '\\lim_{x\\to 0}\\frac{\\tan x}{x}',
            relation: '=',
            right: '1',
            src: 'Следствие первого замечательного предела · вне материалов презентации',
            conditions: 'Угол измеряется в радианах.'
          },
          {
            id: 'lim-table-r07',
            title: 'Следствие первого замечательного предела: косинус',
            left: '\\lim_{x\\to 0}\\frac{1-\\cos x}{x^2}',
            relation: '=',
            right: '\\frac12',
            src: 'Следствие первого замечательного предела · вне материалов презентации',
            conditions: 'Угол измеряется в радианах.'
          }
        ]
      },
      {
        id: 'equivalents',
        title: 'Эквивалентные бесконечно малые',
        short: 'Эквивалентные',
        questionIds: [
          'lim-test-fn-081', 'lim-test-fn-082',
          'lim-test-fn-087', 'lim-test-fn-088',
          'lim-test-fn-089', 'lim-test-fn-090'
        ],
        items: [
          {
            id: 'lim-table-e01',
            title: 'Синус',
            left: '\\sin x',
            relation: '\\sim',
            right: 'x',
            src: 'Следует из первого замечательного предела, слайд 26',
            conditions: 'При \\(x\\to 0\\) (угол измеряется в радианах).'
          },
          {
            id: 'lim-table-e02',
            title: 'Тангенс',
            left: '\\tan x',
            relation: '\\sim',
            right: 'x',
            src: 'Вне материалов презентации',
            conditions: 'При \\(x\\to 0\\) (угол измеряется в радианах).'
          },
          {
            id: 'lim-table-e03',
            title: 'Арксинус',
            left: '\\arcsin x',
            relation: '\\sim',
            right: 'x',
            src: 'Вне материалов презентации',
            conditions: 'При \\(x\\to 0\\).'
          },
          {
            id: 'lim-table-e04',
            title: 'Арктангенс',
            left: '\\arctan x',
            relation: '\\sim',
            right: 'x',
            src: 'Вне материалов презентации',
            conditions: 'При \\(x\\to 0\\).'
          },
          {
            id: 'lim-table-e05',
            title: 'Натуральный логарифм',
            left: '\\ln(1+x)',
            relation: '\\sim',
            right: 'x',
            src: 'Следует из второго замечательного предела, слайд 26',
            conditions: 'При \\(x\\to 0\\).'
          },
          {
            id: 'lim-table-e06',
            title: 'Экспонента',
            left: 'e^x-1',
            relation: '\\sim',
            right: 'x',
            src: 'Следует из третьего следствия второго замечательного предела, слайд 26 (при \\(a=e\\))',
            conditions: 'При \\(x\\to 0\\).'
          }
        ]
      }
    ]
  };
}(window));
