(function (global) {
  'use strict';

  global.MathLabLimitsTasksData = {
    blocks: [
      { id: 'sequences', title: 'Пределы последовательностей' },
      { id: 'function-limits', title: 'Пределы функций и неопределённые формы' },
      { id: 'remarkable-limits', title: 'Замечательные пределы' },
      { id: 'asymptotics', title: 'Эквивалентности и асимптотики' },
      { id: 'continuity', title: 'Непрерывность и разрывы' }
    ],
    tasks: [
      {
        id: 'lim-task-dem-041', dn: '41', block: 'sequences',
        stem: String.raw`Для последовательности \(x_n=\dfrac{n}{n+1}\) покажите, что \(x_n\to1\), и укажите подходящий номер \(N(\varepsilon)\), начиная с которого \(|x_n-1|\lt \varepsilon\).`,
        hints: [
          String.raw`Вычислите расстояние до предполагаемого предела: \(\left|\dfrac{n}{n+1}-1\right|\).`,
          String.raw`Достаточно выбрать целое \(N\), для которого \(N\ge \dfrac1\varepsilon\).` 
        ],
        ans: String.raw`\(\displaystyle\lim_{n\to\infty}\frac{n}{n+1}=1;\quad N(\varepsilon)=\left\lceil\frac1\varepsilon\right\rceil\) — подходящий выбор.`,
        sol: String.raw`\[\left|x_n-1\right|=\left|\frac{n}{n+1}-1\right|=\frac1{n+1}.\]\[n\gt N(\varepsilon)=\left\lceil\frac1\varepsilon\right\rceil\quad\Longrightarrow\quad n+1\gt \frac1\varepsilon,\]\[\text{поэтому}\quad |x_n-1|=\frac1{n+1}\lt \varepsilon.\]Значит, требование определения предела выполнено.`,
        checkTitle: 'Проверка условия',
        chk: String.raw`Для любого \(\varepsilon\gt 0\) выбранный \(N(\varepsilon)\) конечен, а при всех \(n\gt N(\varepsilon)\) выполняется строгая оценка \(1/(n+1)\lt \varepsilon\).`,
        cards: ['lim-c0022', 'lim-c0023'], src: 'Демидович, № 41'
      },
      {
        id: 'lim-task-dem-046', dn: '46', block: 'sequences',
        stem: String.raw`Найдите предел последовательности \(\displaystyle x_n=\frac{1000n}{n^2+1}\).`,
        hints: [
          String.raw`Разделите числитель и знаменатель на \(n^2\).`,
          String.raw`После деления в числителе останется \(1000/n\), а знаменатель будет стремиться к \(1\).`
        ],
        ans: String.raw`\(\displaystyle\lim_{n\to\infty}\frac{1000n}{n^2+1}=0\).`,
        sol: String.raw`\[\frac{1000n}{n^2+1}=\frac{1000/n}{1+1/n^2}.\]\[\frac{1000}{n}\to0,\qquad 1+\frac1{n^2}\to1.\]\[\boxed{\displaystyle\lim_{n\to\infty}\frac{1000n}{n^2+1}=0}.\]`,
        checkTitle: 'Проверка сравнением',
        chk: String.raw`При \(n\ge1\): \(0\le \dfrac{1000n}{n^2+1}\le\dfrac{1000}{n}\to0\). По теореме о двух милиционерах предел равен нулю.`,
        cards: ['lim-c0023', 'lim-c0029'], src: 'Демидович, № 46'
      },
      {
        id: 'lim-task-dem-047', dn: '47', block: 'sequences',
        stem: String.raw`Найдите предел последовательности \(\displaystyle x_n=\sqrt{n+1}-\sqrt n\).`,
        hints: [
          String.raw`Умножьте числитель и знаменатель на сопряжённое выражение \(\sqrt{n+1}+\sqrt n\).`,
          String.raw`После рационализации числитель станет равен \(1\).`
        ],
        ans: String.raw`\(\displaystyle\lim_{n\to\infty}(\sqrt{n+1}-\sqrt n)=0\).`,
        sol: String.raw`\[\sqrt{n+1}-\sqrt n=\frac{(n+1)-n}{\sqrt{n+1}+\sqrt n}=\frac1{\sqrt{n+1}+\sqrt n}.\]\[\sqrt{n+1}+\sqrt n\to+\infty,\quad\text{поэтому}\quad x_n\to0.\]`,
        checkTitle: 'Проверка оценкой',
        chk: String.raw`Последовательность положительна, причём \(0\lt  x_n=\dfrac1{\sqrt{n+1}+\sqrt n}\lt \dfrac1{2\sqrt n}\to0\).`,
        cards: ['lim-c0023', 'lim-c0029'], src: 'Демидович, № 47'
      },
      {
        id: 'lim-task-dem-050', dn: '50', block: 'sequences',
        stem: String.raw`Пусть \(|a|\lt 1\) и \(|b|\lt 1\). Найдите предел \(\displaystyle\lim_{n\to\infty}\frac{1+a+a^2+\dots+a^n}{1+b+b^2+\dots+b^n}\).`,
        hints: [
          String.raw`Используйте формулу суммы конечной геометрической прогрессии: \(1+r+\dots+r^n=\dfrac{1-r^{n+1}}{1-r}\).`,
          String.raw`Из условий \(|a|\lt 1\), \(|b|\lt 1\) следует, что \(a^{n+1}\to0\) и \(b^{n+1}\to0\).`
        ],
        ans: String.raw`\(\displaystyle\frac{1-b}{1-a}\).`,
        sol: String.raw`\[\frac{1+a+\dots+a^n}{1+b+\dots+b^n}=\frac{\dfrac{1-a^{n+1}}{1-a}}{\dfrac{1-b^{n+1}}{1-b}}=\frac{1-b}{1-a}\cdot\frac{1-a^{n+1}}{1-b^{n+1}}.\]\[a^{n+1}\to0,\quad b^{n+1}\to0,\]\[\boxed{\displaystyle\lim_{n\to\infty}\frac{1+a+\dots+a^n}{1+b+\dots+b^n}=\frac{1-b}{1-a}}.\]`,
        checkTitle: 'Проверка частного пределов',
        chk: String.raw`Числитель стремится к \(1/(1-a)\), знаменатель — к \(1/(1-b)\ne0\). Их отношение стремится к \(\dfrac{1/(1-a)}{1/(1-b)}=\dfrac{1-b}{1-a}\).`,
        cards: ['lim-c0031'], src: 'Демидович, № 50'
      },
      {
        id: 'lim-task-dem-051', dn: '51', block: 'sequences',
        stem: String.raw`Найдите предел \(\displaystyle\lim_{n\to\infty}\left(\frac1{n^2}+\frac2{n^2}+\dots+\frac{n-1}{n^2}\right)\).`,
        hints: [
          String.raw`Вынесите \(1/n^2\) за скобки и используйте сумму первых \(n-1\) натуральных чисел.`,
          String.raw`\(1+2+\dots+(n-1)=\dfrac{n(n-1)}2\).`
        ],
        ans: String.raw`\(\displaystyle\frac12\).`,
        sol: String.raw`\[\frac1{n^2}+\frac2{n^2}+\dots+\frac{n-1}{n^2}=\frac{1+2+\dots+(n-1)}{n^2}.\]\[=\frac{\dfrac{n(n-1)}2}{n^2}=\frac12\left(1-\frac1n\right)\to\frac12.\]`,
        checkTitle: 'Проверка формулы суммы',
        chk: String.raw`После подстановки формулы сумма точно равна \(\dfrac12-\dfrac1{2n}\), поэтому её предел при \(n\to\infty\) равен \(1/2\).`,
        cards: ['lim-c0031'], src: 'Демидович, № 51'
      },
      {
        id: 'lim-task-dem-053', dn: '53', block: 'sequences',
        stem: String.raw`Найдите предел \(\displaystyle\lim_{n\to\infty}\left(\frac{1^2}{n^3}+\frac{2^2}{n^3}+\dots+\frac{(n-1)^2}{n^3}\right)\).`,
        hints: [
          String.raw`Используйте формулу \(1^2+2^2+\dots+m^2=\dfrac{m(m+1)(2m+1)}6\).`,
          String.raw`Здесь \(m=n-1\). После подстановки разделите числитель и знаменатель на \(n^3\).`
        ],
        ans: String.raw`\(\displaystyle\frac13\).`,
        sol: String.raw`\[\sum_{k=1}^{n-1}\frac{k^2}{n^3}=\frac{(n-1)n(2n-1)}{6n^3}.\]\[=\frac16\left(1-\frac1n\right)\left(2-\frac1n\right)\longrightarrow\frac16\cdot1\cdot2=\frac13.\]`,
        checkTitle: 'Проверка старшего порядка',
        chk: String.raw`В числителе \((n-1)n(2n-1)\) старший член равен \(2n^3\). Поэтому отношение к \(6n^3\) стремится к \(2/6=1/3\).`,
        cards: ['lim-c0031'], src: 'Демидович, № 53'
      },
      {
        id: 'lim-task-dem-056', dn: '56', block: 'sequences',
        stem: String.raw`Найдите предел \(\displaystyle\lim_{n\to\infty}\left(\frac1{1\cdot2}+\frac1{2\cdot3}+\dots+\frac1{n(n+1)}\right)\).`,
        hints: [
          String.raw`Разложите слагаемое: \(\dfrac1{k(k+1)}=\dfrac1k-\dfrac1{k+1}\).`,
          String.raw`После суммирования соседние слагаемые сократятся попарно.`
        ],
        ans: String.raw`\(\displaystyle1\).`,
        sol: String.raw`\[\frac1{k(k+1)}=\frac1k-\frac1{k+1}.\]\[\sum_{k=1}^{n}\frac1{k(k+1)}=\left(1-\frac12\right)+\left(\frac12-\frac13\right)+\dots+\left(\frac1n-\frac1{n+1}\right).\]\[=1-\frac1{n+1}\longrightarrow1.\]`,
        checkTitle: 'Проверка телескопической суммы',
        chk: String.raw`Точная сумма равна \(n/(n+1)\). Она стремится к \(1\), поскольку \(1/(n+1)\to0\).`,
        cards: ['lim-c0031'], src: 'Демидович, № 56'
      },
      {
        id: 'lim-task-dem-060', dn: '60', block: 'sequences',
        stem: String.raw`Пусть \(a\gt 1\), а \(k\) — фиксированное натуральное число. Найдите \(\displaystyle\lim_{n\to\infty}\frac{n^k}{a^n}\).`,
        hints: [
          String.raw`Рассмотрите отношение соседних членов \(u_{n+1}/u_n\), где \(u_n=n^k/a^n\).`,
          String.raw`Это отношение стремится к \(1/a\lt 1\). Значит, начиная с некоторого номера, члены убывают не медленнее некоторой геометрической прогрессии со знаменателем меньше единицы.`
        ],
        ans: String.raw`\(\displaystyle0\).`,
        sol: String.raw`\[\frac{u_{n+1}}{u_n}=\frac{(n+1)^k}{a^{n+1}}\cdot\frac{a^n}{n^k}=\frac1a\left(1+\frac1n\right)^k\longrightarrow\frac1a\lt 1.\]\Выберем число \(q\) так, что \(1/a\lt q\lt 1\). Начиная с некоторого номера \(N\), выполняется \(u_{n+1}/u_n\lt q\). Тогда при \(n\gt N\):\[0\lt u_n\le u_Nq^{n-N}\longrightarrow0.\]`,
        checkTitle: 'Проверка сравнением с геометрической прогрессией',
        chk: String.raw`Получена оценка \(0\lt u_n\le u_Nq^{n-N}\), где \(0\lt q\lt 1\). Правая часть стремится к нулю, поэтому по теореме о двух милиционерах \(u_n\to0\).`,
        cards: ['lim-c0035'], src: 'Демидович, № 60'
      },
      {
        id: 'lim-task-dem-088', dn: '88', block: 'sequences',
        stem: String.raw`Используя критерий Коши, объясните, почему последовательность частичных сумм гармонического ряда \(x_n=1+\frac12+\frac13+\dots+\frac1n\) расходится.`,
        hints: [
          String.raw`Сравните не два соседних члена, а разность \(x_{2n}-x_n\).`,
          String.raw`В сумме \(\frac1{n+1}+\dots+\frac1{2n}\) имеется \(n\) слагаемых, каждое из которых не меньше \(\frac1{2n}\).`
        ],
        ans: String.raw`Последовательность не удовлетворяет критерию Коши: для любого \(N\) можно выбрать \(n\gt N\) и \(p=n\), тогда \(x_{n+p}-x_n\ge\frac12\).`,
        sol: String.raw`Для любого \(n\ge1\):\[x_{2n}-x_n=\frac1{n+1}+\frac1{n+2}+\dots+\frac1{2n}.\]В этой сумме \(n\) слагаемых, и каждое из них не меньше \(\frac1{2n}\). Поэтому\[x_{2n}-x_n\ge n\cdot\frac1{2n}=\frac12.\]Возьмём \(\varepsilon_0=\frac12\). Каковы бы ни были \(N\) и номер \(n\gt N\), при выборе \(p=n\) получаем \(|x_{n+p}-x_n|\ge\varepsilon_0\). Условие Коши не выполняется, следовательно, последовательность расходится.`,
        checkTitle: 'Проверка по критерию Коши',
        chk: String.raw`Критерий Коши требует, чтобы при достаточно больших \(n,m\) разность \(|x_m-x_n|\) была меньше любого заранее заданного \(\varepsilon\gt 0\). Здесь при \(m=2n\) разность не меньше \(1/2\), как бы велик ни был \(n\).`,
        cards: ['lim-c0050', 'lim-c0051', 'lim-c0052'], src: 'Демидович, № 88'
      },
      {
        id: 'lim-task-dem-092', dn: '92', block: 'sequences',
        stem: String.raw`Известно, что \(x_n\to a\). Можно ли однозначно определить \(\displaystyle\lim_{n\to\infty}\frac{x_{n+1}}{x_n}\)? Укажите, что происходит при \(a\ne0\), и разберите случай \(a=0\).`,
        hints: [
          String.raw`Если \(a\ne0\), то начиная с некоторого номера \(x_n\ne0\), и можно применить теорему о частном пределов.`,
          String.raw`При \(a=0\) сравните последовательности \(x_n=1/n\) и \(x_n=(-1)^n/n\).`
        ],
        ans: String.raw`При \(a\ne0\) предел отношения равен \(1\). При \(a=0\) общего ответа нет.`,
        sol: String.raw`Если \(a\ne0\), то \(x_{n+1}\to a\) и \(x_n\to a\ne0\), следовательно,\[\lim_{n\to\infty}\frac{x_{n+1}}{x_n}=\frac aa=1.\]Если \(a=0\), возможны разные результаты. Для \(x_n=1/n\):\[\frac{x_{n+1}}{x_n}=\frac n{n+1}\to1.\]Для \(x_n=(-1)^n/n\):\[\frac{x_{n+1}}{x_n}=-\frac n{n+1}\to-1.\]Поэтому из одного лишь условия \(x_n\to0\) предел отношения однозначно не определяется.`,
        checkTitle: 'Проверка контрпримером',
        chk: String.raw`Обе последовательности стремятся к нулю, но отношения соседних членов имеют разные пределы — \(1\) и \(-1\). Это доказывает, что в случае \(a=0\) общего значения нет.`,
        cards: ['lim-c0031', 'lim-c0033', 'lim-c0035'], src: 'Демидович, № 92'
      },
      {
        id: 'lim-task-dem-119', dn: '119', block: 'sequences',
        stem: String.raw`Найдите все частичные пределы последовательности \(\displaystyle x_n=3\left(1-\frac1n\right)+2(-1)^n\).`,
        hints: [
          String.raw`Рассмотрите отдельно чётные и нечётные номера \(n\).`,
          String.raw`При чётных \(n\) имеем \((-1)^n=1\), при нечётных — \((-1)^n=-1\).`
        ],
        ans: String.raw`Частичные пределы: \(1\) и \(5\).`,
        sol: String.raw`Для чётных номеров \(n=2k\):\[x_{2k}=3\left(1-\frac1{2k}\right)+2=5-\frac3{2k}\longrightarrow5.\]Для нечётных номеров \(n=2k-1\):\[x_{2k-1}=3\left(1-\frac1{2k-1}\right)-2=1-\frac3{2k-1}\longrightarrow1.\]Других частичных пределов нет: последовательность разбивается на две подпоследовательности, каждая из которых сходится к одному из указанных чисел.`,
        checkTitle: 'Проверка подпоследовательностями',
        chk: String.raw`Обе подпоследовательности соответствуют строго возрастающим последовательностям номеров и имеют пределы \(5\) и \(1\). Все члены исходной последовательности принадлежат одной из этих двух подпоследовательностей, поэтому других частичных пределов нет.`,
        cards: ['lim-c0046', 'lim-c0048'], src: 'Демидович, № 119'
      },

      {
        id: 'lim-task-dem-401', dn: '401', block: 'function-limits',
        stem: String.raw`С помощью определения предела на языке \(\varepsilon\)–\(\delta\) покажите, что \(\displaystyle\lim_{x\to2}x^2=4\).`,
        hints: [
          String.raw`Разложите разность \(x^2-4=(x-2)(x+2)\).`,
          String.raw`Сначала потребуйте \(\delta\le1\). Тогда из \(|x-2|\lt \delta\) следует \(|x+2|\lt 5\).`
        ],
        ans: String.raw`Подходит выбор \(\displaystyle\delta(\varepsilon)=\min\left(1,\frac{\varepsilon}{5}\right)\).`,
        sol: String.raw`Пусть \(\varepsilon\gt 0\). Выберем \(\delta=\min(1,\varepsilon/5)\). Если \(0\lt |x-2|\lt \delta\), то \(|x-2|\lt 1\), откуда \(1\lt x\lt 3\) и \(|x+2|\lt 5\). Следовательно,\[|x^2-4|=|x-2||x+2|\lt 5\delta\le\varepsilon.\]Таким образом, выполнено условие определения предела, и \(\lim_{x\to2}x^2=4\).`,
        checkTitle: 'Проверка выбора δ',
        chk: String.raw`Условие \(\delta\le1\) обеспечивает локальную оценку \(|x+2|\lt 5\), а условие \(\delta\le\varepsilon/5\) даёт \(|x^2-4|\lt \varepsilon\). Обе части выбора δ необходимы для этой оценки.`,
        cards: ['lim-c0053', 'lim-c0054'], src: 'Демидович, № 401'
      },
      {
        id: 'lim-task-dem-402', dn: '402', block: 'function-limits',
        stem: String.raw`С помощью определения бесконечного предела покажите, что \(\displaystyle\lim_{x\to1}\frac1{(1-x)^2}=+\infty\).`,
        hints: [
          String.raw`Для произвольного \(E\gt 0\) нужно добиться неравенства \(\frac1{(1-x)^2}\gt E\).`,
          String.raw`Решите это неравенство относительно \(|x-1|\) и получите подходящее \(\delta(E)\).`
        ],
        ans: String.raw`Для любого \(E\gt 0\) можно взять \(\displaystyle\delta(E)=\frac1{\sqrt E}\).`,
        sol: String.raw`Пусть \(E\gt 0\). Выберем \(\delta=1/\sqrt E\). Если \(0\lt |x-1|\lt \delta\), то\[(1-x)^2=|x-1|^2\lt \delta^2=\frac1E.\]Поскольку знаменатель положителен, получаем\[\frac1{(1-x)^2}\gt E.\]Это и означает, что функция стремится к \(+\infty\) при \(x\to1\).`,
        checkTitle: 'Проверка условия бесконечного предела',
        chk: String.raw`При выбранном \(\delta(E)\gt 0\) каждое \(x\), удовлетворяющее \(0\lt |x-1|\lt \delta(E)\), даёт строгое неравенство \(1/(1-x)^2\gt E\). Знак предела положительный, поскольку квадрат знаменателя положителен.`,
        cards: ['lim-c0065', 'lim-c0066'], src: 'Демидович, № 402'
      },
      {
        id: 'lim-task-dem-411a', dn: '411а', block: 'function-limits',
        stem: String.raw`Вычислите предел \(\displaystyle\lim_{x\to0}\frac{x^2-1}{2x^2-x-1}\).`,
        hints: [
          String.raw`В этом случае знаменатель в предельной точке не равен нулю. Можно подставить \(x=0\).`
        ],
        ans: String.raw`\(\displaystyle1\).`,
        sol: String.raw`\[\lim_{x\to0}\frac{x^2-1}{2x^2-x-1}=\frac{0^2-1}{2\cdot0^2-0-1}=\frac{-1}{-1}=1.\]`,
        checkTitle: 'Проверка подстановкой',
        chk: String.raw`Знаменатель при \(x=0\) равен \(-1\ne0\), поэтому рациональная функция непрерывна в этой точке и предел совпадает со значением функции.`,
        cards: ['lim-c0054', 'lim-c0064'], src: 'Демидович, № 411а'
      },
      {
        id: 'lim-task-dem-411b', dn: '411б', block: 'function-limits',
        stem: String.raw`Вычислите предел \(\displaystyle\lim_{x\to1}\frac{x^2-1}{2x^2-x-1}\).`,
        hints: [
          String.raw`При подстановке получается неопределённость \(0/0\). Разложите числитель и знаменатель на множители.`,
          String.raw`\(x^2-1=(x-1)(x+1)\), \(2x^2-x-1=(x-1)(2x+1)\).`
        ],
        ans: String.raw`\(\displaystyle\frac23\).`,
        sol: String.raw`\[\frac{x^2-1}{2x^2-x-1}=\frac{(x-1)(x+1)}{(x-1)(2x+1)}=\frac{x+1}{2x+1},\quad x\ne1.\]\[\lim_{x\to1}\frac{x+1}{2x+1}=\frac{2}{3}.\]`,
        checkTitle: 'Проверка сокращения',
        chk: String.raw`Сокращение допустимо для \(x\ne1\), то есть в проколотой окрестности точки предела. Полученное выражение имеет предел \(2/3\).`,
        cards: ['lim-c0054', 'lim-c0064'], src: 'Демидович, № 411б'
      },
      {
        id: 'lim-task-dem-411c', dn: '411в', block: 'function-limits',
        stem: String.raw`Вычислите предел \(\displaystyle\lim_{x\to+\infty}\frac{x^2-1}{2x^2-x-1}\).`,
        hints: [
          String.raw`Разделите числитель и знаменатель на наивысшую степень переменной — \(x^2\).`
        ],
        ans: String.raw`\(\displaystyle\frac12\).`,
        sol: String.raw`\[\frac{x^2-1}{2x^2-x-1}=\frac{1-1/x^2}{2-1/x-1/x^2}.\]\[\frac1x\to0,\quad\frac1{x^2}\to0,\quad\text{поэтому предел равен }\frac12.\]`,
        checkTitle: 'Проверка по старшим коэффициентам',
        chk: String.raw`Степени числителя и знаменателя одинаковы. Предел отношения равен отношению старших коэффициентов: \(1/2\).`,
        cards: ['lim-c0057', 'lim-c0064'], src: 'Демидович, № 411в'
      },
      {
        id: 'lim-task-dem-412', dn: '412', block: 'function-limits',
        stem: String.raw`Вычислите предел \(\displaystyle\lim_{x\to0}\frac{(1+x)(1+2x)(1+3x)-1}{x}\).`,
        hints: [
          String.raw`Последовательно перемножьте множители, сохраняя слагаемые до первой степени \(x\).`,
          String.raw`Коэффициент при \(x\) в произведении равен сумме \(1+2+3\).`
        ],
        ans: String.raw`\(\displaystyle6\).`,
        sol: String.raw`\[(1+x)(1+2x)(1+3x)=1+6x+11x^2+6x^3.\]\[\frac{(1+x)(1+2x)(1+3x)-1}{x}=6+11x+6x^2\longrightarrow6.\]`,
        checkTitle: 'Проверка раскрытием скобок',
        chk: String.raw`Раскрытие скобок даёт точное выражение \(6+11x+6x^2\), непрерывное при \(x=0\). Его значение в нуле равно \(6\).`,
        cards: ['lim-c0064'], src: 'Демидович, № 412'
      },
      {
        id: 'lim-task-dem-413', dn: '413', block: 'function-limits',
        stem: String.raw`Вычислите предел \(\displaystyle\lim_{x\to0}\frac{(1+x)^5-(1+5x)}{x^2+x^5}\).`,
        hints: [
          String.raw`Раскройте биномиальную степень \((1+x)^5\). Линейные слагаемые в числителе сократятся.`,
          String.raw`Вынесите \(x^2\) в числителе и знаменателе, затем сократите его в проколотой окрестности нуля.`
        ],
        ans: String.raw`\(\displaystyle10\).`,
        sol: String.raw`\[(1+x)^5=1+5x+10x^2+10x^3+5x^4+x^5.\]\[\frac{(1+x)^5-(1+5x)}{x^2+x^5}=\frac{x^2(10+10x+5x^2+x^3)}{x^2(1+x^3)}.\]\[\lim_{x\to0}\frac{10+10x+5x^2+x^3}{1+x^3}=10.\]`,
        checkTitle: 'Проверка коэффициента',
        chk: String.raw`После сокращения дробь имеет непрерывное продолжение в нуле со значением \(10\); коэффициент при первом несократившемся члене \(x^2\) равен \(10\).`,
        cards: ['lim-c0064'], src: 'Демидович, № 413'
      },
      {
        id: 'lim-task-dem-420', dn: '420', block: 'function-limits',
        stem: String.raw`Вычислите предел \(\displaystyle\lim_{x\to1}\frac{x^4-3x+2}{x^5-4x+3}\).`,
        hints: [
          String.raw`При подстановке получается \(0/0\). Выделите множитель \(x-1\) в числителе и знаменателе.`,
          String.raw`Проверьте разложение умножением: \(x^4-3x+2=(x-1)(x^3+x^2+x-2)\).`
        ],
        ans: String.raw`\(\displaystyle1\).`,
        sol: String.raw`\[x^4-3x+2=(x-1)(x^3+x^2+x-2),\]\[x^5-4x+3=(x-1)(x^4+x^3+x^2+x-3).\]\После сокращения: \[\lim_{x\to1}\frac{x^3+x^2+x-2}{x^4+x^3+x^2+x-3}=\frac{1+1+1-2}{1+1+1+1-3}=1.\]`,
        checkTitle: 'Проверка разложений',
        chk: String.raw`Умножение правых частей даёт исходные многочлены. После сокращения оба новых знаменателя при \(x=1\) равны \(1\), поэтому найденный предел корректен.`,
        cards: ['lim-c0054', 'lim-c0064'], src: 'Демидович, № 420'
      },
      {
        id: 'lim-task-dem-421', dn: '421', block: 'function-limits',
        stem: String.raw`Вычислите предел \(\displaystyle\lim_{x\to2}\frac{x^3-2x^2-4x+8}{x^4-8x^2+16}\).`,
        hints: [
          String.raw`Сгруппируйте слагаемые числителя по парам и вынесите \(x-2\).`,
          String.raw`Знаменатель является квадратом разности квадратов: \(x^4-8x^2+16=(x^2-4)^2\).`
        ],
        ans: String.raw`\(\displaystyle\frac14\).`,
        sol: String.raw`\[x^3-2x^2-4x+8=(x-2)(x^2-4)=(x-2)^2(x+2).\]\[x^4-8x^2+16=(x^2-4)^2=(x-2)^2(x+2)^2.\]\При \(x\ne2\): \[\frac{x^3-2x^2-4x+8}{x^4-8x^2+16}=\frac1{x+2}.\]\Следовательно, предел равен \(1/(2+2)=1/4\).`,
        checkTitle: 'Проверка сокращённой формы',
        chk: String.raw`В проколотой окрестности точки \(2\) исходная дробь тождественно равна \(1/(x+2)\), а эта функция непрерывна при \(x=2\).`,
        cards: ['lim-c0054', 'lim-c0064'], src: 'Демидович, № 421'
      },
      {
        id: 'lim-task-dem-425', dn: '425', block: 'function-limits',
        stem: String.raw`Пусть \(m,n\) — положительные натуральные числа. Найдите \(\displaystyle\lim_{x\to1}\frac{x^m-1}{x^n-1}\).`,
        hints: [
          String.raw`Используйте разложение разности степеней: \(x^m-1=(x-1)(x^{m-1}+\dots+x+1)\).`,
          String.raw`После сокращения подставьте \(x=1\) в суммы из числителя и знаменателя.`
        ],
        ans: String.raw`\(\displaystyle\frac mn\).`,
        sol: String.raw`\[\frac{x^m-1}{x^n-1}=\frac{(x-1)(x^{m-1}+x^{m-2}+\dots+1)}{(x-1)(x^{n-1}+x^{n-2}+\dots+1)}.\]\После сокращения и перехода к пределу каждая сумма содержит соответственно \(m\) и \(n\) единиц: \[\boxed{\displaystyle\lim_{x\to1}\frac{x^m-1}{x^n-1}=\frac mn}.\]`,
        checkTitle: 'Проверка частных значений',
        chk: String.raw`В сокращённом отношении при \(x=1\) числитель равен \(m\), знаменатель — \(n\ne0\).`,
        cards: ['lim-c0064'], src: 'Демидович, № 425'
      },
      {
        id: 'lim-task-dem-437', dn: '437', block: 'function-limits',
        stem: String.raw`Вычислите предел \(\displaystyle\lim_{x\to4}\frac{\sqrt{1+2x}-3}{\sqrt{x}-2}\).`,
        hints: [
          String.raw`Домножьте числитель на сопряжённое выражение \(\sqrt{1+2x}+3\).`,
          String.raw`В знаменателе используйте равенство \(\sqrt{x}-2=\frac{x-4}{\sqrt{x}+2}\).`
        ],
        ans: String.raw`\(\displaystyle\frac43\).`,
        sol: String.raw`Рационализуем числитель и знаменатель:\[\sqrt{1+2x}-3=\frac{2x-8}{\sqrt{1+2x}+3}=\frac{2(x-4)}{\sqrt{1+2x}+3},\]\[\sqrt{x}-2=\frac{x-4}{\sqrt{x}+2}.\]При \(x\ne4\) дробь равна\[\frac{2(\sqrt{x}+2)}{\sqrt{1+2x}+3}.\]Переходя к пределу, получаем\[\lim_{x\to4}\frac{2(\sqrt{x}+2)}{\sqrt{1+2x}+3}=\frac{2(2+2)}{3+3}=\frac43.\]`,
        checkTitle: 'Проверка сокращения',
        chk: String.raw`В проколотой окрестности \(x=4\) преобразования равносильны. Полученная дробь непрерывна в точке \(4\), поскольку её знаменатель стремится к \(6\ne0\), и принимает значение \(4/3\).`,
        cards: ['lim-c0053', 'lim-c0054', 'lim-c0064'], src: 'Демидович, № 437'
      },
      {
        id: 'lim-task-dem-451', dn: '451', block: 'function-limits',
        stem: String.raw`Вычислите предел \(\displaystyle\lim_{x\to0}\frac{x^2}{\sqrt[5]{1+5x}-(1+x)}\).`,
        hints: [
          String.raw`Обозначьте \(t=\sqrt[5]{1+5x}\), тогда \(t^5=1+5x\). Используйте разность пятых степеней.`,
          String.raw`Разность \(t^5-(1+x)^5\) равна \(-10x^2-10x^3-5x^4-x^5\). В сумме в знаменателе формулы разности степеней при \(x\to0\) получится \(5\).`
        ],
        ans: String.raw`\(\displaystyle-\frac12\).`,
        sol: String.raw`Положим \(t=\sqrt[5]{1+5x}\). Тогда \[t^5-(1+x)^5=(1+5x)-(1+5x+10x^2+10x^3+5x^4+x^5)\]\[=-10x^2-10x^3-5x^4-x^5.\]По формуле разности пятых степеней: \[t-(1+x)=\frac{t^5-(1+x)^5}{t^4+t^3(1+x)+t^2(1+x)^2+t(1+x)^3+(1+x)^4}.\]Поэтому \[\frac{t-(1+x)}{x^2}\longrightarrow\frac{-10}{5}=-2,\qquad\frac{x^2}{t-(1+x)}\longrightarrow-\frac12.\]`,
        checkTitle: 'Проверка главного члена',
        chk: String.raw`Разложение разности пятых степеней показывает, что знаменатель исходной дроби эквивалентен \(-2x^2\). Отношение \(x^2/(-2x^2)\) стремится к \(-1/2\).`,
        cards: ['lim-c0076', 'lim-c0078', 'lim-c0079'], src: 'Демидович, № 451'
      },

      {
        id: 'lim-task-dem-471', dn: '471', block: 'remarkable-limits',
        stem: String.raw`Вычислите \(\displaystyle\lim_{x\to0}\frac{\sin 5x}{x}\).`,
        hints: [
          String.raw`Домножьте и разделите выражение на \(5\).`,
          String.raw`Примените первый замечательный предел к отношению \(\sin(5x)/(5x)\).`
        ],
        ans: String.raw`\(\displaystyle5\).`,
        sol: String.raw`\[\frac{\sin5x}{x}=5\cdot\frac{\sin5x}{5x}.\]\Так как \(5x\to0\), первый замечательный предел даёт \[\lim_{x\to0}\frac{\sin5x}{x}=5\cdot1=5.\]`,
        checkTitle: 'Проверка заменой переменной',
        chk: String.raw`При \(t=5x\) имеем \(t\to0\) и \(\sin5x/x=5\sin t/t\).`,
        cards: ['lim-c0070'], src: 'Демидович, № 471'
      },
      {
        id: 'lim-task-dem-474a', dn: '474а', block: 'remarkable-limits',
        stem: String.raw`Вычислите первый из пределов упражнения: \(\displaystyle\lim_{x\to0}\frac{1-\cos x}{x^2}\).`,
        hints: [
          String.raw`Используйте тождество \(1-\cos x=2\sin^2(x/2)\).`,
          String.raw`Представьте выражение как \(\dfrac12\left(\dfrac{\sin(x/2)}{x/2}\right)^2\).`
        ],
        ans: String.raw`\(\displaystyle\frac12\).`,
        sol: String.raw`\[\frac{1-\cos x}{x^2}=\frac{2\sin^2(x/2)}{x^2}=\frac12\left(\frac{\sin(x/2)}{x/2}\right)^2.\]\По первому замечательному пределу результат равен \(\dfrac12\cdot1^2=\dfrac12\).`,
        checkTitle: 'Проверка по первому замечательному пределу',
        chk: String.raw`При \(x\to0\) величина \(x/2\to0\), поэтому отношение синуса к аргументу стремится к единице.`,
        cards: ['lim-c0070', 'lim-c0072'], src: 'Демидович, № 474а'
      },
      {
        id: 'lim-task-dem-474b', dn: '474б', block: 'remarkable-limits',
        stem: String.raw`Вычислите второй из пределов упражнения: \(\displaystyle\lim_{x\to0}\frac{\tan x}{x}\).`,
        hints: [
          String.raw`Запишите \(\tan x=\sin x/\cos x\).`,
          String.raw`Используйте первый замечательный предел и непрерывность косинуса в нуле.`
        ],
        ans: String.raw`\(\displaystyle1\).`,
        sol: String.raw`\[\frac{\tan x}{x}=\frac{\sin x}{x}\cdot\frac1{\cos x}.\]\При \(x\to0\): \(\sin x/x\to1\), \(\cos x\to1\). Следовательно, предел равен \(1\).`,
        checkTitle: 'Проверка эквивалентностью',
        chk: String.raw`При \(x\to0\) имеем \(\tan x\sim x\), следовательно, \(\tan x/x\to1\).`,
        cards: ['lim-c0070', 'lim-c0072'], src: 'Демидович, № 474б'
      },
      {
        id: 'lim-task-dem-475', dn: '475', block: 'remarkable-limits',
        stem: String.raw`Вычислите \(\displaystyle\lim_{x\to0}\frac{\tan x-\sin x}{\sin^3x}\).`,
        hints: [
          String.raw`Приведите разность к общему знаменателю: \(\tan x-\sin x=\dfrac{\sin x(1-\cos x)}{\cos x}\).`,
          String.raw`Сократите один множитель \(\sin x\) и примените предел \((1-\cos x)/x^2\).`
        ],
        ans: String.raw`\(\displaystyle\frac12\).`,
        sol: String.raw`\[\frac{\tan x-\sin x}{\sin^3x}=\frac{\sin x(1-\cos x)}{\cos x\,\sin^3x}=\frac{1-\cos x}{\sin^2x\cos x}.\]\Перепишем: \[\frac{1-\cos x}{x^2}\cdot\frac{x^2}{\sin^2x}\cdot\frac1{\cos x}.\]\Множители стремятся соответственно к \(1/2\), \(1\) и \(1\). Ответ — \(1/2\).`,
        checkTitle: 'Проверка по эквивалентностям',
        chk: String.raw`При \(x\to0\): \(1-\cos x\sim x^2/2\), \(\sin^2x\sim x^2\), \(\cos x\to1\). Отношение эквивалентных главных частей даёт \(1/2\).`,
        cards: ['lim-c0070', 'lim-c0072', 'lim-c0078'], src: 'Демидович, № 475'
      },
      {
        id: 'lim-task-dem-476', dn: '476', block: 'remarkable-limits',
        stem: String.raw`Вычислите \(\displaystyle\lim_{x\to0}\frac{\sin5x-\sin3x}{x}\).`,
        hints: [
          String.raw`Примените формулу разности синусов: \(\sin A-\sin B=2\cos\dfrac{A+B}{2}\sin\dfrac{A-B}{2}\).`
        ],
        ans: String.raw`\(\displaystyle2\).`,
        sol: String.raw`\[\sin5x-\sin3x=2\cos4x\sin x.\]\Следовательно, \[\frac{\sin5x-\sin3x}{x}=2\cos4x\cdot\frac{\sin x}{x}\longrightarrow2\cdot1\cdot1=2.\]`,
        checkTitle: 'Проверка через линейность предела',
        chk: String.raw`Можно также записать \(\dfrac{\sin5x}{x}-\dfrac{\sin3x}{x}\to5-3=2\).`,
        cards: ['lim-c0070', 'lim-c0064'], src: 'Демидович, № 476'
      },
      {
        id: 'lim-task-dem-477', dn: '477', block: 'remarkable-limits',
        stem: String.raw`Вычислите \(\displaystyle\lim_{x\to0}\frac{\cos x-\cos3x}{x^2}\).`,
        hints: [
          String.raw`Используйте формулу \(\cos A-\cos B=-2\sin\dfrac{A+B}{2}\sin\dfrac{A-B}{2}\).`,
          String.raw`Получится \(2\sin2x\sin x\); разделите каждый синус на его аргумент.`
        ],
        ans: String.raw`\(\displaystyle4\).`,
        sol: String.raw`\[\cos x-\cos3x=2\sin2x\sin x.\]\[\frac{\cos x-\cos3x}{x^2}=2\cdot\frac{\sin2x}{2x}\cdot\frac{\sin x}{x}\cdot2\longrightarrow4.\]`,
        checkTitle: 'Проверка коэффициентов',
        chk: String.raw`Первый замечательный предел даёт \(\sin2x/(2x)\to1\) и \(\sin x/x\to1\); оставшийся множитель равен \(4\).`,
        cards: ['lim-c0070', 'lim-c0072'], src: 'Демидович, № 477'
      },
      {
        id: 'lim-task-dem-480', dn: '480', block: 'remarkable-limits',
        stem: String.raw`Вычислите \(\displaystyle\lim_{x\to1}(1-x)\tan\frac{\pi x}{2}\).`,
        hints: [
          String.raw`Положите \(h=1-x\). Тогда \(h\to0\), а \(\tan(\pi x/2)=\cot(\pi h/2)\).`,
          String.raw`Используйте \(\cot t=\cos t/\sin t\) и первый замечательный предел.`
        ],
        ans: String.raw`\(\displaystyle\frac2\pi\).`,
        sol: String.raw`Пусть \(h=1-x\). Тогда \[\tan\frac{\pi x}{2}=\tan\left(\frac\pi2-\frac{\pi h}{2}\right)=\cot\frac{\pi h}{2}.\]\Поэтому \[h\cot\frac{\pi h}{2}=\frac2\pi\cdot\frac{(\pi h/2)\cos(\pi h/2)}{\sin(\pi h/2)}\longrightarrow\frac2\pi.\]`,
        checkTitle: 'Проверка по первому замечательному пределу',
        chk: String.raw`При \(h\to0\) отношение \(\sin(\pi h/2)/(\pi h/2)\to1\), а \(\cos(\pi h/2)\to1\).`,
        cards: ['lim-c0068', 'lim-c0070'], src: 'Демидович, № 480'
      },
      {
        id: 'lim-task-dem-529', dn: '529', block: 'remarkable-limits',
        stem: String.raw`Вычислите \(\displaystyle\lim_{x\to0}\frac{\ln(1+x)}x\).`,
        hints: [
          String.raw`Это одно из следствий второго замечательного предела. Можно также положить \(t=\ln(1+x)\).`
        ],
        ans: String.raw`\(\displaystyle1\).`,
        sol: String.raw`Положим \(t=\ln(1+x)\). При \(x\to0\) имеем \(t\to0\), а \(x=e^t-1\). Тогда \[\frac{\ln(1+x)}x=\frac{t}{e^t-1}=\frac1{(e^t-1)/t}\longrightarrow1.\]`,
        checkTitle: 'Проверка через второй замечательный предел',
        chk: String.raw`Эквивалентность \(\ln(1+x)\sim x\) при \(x\to0\) даёт отношение предела к единице.`,
        cards: ['lim-c0071', 'lim-c0072'], src: 'Демидович, № 529'
      },
      {
        id: 'lim-task-dem-530', dn: '530', block: 'remarkable-limits',
        stem: String.raw`Вычислите \(\displaystyle\lim_{x\to+\infty}x\bigl(\ln(x+1)-\ln x\bigr)\).`,
        hints: [
          String.raw`Объедините логарифмы: \(\ln(x+1)-\ln x=\ln(1+1/x)\).`,
          String.raw`Положите \(t=1/x\), тогда \(t\to0+\).`
        ],
        ans: String.raw`\(\displaystyle1\).`,
        sol: String.raw`\[x(\ln(x+1)-\ln x)=x\ln\left(1+\frac1x\right).\]\При \(t=1/x\): \[x\ln\left(1+\frac1x\right)=\frac{\ln(1+t)}t\longrightarrow1.\]`,
        checkTitle: 'Проверка эквивалентностью',
        chk: String.raw`При \(t\to0\) имеем \(\ln(1+t)\sim t\). Здесь \(t=1/x\to0\), поэтому произведение стремится к \(1\).`,
        cards: ['lim-c0057', 'lim-c0072', 'lim-c0078'], src: 'Демидович, № 530'
      },
      {
        id: 'lim-task-dem-541', dn: '541', block: 'remarkable-limits',
        stem: String.raw`Пусть \(a\gt 0\). Вычислите \(\displaystyle\lim_{x\to0}\frac{a^x-1}{x}\).`,
        hints: [
          String.raw`Представьте \(a^x=e^{x\ln a}\).`,
          String.raw`Положите \(t=x\ln a\) и примените предел \((e^t-1)/t\to1\).`
        ],
        ans: String.raw`\(\displaystyle\ln a\).`,
        sol: String.raw`\[\frac{a^x-1}{x}=\frac{e^{x\ln a}-1}{x\ln a}\cdot\ln a.\]\Если \(a\ne1\), то \(x\ln a\to0\), и второй замечательный предел даёт \[\lim_{x\to0}\frac{a^x-1}{x}=1\cdot\ln a=\ln a.\]При \(a=1\) исходное выражение тождественно равно нулю, что совпадает с \(\ln1=0\).`,
        checkTitle: 'Проверка отдельного случая',
        chk: String.raw`Для \(a=1\) предел равен \(0\). Для \(a\ne1\) замена \(t=x\ln a\) сводит его к стандартному пределу \((e^t-1)/t\).`,
        cards: ['lim-c0071', 'lim-c0072'], src: 'Демидович, № 541'
      },

      {
        id: 'lim-task-dem-653a', dn: '653а', block: 'asymptotics',
        stem: String.raw`При \(x\to0\) выделите главный член и определите порядок малости функции \(f(x)=2x-3x^3+x^5\).`,
        hints: [
          String.raw`Вынесите \(2x\) за скобки.`,
          String.raw`Проверьте, что отношение \(f(x)/(2x)\) стремится к единице.`
        ],
        ans: String.raw`\(f(x)\sim2x\); главный член — \(2x\), порядок малости — первый.`,
        sol: String.raw`\[f(x)=2x-3x^3+x^5=2x\left(1-\frac32x^2+\frac12x^4\right).\]\При \(x\to0\) выражение в скобках стремится к \(1\), следовательно, \[\frac{f(x)}{2x}\longrightarrow1,\qquad f(x)\sim2x.\]`,
        checkTitle: 'Проверка отношением',
        chk: String.raw`\(\displaystyle\lim_{x\to0}\frac{2x-3x^3+x^5}{2x}=\lim_{x\to0}\left(1-\frac32x^2+\frac12x^4\right)=1\).`,
        cards: ['lim-c0076', 'lim-c0078', 'lim-c0081'], src: 'Демидович, № 653а'
      },
      {
        id: 'lim-task-dem-653b', dn: '653б', block: 'asymptotics',
        stem: String.raw`При \(x\to0\) выделите главный член функции \(f(x)=\sqrt{1+x}-\sqrt{1-x}\) и определите её порядок малости.`,
        hints: [
          String.raw`Умножьте на сопряжённое выражение \(\sqrt{1+x}+\sqrt{1-x}\).`,
          String.raw`После рационализации в числителе получится \(2x\).`
        ],
        ans: String.raw`\(f(x)\sim x\); главный член — \(x\), порядок малости — первый.`,
        sol: String.raw`\[f(x)=\frac{(1+x)-(1-x)}{\sqrt{1+x}+\sqrt{1-x}}=\frac{2x}{\sqrt{1+x}+\sqrt{1-x}}.\]\Тогда \[\frac{f(x)}x=\frac2{\sqrt{1+x}+\sqrt{1-x}}\longrightarrow\frac2{2}=1.\]Значит, \(f(x)\sim x\).`,
        checkTitle: 'Проверка эквивалентностью',
        chk: String.raw`Полученное отношение \(f(x)/x\) стремится к \(1\), что и является определением эквивалентности \(f(x)\sim x\).`,
        cards: ['lim-c0076', 'lim-c0078', 'lim-c0081'], src: 'Демидович, № 653б'
      },
      {
        id: 'lim-task-dem-653g', dn: '653г', block: 'asymptotics',
        stem: String.raw`При \(x\to0\) выделите главный член функции \(f(x)=\tan x-\sin x\) и определите порядок малости.`,
        hints: [
          String.raw`Преобразуйте разность: \(\tan x-\sin x=\dfrac{\sin x(1-\cos x)}{\cos x}\).`,
          String.raw`Используйте \(\sin x\sim x\), \(1-\cos x\sim x^2/2\) и \(\cos x\to1\).`
        ],
        ans: String.raw`\(\tan x-\sin x\sim\dfrac{x^3}{2}\); главный член — \(x^3/2\), порядок малости — третий.`,
        sol: String.raw`\[\tan x-\sin x=\frac{\sin x(1-\cos x)}{\cos x}.\]\Разделим на \(x^3/2\): \[\frac{\tan x-\sin x}{x^3/2}=\frac{\sin x}{x}\cdot\frac{1-\cos x}{x^2/2}\cdot\frac1{\cos x}.\]\При \(x\to0\) три множителя стремятся к \(1\), поэтому \(\tan x-\sin x\sim x^3/2\).`,
        checkTitle: 'Проверка отношением',
        chk: String.raw`Предел \(\displaystyle\lim_{x\to0}\frac{2(\tan x-\sin x)}{x^3}=1\) подтверждает эквивалентность главному члену \(x^3/2\).`,
        cards: ['lim-c0070', 'lim-c0076', 'lim-c0078', 'lim-c0081'], src: 'Демидович, № 653г'
      },
      {
        id: 'lim-task-dem-655a', dn: '655а', block: 'asymptotics',
        stem: String.raw`При \(x\to1\) выделите главный член вида \(C(x-1)^k\) для функции \(f(x)=x^3-3x+2\).`,
        hints: [
          String.raw`Проверьте, что многочлен обращается в ноль при \(x=1\), а затем разложите его на множители.`,
          String.raw`Попробуйте получить множитель \((x-1)^2\).`
        ],
        ans: String.raw`\(f(x)\sim3(x-1)^2\); \(C=3\), \(k=2\).`,
        sol: String.raw`\[x^3-3x+2=(x-1)^2(x+2).\]\При \(x\to1\) множитель \(x+2\to3\). Поэтому \[\frac{f(x)}{3(x-1)^2}=\frac{x+2}{3}\longrightarrow1,\]\то есть \(f(x)\sim3(x-1)^2\).`,
        checkTitle: 'Проверка кратности корня',
        chk: String.raw`Множитель \((x-1)^2\) показывает, что нуль имеет второй порядок; оставшийся множитель стремится к ненулевому числу \(3\).`,
        cards: ['lim-c0076', 'lim-c0078', 'lim-c0081'], src: 'Демидович, № 655а'
      },
      {
        id: 'lim-task-dem-656a', dn: '656а', block: 'asymptotics',
        stem: String.raw`При \(x\to+\infty\) выделите главный член функции \(f(x)=x^2+100x+10000\) и укажите порядок роста.`,
        hints: [
          String.raw`Разделите функцию на \(x^2\).`,
          String.raw`Проверьте, к чему стремятся слагаемые \(100/x\) и \(10000/x^2\).`
        ],
        ans: String.raw`\(f(x)\sim x^2\); главный член — \(x^2\), порядок роста — второй.`,
        sol: String.raw`\[\frac{f(x)}{x^2}=1+\frac{100}{x}+\frac{10000}{x^2}\longrightarrow1.\]\Следовательно, \(f(x)\sim x^2\), то есть функция имеет второй порядок роста относительно \(x\).`,
        checkTitle: 'Проверка отношением',
        chk: String.raw`Отношение функции к \(x^2\) стремится к единице, значит, по определению эквивалентности главный член — \(x^2\).`,
        cards: ['lim-c0077', 'lim-c0078', 'lim-c0081'], src: 'Демидович, № 656а'
      },

      {
        id: 'lim-task-dem-676', dn: '676', block: 'continuity',
        stem: String.raw`Функция задана так: \(f(x)=\dfrac{x^2-4}{x-2}\) при \(x\ne2\), \(f(2)=A\). Найдите значение \(A\), при котором функция непрерывна в точке \(x=2\).`,
        hints: [
          String.raw`Разложите \(x^2-4\) на множители и сократите дробь при \(x\ne2\).`,
          String.raw`Для непрерывности значение \(f(2)\) должно совпасть с пределом функции при \(x\to2\).`
        ],
        ans: String.raw`\(\displaystyle A=4\).`,
        sol: String.raw`При \(x\ne2\): \[f(x)=\frac{(x-2)(x+2)}{x-2}=x+2.\]\Поэтому \[\lim_{x\to2}f(x)=4.\]\Условие непрерывности \(\lim_{x\to2}f(x)=f(2)=A\) выполняется тогда и только тогда, когда \(A=4\).`,
        checkTitle: 'Проверка непрерывности',
        chk: String.raw`При \(A=4\) значение функции в точке совпадает с пределом. При любом другом \(A\) предел остаётся равным \(4\), но \(f(2)\ne4\).`,
        cards: ['lim-c0082', 'lim-c0092'], src: 'Демидович, № 676'
      },
      {
        id: 'lim-task-dem-678a', dn: '678а', block: 'continuity',
        stem: String.raw`Исследуйте непрерывность в точке \(x=0\) функции \(f(x)=\dfrac{\sin x}{x}\) при \(x\ne0\), \(f(0)=1\).`,
        hints: [
          String.raw`Вычислите \(\lim_{x\to0}\sin x/x\) с помощью первого замечательного предела.`,
          String.raw`Сравните полученный предел со значением \(f(0)\).`
        ],
        ans: String.raw`Функция непрерывна в точке \(x=0\).`,
        sol: String.raw`По первому замечательному пределу \[\lim_{x\to0}\frac{\sin x}{x}=1.\]\По условию \(f(0)=1\), следовательно, \[\lim_{x\to0}f(x)=f(0).\]Функция непрерывна в нуле.`,
        checkTitle: 'Проверка определения непрерывности',
        chk: String.raw`Предел функции в нуле существует и равен значению функции в этой точке: \(1=1\). Это и есть критерий непрерывности.`,
        cards: ['lim-c0070', 'lim-c0082', 'lim-c0089'], src: 'Демидович, № 678а'
      },
      {
        id: 'lim-task-dem-678b', dn: '678б', block: 'continuity',
        stem: String.raw`Исследуйте непрерывность в точке \(x=0\) функции \(f(x)=\dfrac{\sin x}{|x|}\) при \(x\ne0\), \(f(0)=1\).`,
        hints: [
          String.raw`Рассмотрите пределы отдельно при \(x\to0+0\) и \(x\to0-0\).`,
          String.raw`При \(x\gt 0\) имеем \(|x|=x\), а при \(x\lt 0\) — \(|x|=-x\).`
        ],
        ans: String.raw`Функция разрывна в нуле: односторонние пределы равны \(1\) и \(-1\), поэтому двустороннего предела нет.`,
        sol: String.raw`При \(x\to0+0\): \[\frac{\sin x}{|x|}=\frac{\sin x}{x}\longrightarrow1.\]При \(x\to0-0\): \[\frac{\sin x}{|x|}=-\frac{\sin x}{x}\longrightarrow-1.\]Односторонние пределы не совпадают, поэтому двусторонний предел не существует. Функция разрывна в нуле; поскольку оба односторонних предела конечны и различны, это разрыв первого рода (скачок).`,
        checkTitle: 'Проверка односторонних пределов',
        chk: String.raw`Правый предел равен \(1\), левый — \(-1\), а значение функции в точке равно \(1\). Несовпадение односторонних пределов исключает непрерывность.`,
        cards: ['lim-c0068', 'lim-c0069', 'lim-c0090', 'lim-c0091'], src: 'Демидович, № 678б'
      },
      {
        id: 'lim-task-dem-680', dn: '680', block: 'continuity',
        stem: String.raw`Исследуйте непрерывность в точке \(x=0\) функции \(f(x)=x\sin\dfrac1x\) при \(x\ne0\), \(f(0)=0\).`,
        hints: [
          String.raw`Используйте оценку \(|\sin t|\le1\) для всех действительных \(t\).`,
          String.raw`Оцените модуль функции сверху величиной \(|x|\).`
        ],
        ans: String.raw`Функция непрерывна в точке \(x=0\).`,
        sol: String.raw`Для \(x\ne0\): \[\left|x\sin\frac1x\right|\le|x|.\]\При \(x\to0\) правая часть стремится к нулю. По теореме о двух милиционерах \[\lim_{x\to0}x\sin\frac1x=0=f(0).\]Значит, функция непрерывна в нуле.`,
        checkTitle: 'Проверка зажатием',
        chk: String.raw`Выполнена оценка \(-|x|\le x\sin(1/x)\le|x|\), причём обе границы стремятся к нулю.`,
        cards: ['lim-c0063', 'lim-c0082', 'lim-c0084'], src: 'Демидович, № 680'
      },
      {
        id: 'lim-task-dem-687', dn: '687', block: 'continuity',
        stem: String.raw`Найдите точку разрыва и определите характер разрыва функции \(\displaystyle y=\frac{x}{(1+x)^2}\).`,
        hints: [
          String.raw`Определите, где обращается в ноль знаменатель.`,
          String.raw`Исследуйте предел функции при приближении к этой точке с обеих сторон. Знаменатель является квадратом.`
        ],
        ans: String.raw`Единственная точка разрыва — \(x=-1\); в ней функция имеет бесконечный разрыв, так как \(y\to-\infty\) с обеих сторон.`,
        sol: String.raw`Знаменатель равен нулю при \(x=-1\); в остальных точках функция непрерывна. При \(x\to-1\) числитель стремится к \(-1\), а знаменатель \((1+x)^2\to0+\). Следовательно, \[\lim_{x\to-1}\frac{x}{(1+x)^2}=-\infty.\]Это точка бесконечного разрыва.`,
        checkTitle: 'Проверка знака',
        chk: String.raw`Квадрат \((1+x)^2\) положителен по обе стороны от \(-1\), а числитель в окрестности этой точки отрицателен. Поэтому с обеих сторон значение убывает к \(-\infty\).`,
        cards: ['lim-c0065', 'lim-c0093', 'lim-c0094'], src: 'Демидович, № 687'
      },
      {
        id: 'lim-task-dem-688', dn: '688', block: 'continuity',
        stem: String.raw`Исследуйте разрыв функции \(\displaystyle y=\frac{1+x}{1+x^3}\) в точке \(x=-1\).`,
        hints: [
          String.raw`Разложите знаменатель по формуле суммы кубов: \(1+x^3=(1+x)(x^2-x+1)\).`,
          String.raw`Сократите общий множитель в проколотой окрестности точки \(-1\), а затем найдите предел.`
        ],
        ans: String.raw`В точке \(x=-1\) устранимый разрыв; предел равен \(\dfrac13\).`,
        sol: String.raw`При \(x\ne-1\): \[\frac{1+x}{1+x^3}=\frac{1+x}{(1+x)(x^2-x+1)}=\frac1{x^2-x+1}.\]\Поэтому \[\lim_{x\to-1}\frac{1+x}{1+x^3}=\frac1{1+1+1}=\frac13.\]Исходная функция не определена при \(x=-1\), но её можно сделать непрерывной, задав \(f(-1)=1/3\).`,
        checkTitle: 'Проверка продолжением',
        chk: String.raw`Функция \(1/(x^2-x+1)\) непрерывна в \(-1\), поскольку знаменатель там равен \(3\ne0\). Подстановка значения \(1/3\) устраняет разрыв.`,
        cards: ['lim-c0090', 'lim-c0092'], src: 'Демидович, № 688'
      },
      {
        id: 'lim-task-dem-729', dn: '729', block: 'continuity',
        stem: String.raw`Исследуйте непрерывность функции на отрезке \([0,2]\):\[f(x)=\begin{cases}2x,&0\le x\le1,\\2-x,&1\lt x\le2.\end{cases}\]`,
        hints: [
          String.raw`На каждом из промежутков формула задаёт непрерывную функцию. Проверьте точку склейки \(x=1\).`,
          String.raw`Сравните \(f(1)\), левый предел и правый предел.`
        ],
        ans: String.raw`Единственная точка разрыва — \(x=1\). Левый предел равен \(2\), правый — \(1\); разрыв первого рода (скачок). На концах отрезка функция непрерывна относительно области определения.`,
        sol: String.raw`При \(x\to1-0\): \[\lim_{x\to1-0}f(x)=\lim_{x\to1-0}2x=2=f(1).\]При \(x\to1+0\): \[\lim_{x\to1+0}f(x)=\lim_{x\to1+0}(2-x)=1.\]Односторонние пределы конечны, но не равны, значит в \(x=1\) разрыв первого рода со скачком \(1-2=-1\) (величина скачка по модулю равна \(1\)). На остальных точках каждой ветви функция непрерывна.`,
        checkTitle: 'Проверка в точке склейки',
        chk: String.raw`Значение функции в точке \(1\) равно \(2\), но правый предел равен \(1\). Совпадение значения с левым пределом не компенсирует несовпадение односторонних пределов.`,
        cards: ['lim-c0088', 'lim-c0089', 'lim-c0090', 'lim-c0091'], src: 'Демидович, № 729'
      },
      {
        id: 'lim-task-dem-730', dn: '730', block: 'continuity',
        stem: String.raw`При каком значении параметра \(a\) функция\[f(x)=\begin{cases}e^x,&x\lt 0,\\a+x,&x\ge0\end{cases}\]будет непрерывна на всей числовой прямой?`,
        hints: [
          String.raw`Обе ветви непрерывны на своих промежутках. Достаточно проверить точку \(x=0\).`,
          String.raw`Левый предел при \(x\to0-0\) равен \(1\), а значение функции в нуле равно \(a\).`
        ],
        ans: String.raw`\(\displaystyle a=1\).`,
        sol: String.raw`\[\lim_{x\to0-0}e^x=e^0=1.\]\При \(x\ge0\) имеем \(f(0)=a\), а правый предел также равен \(a\). Для непрерывности необходимо и достаточно, чтобы \(a=1\). Тогда обе односторонние границы и значение функции в нуле равны единице.`,
        checkTitle: 'Проверка односторонних пределов',
        chk: String.raw`При \(a=1\): левый предел, правый предел и значение функции в нуле равны \(1\). При \(a\ne1\) левый предел не совпадает с правым.`,
        cards: ['lim-c0088', 'lim-c0089'], src: 'Демидович, № 730'
      },
      {
        id: 'lim-task-dem-738', dn: '738', block: 'continuity',
        stem: String.raw`Функция \(f(x)=\dfrac{1-\cos x}{x^2}\) определена при \(x\ne0\). Какое значение нужно задать в точке \(x=0\), чтобы функция стала непрерывной в нуле?`,
        hints: [
          String.raw`Найдите предел \(\lim_{x\to0}(1-\cos x)/x^2\).`,
          String.raw`Используйте тождество \(1-\cos x=2\sin^2(x/2)\).`
        ],
        ans: String.raw`Нужно положить \(f(0)=\dfrac12\).`,
        sol: String.raw`\[\frac{1-\cos x}{x^2}=\frac{2\sin^2(x/2)}{x^2}=\frac12\left(\frac{\sin(x/2)}{x/2}\right)^2.\]\По первому замечательному пределу \[\lim_{x\to0}\frac{1-\cos x}{x^2}=\frac12.\]Чтобы обеспечить непрерывность, задаём \(f(0)=1/2\).`,
        checkTitle: 'Проверка определения непрерывности',
        chk: String.raw`Полученный предел конечен и равен \(1/2\). Значение функции в нуле должно совпадать с этим пределом.`,
        cards: ['lim-c0070', 'lim-c0072', 'lim-c0082', 'lim-c0092'], src: 'Демидович, № 738'
      }
    ]
  };
}(window));
