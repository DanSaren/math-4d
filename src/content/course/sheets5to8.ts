import { r } from '../tex.ts';
import type { CourseProblem } from '../types.ts';

export const sheets5to8: CourseProblem[] = [
  {
    id: '5-1',
    sheet: 5,
    number: '1',
    title: 'Properties of the Laplace transform',
    topic: 'laplace',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: 'Show that the transform is linear.',
        steps: [
          {
            text: r`$\int_0^\infty(af+bg)e^{-st}dt = a\int_0^\infty fe^{-st}dt+b\int_0^\infty ge^{-st}dt$, because integration is linear.`,
          },
        ],
        answer: r`$\mathcal L(af+bg) = a\mathcal L(f)+b\mathcal L(g)$`,
      },
      {
        label: 'b',
        ask: r`Show that $\mathcal L(f') = s\mathcal L(f)-f(0)$.`,
        steps: [
          {
            text: r`Integrate by parts: $\int_0^\infty f'e^{-st}dt = \big[fe^{-st}\big]_0^\infty+s\int_0^\infty fe^{-st}dt$.`,
            visual: { id: 'laplace', props: { fn: 'sin', s: 1 } },
          },
          { text: r`The boundary term is $0-f(0)$, since $f$ grows slower than $e^{st}$.` },
        ],
        answer: r`$\mathcal L(f') = s\mathcal L(f)-f(0)$`,
      },
      {
        label: 'c',
        ask: r`Show that $\mathcal L(f^{(n)}) = s^n\mathcal L(f)-\sum_{i=0}^{n-1}s^{n-i-1}f^{(i)}(0)$.`,
        steps: [
          { text: 'Induction. Part (b) is the case $n = 1$.' },
          { text: r`Use (b) on $f^{(k)}$: $\mathcal L(f^{(k+1)}) = s\mathcal L(f^{(k)})-f^{(k)}(0)$, and insert the formula for $k$.` },
        ],
        answer: r`For $n=2$: $\mathcal L(f'') = s^2\mathcal L(f)-sf(0)-f'(0)$`,
      },
      {
        label: 'd',
        ask: r`Show that $\mathcal L(e^{ct}f) = F(s-c)$.`,
        steps: [{ text: r`$\int_0^\infty e^{ct}f(t)e^{-st}dt = \int_0^\infty f(t)e^{-(s-c)t}dt$, which is $F$ evaluated at $s-c$.` }],
        answer: r`$\mathcal L(e^{ct}f)(s) = F(s-c)$`,
      },
      {
        label: 'e',
        ask: r`Show that $\mathcal L(tf) = -F'(s)$.`,
        steps: [{ text: r`$\frac{d}{ds}\int_0^\infty fe^{-st}dt = \int_0^\infty f\,\partial_se^{-st}dt = -\int_0^\infty tfe^{-st}dt$.` }],
        answer: r`$\mathcal L(tf) = -\dfrac{d}{ds}\mathcal L(f)$`,
      },
    ],
  },
  {
    id: '5-2',
    sheet: 5,
    number: '2',
    title: 'Laplace transforms',
    topic: 'laplace',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`$f(t) = 5-3t+2t^3-t^5$`,
        steps: [{ text: r`$\mathcal L(t^n) = \frac{n!}{s^{n+1}}$, with $3! = 6$ and $5! = 120$.` }],
        answer: r`$\dfrac5s-\dfrac3{s^2}+\dfrac{12}{s^4}-\dfrac{120}{s^6}$`,
      },
      {
        label: 'b',
        ask: r`$f(t) = \sin(4t)e^{3t}$`,
        steps: [{ text: r`$\mathcal L(\sin4t) = \dfrac4{s^2+16}$.` }, { text: r`The factor $e^{3t}$ replaces $s$ by $s-3$.` }],
        answer: r`$\dfrac4{(s-3)^2+16} = \dfrac4{s^2-6s+25}$`,
        correction: {
          sheet: r`$\dfrac1{s^2-6s+10}$`,
          correct: r`$\dfrac4{s^2-6s+25}$`,
          why: r`The solution sheet transforms $e^{3t}\sin t$, but the problem says $\sin4t$.`,
        },
      },
      {
        label: 'c',
        ask: r`$f(t) = \dfrac{d^{25}}{dt^{25}}\big(e^{-3t}t^{25}\big)$`,
        steps: [
          {
            text: r`Use the rule for the 25th derivative. All the initial values are 0, because every derivative up to order 24 still contains a factor $t$.`,
          },
          { text: r`$\mathcal L(e^{-3t}t^{25}) = \dfrac{25!}{(s+3)^{26}}$.` },
        ],
        answer: r`$\dfrac{25!\,s^{25}}{(s+3)^{26}}$`,
      },
      {
        label: 'd',
        ask: r`$f(t) = te^{-t}\cos t\,(\sinh(-t)+\cosh t)$`,
        steps: [
          { text: r`$\cosh t-\sinh t = e^{-t}$, so $f(t) = te^{-2t}\cos t$.` },
          { text: r`$\mathcal L(e^{-2t}\cos t) = \dfrac{s+2}{(s+2)^2+1}$.` },
          { text: r`Multiplication by $t$ gives minus the derivative: $\dfrac{(s+2)^2-1}{\big((s+2)^2+1\big)^2}$.` },
        ],
        answer: r`$\dfrac{s^2+4s+3}{(s^2+4s+5)^2}$`,
      },
    ],
  },
  {
    id: '5-3',
    sheet: 5,
    number: '3',
    title: 'Inverse Laplace transforms',
    topic: 'laplace',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`$F = \dfrac1{2s}+\dfrac3{5s^4}-\dfrac8{7s^6}$`,
        steps: [
          { text: r`$\mathcal L^{-1}\big(1/s^{n+1}\big) = t^n/n!$, so $\frac35\cdot\frac{t^3}6$ and $\frac87\cdot\frac{t^5}{120}$.` },
        ],
        answer: r`$\frac12+\frac{t^3}{10}-\frac{t^5}{105}$`,
      },
      {
        label: 'b, c',
        ask: r`$F = \dfrac s{s^2+a^2}$ and $F = \dfrac a{s^2-b^2}$`,
        steps: [{ text: r`The first is directly in the table. For the second, write $\frac ab\cdot\frac b{s^2-b^2}$ with $b\ne0$.` }],
        answer: r`$\cos(at)$ and $\frac ab\sinh(bt)$`,
      },
      {
        label: 'd',
        ask: r`$F = \dfrac{5s^2+24s+32}{(s+2)^2(s^2-16)}$`,
        steps: [
          { text: r`Split: $\dfrac A{s+2}+\dfrac B{(s+2)^2}+\dfrac C{s-4}+\dfrac D{s+4}$.` },
          {
            text: r`$B$ at $s=-2$: $\dfrac{4}{4-16} = -\dfrac13$. $\ C$ at $s=4$: $\dfrac{208}{36\cdot8} = \dfrac{13}{18}$. $\ D$ at $s=-4$: $\dfrac{16}{4\cdot(-8)} = -\dfrac12$.`,
          },
          { text: r`The $s^3$ terms must cancel: $A+C+D = 0$, so $A = -\dfrac29$.`, why: 'This is quicker than inserting $s = 0$.' },
        ],
        answer: r`$f(t) = -\left(\frac29+\frac t3\right)e^{-2t}+\frac{13}{18}e^{4t}-\frac12e^{-4t}$`,
      },
    ],
  },
  {
    id: '5-4',
    sheet: 5,
    number: '4',
    title: 'ODEs with the Laplace transform',
    topic: 'laplace',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`$2y''+y'-y = 0,\quad y(0) = 0,\ y'(0) = 1$`,
        steps: [
          {
            text: r`Transform: $(2s^2+s-1)Y = 2$.`,
            why: r`Remember the factor 2: $2\mathcal L(y'') = 2(s^2Y-sy(0)-y'(0))$ contributes $2y'(0) = 2$.`,
          },
          { text: r`$Y = \dfrac2{2(s-\frac12)(s+1)} = \dfrac1{(s-\frac12)(s+1)}$.` },
          { text: r`Cover-up: $\dfrac{2/3}{s-1/2}-\dfrac{2/3}{s+1}$.` },
        ],
        answer: r`$y(t) = \frac23\big(e^{t/2}-e^{-t}\big)$`,
        correction: {
          sheet: r`$y = \frac13e^{t/2}-\frac13e^{-t}$`,
          correct: r`$y = \frac23e^{t/2}-\frac23e^{-t}$`,
          why: r`Test the initial value: the sheet's answer has $y'(0) = \frac13\left(\frac12+1\right) = \frac12$, not 1. A factor 2 was lost when $2\mathcal L(y'')$ was written out.`,
        },
      },
      {
        label: 'b',
        ask: r`$y'''+y' = 1,\quad y(0) = 1,\ y'(0) = -1,\ y''(0) = -1$`,
        steps: [
          { text: r`Transform: $(s^3+s)Y-s^2+s+1-1 = \dfrac1s$.` },
          { text: r`$Y = \dfrac{s^3-s^2+1}{s^2(s^2+1)}$.` },
          { text: r`Split: $\dfrac1{s^2}+\dfrac s{s^2+1}-\dfrac2{s^2+1}$.` },
        ],
        answer: r`$y(t) = t+\cos t-2\sin t$`,
      },
      {
        label: 'c',
        ask: r`$y''-10y'+9y = 5t,\quad y(0) = -1,\ y'(0) = 2$`,
        steps: [
          { text: r`Transform: $(s^2-10s+9)Y+s-12 = \dfrac5{s^2}$.` },
          { text: r`$Y = \dfrac{-s^3+12s^2+5}{s^2(s-1)(s-9)}$.` },
          {
            text: r`Cover-up: $\frac59$ for $\frac1{s^2}$, $-2$ for $\frac1{s-1}$ and $\frac{31}{81}$ for $\frac1{s-9}$. The $\frac1s$ coefficient follows from $y(0) = -1$: $A = -1+2-\frac{31}{81} = \frac{50}{81}$.`,
          },
        ],
        answer: r`$y(t) = \frac{50}{81}+\frac59t-2e^t+\frac{31}{81}e^{9t}$`,
      },
    ],
  },
  {
    id: '5-6',
    sheet: 5,
    number: 'Optional 2',
    title: 'More inverse transforms',
    topic: 'laplace',
    status: 'optional',
    parts: [
      {
        label: 'a',
        ask: r`$F = \dfrac s{(s^2+1)^2}$`,
        steps: [{ text: r`$\dfrac{d}{ds}\dfrac1{s^2+1} = -\dfrac{2s}{(s^2+1)^2}$, so $F = -\frac12G'$ with $G = \mathcal L(\sin t)$.` }],
        answer: r`$\frac12t\sin t$`,
      },
      {
        label: 'b',
        ask: r`$F = \ln\dfrac{s+2}{s-2}$`,
        steps: [{ text: r`$F' = \dfrac1{s+2}-\dfrac1{s-2}$, so $tf(t) = e^{2t}-e^{-2t}$.` }],
        answer: r`$f(t) = \dfrac{2\sinh2t}t$`,
      },
      {
        label: 'c',
        ask: r`$F = \dfrac{e^{-2s}}{s^2+4}$`,
        steps: [{ text: r`$\mathcal L^{-1}\frac1{s^2+4} = \frac12\sin2t$, delayed by 2.` }],
        answer: r`$\frac12u(t-2)\sin(2(t-2))$`,
      },
    ],
  },
  {
    id: '6-1',
    sheet: 6,
    number: '1',
    title: 'Piecewise forcing',
    topic: 'laplace',
    status: '4N',
    parts: [
      {
        label: 'a',
        ask: r`$y''+4y = g(t)$, $y(0) = 1$, $y'(0) = 0$, where $g = \sin t$ for $0\le t<\pi$ and 0 afterwards.`,
        steps: [
          { text: r`$g(t) = \sin t+u(t-\pi)\sin(t-\pi)$, because $\sin(t-\pi) = -\sin t$ cancels the first term.` },
          { text: r`$Y = \dfrac s{s^2+4}+\dfrac{1+e^{-\pi s}}{(s^2+1)(s^2+4)}$.` },
          {
            text: r`$\dfrac1{(s^2+1)(s^2+4)} = \dfrac13\left(\dfrac1{s^2+1}-\dfrac1{s^2+4}\right)$ has the inverse $\frac13\left(\sin t-\frac12\sin2t\right)$.`,
          },
        ],
        answer: r`$y = \cos2t+\frac13\sin t-\frac16\sin2t$ for $t<\pi$, and $y = \cos2t-\frac13\sin2t$ for $t\ge\pi$`,
      },
      {
        label: 'b',
        ask: r`$y''+2y'+5y = g(t)$, starting at rest, with $g = 3$ for $1\le t<3$ and 0 otherwise.`,
        steps: [
          {
            text: r`$g = 3\big(u(t-1)-u(t-3)\big)$, so $Y = \dfrac{3(e^{-s}-e^{-3s})}{s(s^2+2s+5)}$.`,
            visual: { id: 'forcing', props: { kind: 'pulse', at: 1, damping: 1 } },
          },
          { text: r`$q(t) = \mathcal L^{-1}\dfrac3{s\big((s+1)^2+4\big)} = \frac3{10}\big(2-e^{-t}(2\cos2t+\sin2t)\big)$.` },
        ],
        answer: r`$y(t) = u(t-1)q(t-1)-u(t-3)q(t-3)$`,
      },
    ],
  },
  {
    id: '6-2',
    sheet: 6,
    number: '2',
    title: 'Dirac delta and systems',
    topic: 'laplace',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`$y''+4y = \delta(t-\pi)$, $y(0) = 0$, $y'(0) = 1$. What does the solution mean physically?`,
        steps: [
          {
            text: r`$(s^2+4)Y-1 = e^{-\pi s}$, so $Y = \dfrac{1+e^{-\pi s}}{s^2+4}$.`,
            visual: { id: 'forcing', props: { kind: 'impulse', at: Math.PI, damping: 0 } },
          },
          { text: r`$y = \frac12\sin2t+\frac12u(t-\pi)\sin(2(t-\pi))$, and $\sin(2(t-\pi)) = \sin2t$.` },
        ],
        answer: r`$y = \frac12\sin2t$ for $t<\pi$ and $y = \sin2t$ for $t\ge\pi$. The impulse adds 1 to the velocity, exactly in phase, and doubles the amplitude.`,
      },
      {
        label: 'b',
        ask: r`Solve $y_1' = -2y_1+y_2+\delta(t-2)$, $y_2' = 3y_1-4y_2$ with $y_1(0) = 1$, $y_2(0) = 0$.`,
        steps: [
          { text: r`$(s+2)Y_1-Y_2 = 1+e^{-2s}$ and $-3Y_1+(s+4)Y_2 = 0$.` },
          { text: r`The determinant is $(s+2)(s+4)-3 = (s+1)(s+5)$.` },
          { text: r`$Y_1 = \dfrac{(s+4)(1+e^{-2s})}{(s+1)(s+5)}$ and $Y_2 = \dfrac{3(1+e^{-2s})}{(s+1)(s+5)}$.` },
          { text: r`Without the delay: $g_1 = \frac34e^{-t}+\frac14e^{-5t}$ and $g_2 = \frac34e^{-t}-\frac34e^{-5t}$.` },
        ],
        answer: r`$y_i(t) = g_i(t)+u(t-2)\,g_i(t-2)$ for $i = 1,2$`,
      },
    ],
  },
  {
    id: '6-3',
    sheet: 6,
    number: '3',
    title: 'Numerical differentiation',
    topic: 'quadrature',
    status: 'core',
    intro: r`$u'(x)\approx\dfrac{-3u(x)+4u(x+h)-u(x+2h)}{2h}$`,
    parts: [
      {
        label: 'a',
        ask: r`Find the error term $e(h)$ and the order.`,
        steps: [
          { text: r`$4u(x+h) = 4u+4hu'+2h^2u''+\frac23h^3u'''+\dots$ and $u(x+2h) = u+2hu'+2h^2u''+\frac43h^3u'''+\dots$` },
          { text: r`Combined: $-3u+4u(x+h)-u(x+2h) = 2hu'-\frac23h^3u'''+\dots$`, why: r`Both the $u$ and the $h^2u''$ terms cancel.` },
          { text: r`Divide by $2h$ and solve for $u'$.` },
        ],
        answer: r`$e(h) = \frac13h^2u'''(x)+O(h^3)$, so the order is 2`,
      },
      {
        label: 'b',
        ask: r`Use it for $u = e^x\sin x$ at $x = 0.5$ with $h = 0.05$.`,
        steps: [
          { text: r`$u(0.5) = 0.79043908,\ u(0.55) = 0.90594922,\ u(0.6) = 1.02884567$.` },
          { text: r`The formula gives $2.2363395$. The exact value is $e^{0.5}(\sin0.5+\cos0.5) = 2.2373281$.` },
        ],
        answer: r`The error is $9.89\cdot10^{-4}$.`,
      },
    ],
  },
  {
    id: '6-4',
    sheet: 6,
    number: '4',
    title: 'Convolution and integral equations',
    topic: 'laplace',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`Invert $F = \dfrac6{(s-2)(s^2+9)}$ with the convolution theorem.`,
        steps: [
          {
            text: r`$F = 6\cdot\dfrac1{s-2}\cdot\dfrac1{s^2+9}$, with inverses $e^{2t}$ and $\frac13\sin3t$.`,
            visual: { id: 'convolution', props: { pair: 'exp', at: 2 } },
          },
          { text: r`$f = 2e^{2t}\displaystyle\int_0^te^{-2\tau}\sin3\tau\,d\tau = 2e^{2t}\cdot\frac{3-e^{-2t}(2\sin3t+3\cos3t)}{13}$.` },
          { text: r`Check: $\dfrac6{13(s-2)}-\dfrac{6s+12}{13(s^2+9)}$ gives the same.` },
        ],
        answer: r`$f(t) = \frac6{13}e^{2t}-\frac6{13}\cos3t-\frac4{13}\sin3t$`,
      },
      {
        label: 'b',
        ask: r`Solve $y(t) = t^2+\displaystyle\int_0^ty(\tau)e^{2(t-\tau)}d\tau$.`,
        steps: [
          { text: r`The integral is $y*e^{2t}$, so $Y = \dfrac2{s^3}+\dfrac Y{s-2}$.` },
          { text: r`$Y\cdot\dfrac{s-3}{s-2} = \dfrac2{s^3}$ gives $Y = \dfrac{2(s-2)}{s^3(s-3)}$.` },
          { text: r`Split: $-\dfrac2{27s}-\dfrac2{9s^2}+\dfrac4{3s^3}+\dfrac2{27(s-3)}$.` },
        ],
        answer: r`$y(t) = -\frac2{27}-\frac29t+\frac23t^2+\frac2{27}e^{3t}$`,
      },
    ],
  },
  {
    id: '7-1',
    sheet: 7,
    number: '1',
    title: 'Heun’s third-order method in Python',
    topic: 'odes',
    status: 'programming',
    parts: [
      {
        label: 'b',
        ask: r`Check the order numerically on $y' = -y+t$, $y(0) = 1$, at $t = 1$.`,
        steps: [
          {
            text: r`Halve $h$ and watch the error: $h = 0.1$: $3.32\cdot10^{-5}$, $h = 0.05$: $3.99\cdot10^{-6}$, $h = 0.025$: $4.89\cdot10^{-7}$.`,
          },
          { text: r`Each halving divides the error by about $8 = 2^3$.` },
        ],
        answer: r`$p = 3$`,
        correction: {
          sheet: r`error $2.31\cdot10^{-3}$ for $h = 0.1$`,
          correct: r`error $3.32\cdot10^{-5}$ for $h = 0.1$`,
          why: 'The table in the sheet is about 70 times too large. The conclusion about the order is right.',
        },
      },
    ],
  },
  {
    id: '7-2',
    sheet: 7,
    number: '2',
    title: 'Reading a Runge–Kutta code',
    topic: 'odes',
    status: 'programming',
    intro: r`The code uses $k_1 = f(t_n,y_n)$, $k_2 = f(t_n+\frac h2,y_n+\frac h2k_1)$, $k_3 = f(t_n+h,y_n-hk_1+2hk_2)$ and $y_{n+1} = y_n+\frac h6(k_1+4k_2+k_3)$ for $f = -2ty$, $y(0) = 1$, on $[0,1]$ with $N = 5$.`,
    parts: [
      {
        label: 'a',
        ask: 'Which bugs are there?',
        steps: [
          { text: r`\`t[0] = a\` uses a name that does not exist. It should be \`t0\`.` },
          { text: r`\`h\` is never defined. Add \`h = (tend - t0) / N\`.` },
        ],
        answer: 'Two bugs stop the program. With these fixed, the printed code is correct.',
        correction: {
          sheet: r`a third bug in the line for $k_3$`,
          correct: r`the line for $k_3$ is right as printed`,
          why: r`The sheet's replacement $y_n+h(2k_2-k_1)$ is the same expression as the printed one. The problem text promises a third bug, but it is not in the printed code.`,
        },
      },
      {
        label: 'c',
        ask: 'Which method is it? Find the Butcher tableau and the order.',
        steps: [
          {
            text: r`$$\begin{array}{c|ccc}0&&&\\\frac12&\frac12&&\\1&-1&2&\\\hline&\frac16&\frac46&\frac16\end{array}$$`,
            visual: { id: 'stages', props: { method: 'kutta3', stage: 3 } },
          },
          {
            text: r`$\sum b_i = 1$, $\sum b_ic_i = \frac26+\frac16 = \frac12$, $\sum b_ic_i^2 = \frac16+\frac16 = \frac13$ and $\sum b_ia_{ij}c_j = \frac16\cdot2\cdot\frac12 = \frac16$.`,
          },
        ],
        answer: r`Kutta's third-order method, $p = 3$`,
      },
      {
        label: 'd',
        ask: r`Compute $y_1$ by hand ($h = 0.2$).`,
        steps: [
          { text: r`$k_1 = f(0,1) = 0$, $\ k_2 = f(0.1,1) = -0.2$, $\ k_3 = f(0.2,\,1-0+0.4\cdot(-0.2)) = f(0.2,0.92) = -0.368$.` },
          { text: r`$y_1 = 1+\frac{0.2}6(0-0.8-0.368)$.` },
        ],
        answer: r`$y_0 = 1,\ y_1\approx0.961067$`,
      },
    ],
  },
  {
    id: '7-3',
    sheet: 7,
    number: '3',
    title: 'Lipschitz continuity',
    topic: 'odes',
    status: 'core',
    intro: r`Are these Lipschitz continuous for all $t,y\in\mathbb R$?`,
    parts: [
      {
        label: 'a',
        ask: r`$f(t,y) = \dfrac{y^2}{1+t^2}$`,
        steps: [{ text: r`$|f(t,y_1)-f(t,y_2)| = \dfrac{|y_1+y_2|}{1+t^2}|y_1-y_2|$.` }, { text: r`The factor $|y_1+y_2|$ is unbounded.` }],
        answer: 'No. It is only locally Lipschitz.',
      },
      {
        label: 'b',
        ask: r`$f(t,y) = e^{-t}\sin y$`,
        steps: [
          { text: r`$|\partial_yf| = e^{-t}|\cos y|\le e^{-t}$.` },
          { text: r`For $t\ge0$ this is at most 1. But $e^{-t}\to\infty$ when $t\to-\infty$.` },
        ],
        answer: r`Not for all $t\in\mathbb R$. For $t\ge0$ it is, with $L = 1$.`,
      },
    ],
  },
  {
    id: '7-4',
    sheet: 7,
    number: '4',
    title: 'Pendulum',
    topic: 'odes',
    status: 'core',
    intro: r`$\theta''+\frac gL\sin\theta = 0$, $\theta(0) = \frac\pi4$, $\theta'(0) = 0$, with $g = 9.81$ and $L = 1$.`,
    parts: [
      {
        label: 'a',
        ask: 'Write it as a first-order system.',
        steps: [{ text: r`Let $y_1 = \theta$ and $y_2 = \theta'$.` }],
        answer: r`$y_1' = y_2,\quad y_2' = -9.81\sin y_1$`,
      },
      {
        label: 'b',
        ask: r`Do one step of Heun's method with $h = 0.1$.`,
        steps: [
          { text: r`$k_1 = (0,\ -9.81\sin\frac\pi4) = (0,\ -6.93672)$.` },
          { text: r`Predictor: $\tilde y = (0.785398,\ -0.693672)$.` },
          {
            text: r`$k_2 = (-0.693672,\ -6.93672)$.`,
            why: r`The angle has not changed in the predictor, so the second component is the same as in $k_1$.`,
          },
          { text: r`$y_1 = y_0+0.05(k_1+k_2)$.` },
        ],
        answer: r`$\theta(0.1)\approx0.750715,\ \theta'(0.1)\approx-0.693672$`,
      },
      {
        label: 'c, d',
        ask: r`Compare Euler and Heun on $[0,5]$. How well is the energy $E = \frac12\theta'^2+g(1-\cos\theta)$ conserved?`,
        steps: [
          { text: r`The exact energy is $E_0 = 9.81(1-\frac{\sqrt2}2)\approx2.8733$.`, visual: { id: 'pendulum', props: { h: 0.05 } } },
          { text: r`Largest error for Euler: $27.3$ ($h = 0.1$), $1.56$ ($h = 0.01$), $0.131$ ($h = 0.001$). It falls like $h$.` },
          { text: r`Largest error for Heun: $0.30$, $2.9\cdot10^{-4}$, $6.6\cdot10^{-7}$.` },
        ],
        answer: 'Euler steadily adds energy, and with $h = 0.1$ the pendulum even swings all the way around. Heun is far better.',
        correction: {
          sheet: r`Euler errors $0.48,\ 0.041,\ 0.0040$`,
          correct: r`Euler errors $27.3,\ 1.56,\ 0.131$`,
          why: 'Running the code in the sheet does not give the numbers in its table. The conclusion is the same, but the drift is much larger.',
        },
      },
    ],
  },
  {
    id: '7-5',
    sheet: 7,
    number: '5',
    title: 'Three methods with equal work',
    topic: 'odes',
    status: 'optional',
    intro: r`$y' = -2ty^2$, $y(0) = 1$. Each method uses 4 function evaluations to reach $t = 0.4$.`,
    parts: [
      {
        label: 'a',
        ask: 'Find the exact solution.',
        steps: [{ text: r`Separate: $-\frac{dy}{y^2} = 2t\,dt$, so $\frac1y = t^2+1$.` }],
        answer: r`$y = \dfrac1{1+t^2},\quad y(0.4) = 0.862069$`,
      },
      {
        label: 'b, c, d',
        ask: r`Euler with $h = 0.1$, Heun with $h = 0.2$, RK4 with $h = 0.4$. Which is best?`,
        steps: [
          { text: r`Euler: $1,\ 1,\ 0.98,\ 0.941584,\ 0.888389$. Error $2.6\cdot10^{-2}$.`, visual: { id: 'methods', props: { h: 0.2 } } },
          { text: r`Heun: $1,\ 0.96,\ 0.860298$. Error $1.8\cdot10^{-3}$.` },
          { text: r`RK4: $k_1 = 0$, $k_2 = -0.4$, $k_3 = -0.338560$, $k_4 = -0.597993$, so $y_1 = 0.861659$. Error $4.1\cdot10^{-4}$.` },
        ],
        answer: 'RK4 is best for the same amount of work.',
      },
    ],
  },
  {
    id: '7-6',
    sheet: 7,
    number: '6',
    title: 'Newton’s method for a system',
    topic: 'roots',
    status: 'optional',
    parts: [
      {
        label: 'a',
        ask: r`Find the exact roots of $\alpha x-\beta xy = 0$, $\delta xy-\gamma y = 0$.`,
        steps: [{ text: r`Factor: $x(\alpha-\beta y) = 0$ and $y(\delta x-\gamma) = 0$.` }],
        answer: r`$(0,0)$ and $\left(\frac\gamma\delta,\frac\alpha\beta\right)$`,
      },
      {
        label: 'b',
        ask: r`With $\alpha = 2,\beta = 1,\gamma = 3,\delta = 1$, do the first Newton step from $(1,1)$.`,
        steps: [
          { text: r`$F = (1,-2)$ and $J = \begin{pmatrix}1&-1\\1&-2\end{pmatrix}$.` },
          { text: r`$J\Delta = -F = (-1,2)$ gives $\Delta = (-4,-3)$.` },
        ],
        answer: r`$(x_1,y_1) = (-3,-2)$. The iteration continues to $(0,0)$.`,
      },
    ],
  },
  {
    id: '8-1',
    sheet: 8,
    number: '1',
    title: 'Ralston’s method',
    topic: 'odes',
    status: 'core',
    intro: r`$$\begin{array}{c|ccc}0&&&\\\frac12&\frac12&&\\\frac34&0&\frac34&\\\hline&\frac29&\frac13&\frac49\end{array}$$`,
    parts: [
      {
        label: 'a',
        ask: 'Determine the order.',
        steps: [
          { text: r`$\sum b_i = \frac29+\frac39+\frac49 = 1$ ✓` },
          { text: r`$\sum b_ic_i = \frac16+\frac13 = \frac12$ ✓` },
          {
            text: r`$\sum b_ic_i^2 = \frac1{12}+\frac14 = \frac13$ ✓ and $\sum b_ia_{ij}c_j = \frac49\cdot\frac34\cdot\frac12 = \frac16$ ✓`,
          },
          { text: 'Three stages cannot give order 4.' },
        ],
        answer: r`$p = 3$`,
      },
      {
        label: 'b',
        ask: r`Do one step for $y' = t^3e^{-y/2}$, $y(0) = 0$, $h = 0.48$.`,
        steps: [
          { text: r`$k_1 = f(0,0) = 0$.`, visual: { id: 'stages', props: { method: 'ralston3', stage: 1 } } },
          { text: r`$k_2 = f(0.24,0) = 0.013824$.`, visual: { id: 'stages', props: { method: 'ralston3', stage: 2 } } },
          { text: r`$k_3 = f(0.36,\ 0.36\cdot0.013824) = 0.046540$.`, visual: { id: 'stages', props: { method: 'ralston3', stage: 3 } } },
          { text: r`$y_1 = 0.48\left(\frac13k_2+\frac49k_3\right)$.`, visual: { id: 'stages', props: { method: 'ralston3', stage: 4 } } },
        ],
        answer: r`$y_1\approx0.012140$`,
      },
    ],
  },
  {
    id: '8-2',
    sheet: 8,
    number: '2',
    title: 'Adaptive step size',
    topic: 'odes',
    status: 'core',
    intro: r`A code uses the stages of Ralston's method, a fourth stage $k_4 = f\big(t+h,\ y+\frac h9(2k_1+3k_2+4k_3)\big)$, and $y_{n+1} = y_n+h\left(\frac7{24}k_1+\frac14k_2+\frac13k_3+\frac18k_4\right)$.`,
    parts: [
      {
        label: 'a',
        ask: 'Write the Butcher tableau.',
        steps: [{ text: r`Read the coefficients in front of each $k_j$, row by row.` }],
        answer: r`$$\begin{array}{c|cccc}0&&&&\\\frac12&\frac12&&&\\\frac34&0&\frac34&&\\1&\frac29&\frac13&\frac49&\\\hline&\frac7{24}&\frac14&\frac13&\frac18\end{array}$$`,
      },
      {
        label: 'b',
        ask: r`The loop is \`while t + h < T\` with $h = 0.25$ and $T = 2$. How many steps are taken?`,
        steps: [{ text: r`The test uses the time from the start of the **previous** step, so the step from 1.75 to 2.0 is also taken.` }],
        answer: '8 steps',
      },
      {
        label: 'c',
        ask: 'Determine the order.',
        steps: [
          { text: r`$\sum b_i = \frac{7+6+8+3}{24} = 1$ ✓` },
          { text: r`$\sum b_ic_i = \frac18+\frac14+\frac18 = \frac12$ ✓` },
          { text: r`$\sum b_ic_i^2 = \frac1{16}+\frac3{16}+\frac18 = \frac38\ne\frac13$ ✗` },
        ],
        answer: r`$p = 2$`,
        correction: {
          sheet: r`"the classical fourth-order Runge–Kutta method", $p = 4$`,
          correct: r`$p = 2$`,
          why: r`Four stages do not make it RK4. The third-order condition fails. This is the lower-order half of the Bogacki–Shampine pair (the method behind MATLAB's ode23), and a numerical test also shows order 2.`,
        },
      },
      {
        label: 'd',
        ask: r`Compute the first step for the problem in 8.1 ($h = 0.48$).`,
        steps: [
          {
            text: r`$k_1,k_2,k_3$ are the same as before. The point for $k_4$ is Ralston's result: $k_4 = f(0.48,\,0.012140) = 0.109923$.`,
            why: 'Reusing stages is the reason such pairs are cheap.',
          },
          { text: r`$y_1 = 0.48(0.003456+0.015513+0.013740)$.` },
        ],
        answer: r`$y_1\approx0.015701$`,
      },
      {
        label: 'e',
        ask: r`Estimate the error $\hat\epsilon_1$.`,
        steps: [{ text: r`It is the difference between the two results: $|0.012140-0.015701|$.` }],
        answer: r`$\hat\epsilon_1\approx0.00356$`,
      },
      {
        label: 'f',
        ask: r`With tolerance $0.001$ and $\gamma = 0.9$, is the step accepted? If not, find $h_{\text{new}}$.`,
        steps: [
          { text: r`$0.00356>0.001$, so the step is rejected.` },
          { text: r`The lowest order in the pair is $p = 2$, so the exponent is $\frac1{p+1} = \frac13$.` },
          { text: r`$h_{\text{new}} = 0.9\left(\frac{0.001}{0.00356}\right)^{1/3}\cdot0.48$.` },
        ],
        answer: r`$h_{\text{new}}\approx0.283$`,
        correction: {
          sheet: r`$h_{\text{new}}\approx0.314$ with $p = 3$`,
          correct: r`$h_{\text{new}}\approx0.283$ with $p = 2$`,
          why: r`This follows from the mistake in (c). The orders are 3 (Ralston) and 2 (the four-stage method), and the formula uses the lowest.`,
        },
      },
    ],
  },
  {
    id: '8-3',
    sheet: 8,
    number: '3',
    title: 'Stability of Ralston’s method',
    topic: 'odes',
    status: 'core',
    intro: r`Ralston's method is used on $y' = -6y$, $y(0) = 1$, which gives $y_{n+1} = R(h)y_n$.`,
    parts: [
      { label: 'a', ask: 'How many stages are there?', steps: [{ text: r`One for each row of the tableau: $k_1,k_2,k_3$.` }], answer: '3' },
      {
        label: 'b',
        ask: r`Find $R(h)$.`,
        steps: [
          { text: r`$k_1 = -6y_n$, $\ k_2 = -6(1-3h)y_n$, $\ k_3 = -6\big(1-\frac92h(1-3h)\big)y_n$.` },
          {
            text: r`Add them with weights $\frac29,\frac13,\frac49$.`,
            why: r`Check: with $z = -6h$ this must be $1+z+\frac{z^2}2+\frac{z^3}6$.`,
          },
        ],
        answer: r`$R(h) = 1-6h+18h^2-36h^3$`,
      },
      {
        label: 'c',
        ask: 'For which step sizes is it stable?',
        steps: [
          { text: r`$R'(h) = -6+36h-108h^2<0$ always, so $R$ decreases from $R(0) = 1$. We only need $R(h)\ge-1$.` },
          {
            text: r`Solve $36h^3-18h^2+6h-2 = 0$, or $z^3+3z^2+6z+12 = 0$ with $z = -6h$.`,
            visual: { id: 'stability', props: { method: 'ralston3', z: -2.5 } },
          },
          { text: r`This has no simple root. Newton's method gives $z = -2.5127$, so $h = 0.4188$.` },
        ],
        answer: r`Stable for $0<h\le0.4188$`,
        correction: {
          sheet: r`$0<h\le\frac13$, "using $h = 1/3$ as a root"`,
          correct: r`$0<h\le0.4188$`,
          why: r`$h = \frac13$ is not a root: $R(\frac13) = 1-2+2-\frac43 = -\frac13$, well inside $[-1,1]$.`,
        },
      },
    ],
  },
  {
    id: '8-5',
    sheet: 8,
    number: '5',
    title: 'Convergence of Euler, Taylor and Heun',
    topic: 'odes',
    status: 'programming',
    intro: r`$y' = -2ty$, $y(0) = 1$, with exact solution $e^{-t^2}$.`,
    parts: [
      {
        label: 'a, b',
        ask: r`Approximate $y(1)$ with $h = 0.1$.`,
        steps: [
          { text: r`Euler: $y_{n+1} = y_n(1-0.2t_n)$.` },
          { text: r`Taylor of order 2: $y'' = -2y+4t^2y$, so $y_{n+1} = y_n(1-2ht_n-h^2+2h^2t_n^2)$.` },
        ],
        answer: r`Euler $0.38171$, Taylor $0.36526$, Heun $0.36905$. Exact: $e^{-1} = 0.36788$.`,
        correction: {
          sheet: r`Euler gives $0.3487$, and both others give $0.3679$`,
          correct: r`Euler $0.38171$, Taylor $0.36526$, Heun $0.36905$`,
          why: r`$0.3487 = 0.9^{10}$ is Euler's method for $y' = -y$, a different equation.`,
        },
      },
      {
        label: 'c',
        ask: 'Show that the Taylor method has order 2.',
        steps: [
          { text: r`The first term that is left out is $\frac{h^3}6y'''$, so the local error is $O(h^3)$.` },
          { text: r`About $1/h$ steps are needed, so the global error is $O(h^2)$.` },
        ],
        answer: r`$p = 2$`,
      },
    ],
  },
  {
    id: '8-8',
    sheet: 8,
    number: '8',
    title: 'Stability of the midpoint method',
    topic: 'odes',
    status: 'optional',
    intro: r`$y_{n+1} = y_n+hf\big(t_n+\frac h2,\ y_n+\frac h2f(t_n,y_n)\big)$`,
    parts: [
      {
        label: 'a, b',
        ask: 'Find the Butcher tableau and the stability function.',
        steps: [
          { text: r`$c = (0,\frac12)$, $a_{21} = \frac12$ and $b = (0,1)$.` },
          { text: r`With $f = \lambda y$ and $z = h\lambda$: $y_{n+1} = y_n+z\left(1+\frac z2\right)y_n$.` },
        ],
        answer: r`$R(z) = 1+z+\frac{z^2}2$`,
      },
      {
        label: 'c, d',
        ask: r`Find the stability region, and the allowed $h$ for $\lambda = -20$.`,
        steps: [
          { text: r`$S = \{z\in\mathbb C:|1+z+\frac{z^2}2|\le1\}$.`, visual: { id: 'stability', props: { method: 'midpoint', z: -2 } } },
          { text: r`On the real axis: $z+\frac{z^2}2\le0$ gives $-2\le z\le0$.` },
        ],
        answer: r`$0<h\le0.1$`,
      },
    ],
  },
];
