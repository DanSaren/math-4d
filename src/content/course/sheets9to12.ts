import { r } from '../tex.ts';
import type { CourseProblem } from '../types.ts';

export const sheets9to12: CourseProblem[] = [
  {
    id: '9-1',
    sheet: 9,
    number: '1',
    title: 'Fourier series',
    topic: 'series',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`$f(x) = 1-x$ on $[-1,1]$, period 2`,
        steps: [
          {
            text: r`The constant 1 is even and $-x$ is odd. So $a_0 = 1$, $a_n = 0$, and only $-x$ contributes to $b_n$.`,
            visual: { id: 'fourier', props: { fn: 'ramp', N: 1 } },
          },
          {
            text: r`$b_n = -2\displaystyle\int_0^1x\sin(n\pi x)dx = -2\left[-\frac{x\cos n\pi x}{n\pi}+\frac{\sin n\pi x}{n^2\pi^2}\right]_0^1 = \frac{2\cos n\pi}{n\pi}$.`,
            visual: { id: 'fourier', props: { fn: 'ramp', N: 5 } },
          },
        ],
        answer: r`$f\sim1+\displaystyle\sum_{n=1}^\infty\frac{2(-1)^n}{n\pi}\sin(n\pi x)$`,
        correction: {
          sheet: r`$b_n = \dfrac{2(-1)^{n+1}}{n\pi}$`,
          correct: r`$b_n = \dfrac{2(-1)^n}{n\pi}$`,
          why: r`The sheet lost the minus sign in front of $x$. Its series belongs to $1+x$. Quick check: $f$ decreases through $x=0$, so $b_1$ must be negative.`,
        },
      },
      {
        label: 'b',
        ask: r`$f(x) = |\cos3\pi x|$`,
        steps: [
          {
            text: r`$|\cos u|$ repeats every $\pi$, so $3\pi T = \pi$ gives $T = \frac13$ and $L = \frac16$. The function is even, so $b_n = 0$.`,
          },
          { text: r`$a_0 = 6\displaystyle\int_0^{1/6}\cos3\pi x\,dx = \frac2\pi$.` },
          { text: r`$a_n = 12\displaystyle\int_0^{1/6}\cos(3\pi x)\cos(6n\pi x)dx$. Use $\cos A\cos B = \frac12(\cos(A+B)+\cos(A-B))$.` },
        ],
        answer: r`$f\sim\dfrac2\pi+\displaystyle\sum_{n=1}^\infty\frac{4(-1)^n}{\pi(1-4n^2)}\cos(6n\pi x)$`,
      },
      {
        label: 'c',
        ask: r`$f(x) = |\sin x|$`,
        steps: [
          {
            text: r`The period is $\pi$, so $L = \frac\pi2$. The function is even, so $b_n = 0$.`,
            visual: { id: 'fourier', props: { fn: 'abssin', N: 4 } },
          },
          { text: r`$a_0 = \dfrac2\pi$ and $a_n = \dfrac4\pi\displaystyle\int_0^{\pi/2}\sin x\cos2nx\,dx = -\frac4{\pi(4n^2-1)}$.` },
        ],
        answer: r`$f\sim\dfrac2\pi-\displaystyle\sum_{n=1}^\infty\frac4{\pi(4n^2-1)}\cos2nx$`,
      },
      {
        label: 'd',
        ask: r`$f(x) = x^2-x$ on $[-1,1]$, period 2`,
        steps: [
          {
            text: r`The even part $x^2$ gives $a_0 = \frac13$ and $a_n = \dfrac{4(-1)^n}{n^2\pi^2}$.`,
            visual: { id: 'fourier', props: { fn: 'parabola', N: 5 } },
          },
          { text: r`The odd part $-x$ gives $b_n = \dfrac{2(-1)^n}{n\pi}$, as in (a).` },
        ],
        answer: r`$f\sim\dfrac13+\displaystyle\sum_{n=1}^\infty\left(\frac{4(-1)^n}{n^2\pi^2}\cos n\pi x+\frac{2(-1)^n}{n\pi}\sin n\pi x\right)$`,
      },
    ],
  },
  {
    id: '9-2',
    sheet: 9,
    number: '2',
    title: 'Periodic functions',
    topic: 'series',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: 'True or false: every periodic function has a fundamental period.',
        steps: [
          { text: r`A constant function has every $p>0$ as a period, and there is no smallest positive number.` },
          {
            text: r`A less trivial example is the Dirichlet function (1 on $\mathbb Q$, 0 elsewhere). Every positive rational number is a period.`,
          },
        ],
        answer: 'False.',
      },
      {
        label: 'b',
        ask: r`Find the fundamental periods of $\cos(2x+3)$, $\pi\sin(\frac32\pi x)$ and $\cos\left(\frac\pi{m+1}x\right)+\sin\left(\frac\pi{n-1}x\right)$.`,
        steps: [
          { text: r`$\frac{2\pi}2 = \pi$ and $\frac{2\pi}{3\pi/2} = \frac43$.` },
          {
            text: r`In the last function the terms have periods $2|m+1|$ and $2|n-1|$. The sum repeats when both do, which is at their least common multiple.`,
          },
          { text: r`$\operatorname{lcm}(2a,2b) = 2\operatorname{lcm}(a,b)$.` },
        ],
        answer: r`$\pi,\quad\frac43,\quad2\operatorname{lcm}(|m+1|,|n-1|)$`,
        correction: {
          sheet: r`$2|m+1||n-1|$`,
          correct: r`$2\operatorname{lcm}(|m+1|,|n-1|)$`,
          why: r`The product is a period, but only the smallest one when the numbers have no common factor. Example: $|m+1| = 2$ and $|n-1| = 4$ give period 8, not 16.`,
        },
      },
    ],
  },
  {
    id: '9-3',
    sheet: 9,
    number: '3',
    title: 'Even and odd functions',
    topic: 'series',
    status: 'core',
    parts: [
      {
        label: 'a, b',
        ask: r`$f$ is odd and $g$ is even. Show that $fg$ is odd and $f^2$ is even.`,
        steps: [{ text: r`$f(-x)g(-x) = -f(x)g(x)$ and $(f(-x))^2 = (-f(x))^2 = f(x)^2$.` }],
        answer: 'Signs multiply like ordinary signs.',
      },
      {
        label: 'c',
        ask: r`$f$ is odd. Show that $\int_{-L}^Lf\,dx = 0$.`,
        steps: [
          {
            text: r`Substitute $u = -x$ in the left half: $\int_{-L}^0f(x)dx = \int_0^Lf(-u)du = -\int_0^Lf(u)du$.`,
            visual: { id: 'symmetry', props: { fn: 'odd' } },
          },
        ],
        answer: 'The two halves cancel.',
      },
      {
        label: 'd',
        ask: r`$f$ is odd and $g$ is even. Show that $f\circ g$ and $g\circ f$ are even.`,
        steps: [{ text: r`$f(g(-x)) = f(g(x))$ and $g(f(-x)) = g(-f(x)) = g(f(x))$.` }],
        answer: 'Both are even.',
      },
      {
        label: 'e',
        ask: r`$f$ is even. Show that $\int_{-L}^Lf\,dx = 2\int_0^Lf\,dx$.`,
        steps: [
          { text: r`The same substitution gives $\int_{-L}^0f(x)dx = \int_0^Lf(u)du$.`, visual: { id: 'symmetry', props: { fn: 'even' } } },
        ],
        answer: 'The two halves are equal.',
      },
    ],
  },
  {
    id: '9-4',
    sheet: 9,
    number: '4',
    title: 'Fourier series of piecewise functions',
    topic: 'series',
    status: 'core',
    intro: r`All functions have period $2\pi$.`,
    parts: [
      {
        label: 'a',
        ask: r`$f = x$ for $0\le x\le\frac\pi2$ and 0 elsewhere in $(-\pi,\pi]$`,
        steps: [
          { text: r`$a_0 = \frac1{2\pi}\int_0^{\pi/2}x\,dx = \frac\pi{16}$.`, visual: { id: 'fourier', props: { fn: 'quarter', N: 5 } } },
          {
            text: r`$a_n = \frac1\pi\left[\frac{x\sin nx}n+\frac{\cos nx}{n^2}\right]_0^{\pi/2}$ and $b_n = \frac1\pi\left[-\frac{x\cos nx}n+\frac{\sin nx}{n^2}\right]_0^{\pi/2}$.`,
          },
        ],
        answer: r`$a_n = \dfrac{\sin\frac{n\pi}2}{2n}+\dfrac{\cos\frac{n\pi}2-1}{n^2\pi},\quad b_n = -\dfrac{\cos\frac{n\pi}2}{2n}+\dfrac{\sin\frac{n\pi}2}{n^2\pi}$`,
      },
      {
        label: 'b',
        ask: r`$f = 0$ for $x<0$, $x$ for $0<x<\frac\pi2$, and $\pi-x$ for $\frac\pi2<x\le\pi$`,
        steps: [
          {
            text: r`The area is a triangle: $a_0 = \frac1{2\pi}\cdot\frac{\pi^2}4 = \frac\pi8$.`,
            visual: { id: 'fourier', props: { fn: 'tent', N: 5 } },
          },
          {
            text: r`Integrate by parts on both pieces. The terms $\frac{x\sin nx}n$ and $\frac{(\pi-x)\sin nx}n$ cancel at $\frac\pi2$, because $f$ is continuous there.`,
          },
          { text: r`$\pi a_n = \dfrac{2\cos\frac{n\pi}2-1-\cos n\pi}{n^2}$ and $\pi b_n = \dfrac{2\sin\frac{n\pi}2}{n^2}$.` },
        ],
        answer: r`$a_0 = \dfrac\pi8,\quad a_n = \dfrac{2\cos\frac{n\pi}2-1-(-1)^n}{n^2\pi},\quad b_n = \dfrac{2\sin\frac{n\pi}2}{n^2\pi}$`,
        correction: {
          sheet: r`$a_n = \dfrac{\cos\frac{n\pi}2-1}{n^2\pi},\ b_n = \dfrac{1-\cos\frac{n\pi}2}{n\pi}$`,
          correct: r`the values above, for example $a_1 = 0$ and $b_1 = \frac2\pi$`,
          why: r`Numerical integration gives $a_1 = 0$, $b_1 = 0.6366$ and $a_2 = -0.3183$. A continuous function also cannot have coefficients that only decay like $\frac1n$.`,
        },
      },
      {
        label: 'c',
        ask: r`$f = -\pi-x$ for $x<-\frac\pi2$, $x$ for $|x|<\frac\pi2$, and $\pi-x$ for $x>\frac\pi2$`,
        steps: [
          { text: r`$f$ is odd (a triangle wave), so $a_0 = a_n = 0$.`, visual: { id: 'fourier', props: { fn: 'triangle', N: 1 } } },
          {
            text: r`On $(0,\pi)$ it is the same function as in (b), so $b_n$ is twice the $b_n$ from (b).`,
            why: r`$b_n = \frac2\pi\int_0^\pi f\sin nx\,dx$ for an odd function.`,
            visual: { id: 'fourier', props: { fn: 'triangle', N: 5 } },
          },
        ],
        answer: r`$b_n = \dfrac{4\sin\frac{n\pi}2}{n^2\pi}$, so $f\sim\dfrac4\pi\left(\sin x-\dfrac{\sin3x}9+\dfrac{\sin5x}{25}-\dots\right)$`,
        correction: {
          sheet: r`$b_n = \dfrac{(-1)^{n+1}}n+\dfrac2{n^2\pi}\sin\dfrac{n\pi}2$`,
          correct: r`$b_n = \dfrac4{n^2\pi}\sin\dfrac{n\pi}2$`,
          why: r`Numerical integration gives $b_1 = 1.2732 = \frac4\pi$ and $b_2 = 0$. The sheet has $b_1 = 1.637$ and $b_2 = -\frac12$. The term $\frac1n$ would mean a jump, but $f$ is continuous.`,
        },
      },
    ],
  },
  {
    id: '9-6',
    sheet: 9,
    number: '6',
    title: 'Convolution and integral equations',
    topic: 'laplace',
    status: 'optional',
    parts: [
      {
        label: 'a',
        ask: r`Compute $e^t*e^{-t}$ and $\sin\omega t*\cos\omega t$ directly.`,
        steps: [
          { text: r`$\int_0^te^\tau e^{-(t-\tau)}d\tau = e^{-t}\cdot\frac{e^{2t}-1}2$.` },
          {
            text: r`$\sin\omega\tau\cos\omega(t-\tau) = \frac12\big(\sin\omega t+\sin(2\omega\tau-\omega t)\big)$. The last term integrates to 0.`,
          },
        ],
        answer: r`$\sinh t$ and $\frac12t\sin\omega t$`,
      },
      {
        label: 'b',
        ask: r`Solve $y-\int_0^ty\,d\tau = 1$, $\ y-\int_0^ty\cosh(t-\tau)d\tau = t+e^t$, and $\ y-\int_0^ty(\tau)(t-\tau)d\tau = 2-\frac{t^2}2$.`,
        steps: [
          { text: r`First: $Y\left(1-\frac1s\right) = \frac1s$, so $Y = \frac1{s-1}$.` },
          {
            text: r`Second: $Y\cdot\dfrac{s^2-s-1}{s^2-1} = \dfrac1{s^2}+\dfrac1{s-1} = \dfrac{s^2+s-1}{s^2(s-1)}$, so $Y = \dfrac{(s+1)(s^2+s-1)}{s^2(s^2-s-1)}$.`,
          },
          { text: r`Split the second: $Y = \dfrac1{s^2}-\dfrac1s+\dfrac{2s}{s^2-s-1}$. The roots of $s^2-s-1$ are $\frac{1\pm\sqrt5}2$.` },
          {
            text: r`Third: $Y\cdot\dfrac{s^2-1}{s^2} = \dfrac{2s^2-1}{s^3}$, so $Y = \dfrac{2s^2-1}{s(s^2-1)} = \dfrac1s+\dfrac s{s^2-1}$.`,
          },
        ],
        answer: r`$y = e^t$; $\ y = t-1+2e^{t/2}\left(\cosh\frac{\sqrt5t}2+\frac1{\sqrt5}\sinh\frac{\sqrt5t}2\right)$; $\ y = 1+\cosh t$`,
      },
      {
        label: 'c',
        ask: r`Invert $\dfrac{2\pi s}{(s^2+\pi^2)^2}$, $\ \dfrac{e^{-as}}{s(s-2)}$ and $\ \dfrac{240}{(s^2+1)(s^2+25)}$.`,
        steps: [
          { text: r`First: $2\cdot\sin\pi t*\cos\pi t = t\sin\pi t$.` },
          { text: r`Second: $1*e^{2t} = \frac12(e^{2t}-1)$, delayed by $a$.` },
          { text: r`Third: $\frac{240}{24}\left(\frac1{s^2+1}-\frac1{s^2+25}\right)$.` },
        ],
        answer: r`$t\sin\pi t$; $\ \frac12u(t-a)\big(e^{2(t-a)}-1\big)$; $\ 10\sin t-2\sin5t$`,
      },
    ],
  },
  {
    id: '9-7',
    sheet: 9,
    number: '7',
    title: 'A formula for the second derivative',
    topic: 'quadrature',
    status: 'optional',
    parts: [
      {
        label: '',
        ask: r`Find $a_1,a_2,a_3$ in $u''(x)\approx\frac1{h^2}\big(a_1u(x)+a_2u(x-h)+a_3u(x-\frac h2)\big)$, and the error term.`,
        steps: [
          { text: r`$u$: $a_1+a_2+a_3 = 0$. $\quad u'$: $a_2+\frac12a_3 = 0$. $\quad u''$: $\frac12a_2+\frac18a_3 = 1$.` },
          { text: r`$a_3 = -2a_2$ gives $\frac14a_2 = 1$.` },
          { text: r`Next term: $-\frac h6\left(a_2+\frac18a_3\right)u''' = -\frac h6(4-1)u'''$.` },
        ],
        answer: r`$a_1 = 4,\ a_2 = 4,\ a_3 = -8$, with error $u''-\text{formula} = \frac h2u'''+O(h^2)$. First order.`,
      },
    ],
  },
  {
    id: '10-1',
    sheet: 10,
    number: '1',
    title: 'Even and odd simplifications',
    topic: 'series',
    status: 'core',
    parts: [
      {
        label: 'a–d',
        ask: r`Evaluate $\int_{-\pi}^\pi x^3\cos nx\,dx$, $\ \int_{-L}^Lx^2\sin\frac{n\pi x}Ldx$, $\ \int_{-2}^2(x^4-3x^2+1)\sin2x\,dx$ and $\ \int_{-1}^1\frac{x^5+x}{1+x^2}dx$.`,
        steps: [
          {
            text: r`(a) odd·even = odd. (b) even·odd = odd. (c) even·odd = odd. (d) odd/even = odd.`,
            visual: { id: 'symmetry', props: { fn: 'odd' } },
          },
          { text: 'All the intervals are symmetric about 0.', why: 'This matters: on $[0,1]$ the argument would fail.' },
        ],
        answer: 'All four are 0, by oddness.',
      },
    ],
  },
  {
    id: '10-2',
    sheet: 10,
    number: '2',
    title: 'Half-range expansions',
    topic: 'series',
    status: 'core',
    intro: r`$f(x) = x(\pi-x)$ on $[0,\pi]$.`,
    parts: [
      {
        label: 'a',
        ask: 'Find the Fourier series of the even extension.',
        steps: [
          {
            text: r`Even, so $b_n = 0$. $a_0 = \frac1\pi\int_0^\pi x(\pi-x)dx = \frac{\pi^2}6$.`,
            visual: { id: 'extension', props: { fn: 'bump', kind: 'even', N: 4 } },
          },
          { text: r`$a_n = \frac2\pi\int_0^\pi x(\pi-x)\cos nx\,dx = -\dfrac{2(1+(-1)^n)}{n^2}$, which is 0 for odd $n$.` },
        ],
        answer: r`$\dfrac{\pi^2}6-\displaystyle\sum_{k=1}^\infty\frac{\cos2kx}{k^2}$`,
      },
      {
        label: 'b',
        ask: 'Find the Fourier series of the odd extension.',
        steps: [
          {
            text: r`Odd, so $a_0 = a_n = 0$. $b_n = \frac2\pi\int_0^\pi x(\pi-x)\sin nx\,dx = \dfrac{4(1-(-1)^n)}{n^3\pi}$.`,
            visual: { id: 'extension', props: { fn: 'bump', kind: 'odd', N: 4 } },
          },
        ],
        answer: r`$\dfrac8\pi\displaystyle\sum_{k=1}^\infty\frac{\sin(2k-1)x}{(2k-1)^3}$`,
      },
      {
        label: 'c',
        ask: 'Which converges faster, and why?',
        steps: [
          { text: r`Even: $O(1/n^2)$. Odd: $O(1/n^3)$.` },
          {
            text: r`At $x=0$ the even extension has a corner (the slope goes from $-\pi$ to $\pi$). The odd extension has slope $\pi$ on both sides.`,
          },
        ],
        answer: 'The odd extension. It is smoother, so its coefficients decay faster.',
      },
    ],
  },
  {
    id: '10-3',
    sheet: 10,
    number: '3',
    title: 'Gibbs phenomenon',
    topic: 'series',
    status: 'core',
    intro: r`$f(x) = 1-x$ on $[0,1]$, extended to an odd function on $[-1,1]$. It jumps from $-1$ to $1$ at $x=0$.`,
    parts: [
      {
        label: 'a',
        ask: 'Find the coefficients.',
        steps: [
          { text: r`Odd, so $a_0 = a_n = 0$.`, visual: { id: 'fourier', props: { fn: 'gibbs', N: 5 } } },
          {
            text: r`$b_n = 2\displaystyle\int_0^1(1-x)\sin n\pi x\,dx = 2\left[-\frac{(1-x)\cos n\pi x}{n\pi}-\frac{\sin n\pi x}{n^2\pi^2}\right]_0^1$.`,
          },
          { text: r`The upper limit gives 0, because $1-x = 0$ there. The lower limit gives $\frac1{n\pi}$.` },
        ],
        answer: r`$b_n = \dfrac2{n\pi}$ for **every** $n$, so $S_N(x) = \displaystyle\sum_{n=1}^N\frac2{n\pi}\sin n\pi x$`,
        correction: {
          sheet: r`$b_n = \dfrac{2(1-(-1)^n)}{n\pi}$`,
          correct: r`$b_n = \dfrac2{n\pi}$`,
          why: r`The sheet's formula belongs to the constant function 1 (a square wave). At $x = \frac12$ it converges to 1, but $f(\frac12) = \frac12$.`,
        },
      },
      {
        label: 'c',
        ask: r`How large is the error near the jump? Does it go to 0?`,
        steps: [
          {
            text: r`The top of the overshoot approaches $1.179$ when $N$ grows, so $S_N$ is about $0.179$ above $f$.`,
            visual: { id: 'fourier', props: { fn: 'gibbs', N: 60 } },
          },
          { text: r`That is 8.95 % of the jump height 2. The peak moves towards $x=0$, but it does not get lower.` },
        ],
        answer: 'The overshoot stays at about 0.179. It does not go to 0.',
        correction: {
          sheet: r`$\epsilon_{1000} = \max|S_N-f|\approx0.179$`,
          correct: r`the **overshoot** is $0.179$, while the largest error is close to 1`,
          why: r`With $\max$ over all of $[-1,1]$, points right next to $x=0$ count too. There $S_N\approx0$ but $f\approx\pm1$. The number 0.179 is the overshoot at the first peak.`,
        },
      },
    ],
  },
  {
    id: '10-4',
    sheet: 10,
    number: '4',
    title: 'Parseval and an infinite sum',
    topic: 'series',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`Find the Fourier series of $f = 0$ on $(-\pi,0]$, $f = x$ on $(0,\pi)$.`,
        steps: [
          { text: r`$a_0 = \frac1{2\pi}\cdot\frac{\pi^2}2 = \frac\pi4$.` },
          {
            text: r`$a_n = \frac1\pi\int_0^\pi x\cos nx\,dx = \dfrac{(-1)^n-1}{n^2\pi}$ and $b_n = \frac1\pi\int_0^\pi x\sin nx\,dx = \dfrac{(-1)^{n+1}}n$.`,
          },
        ],
        answer: r`$\dfrac\pi4+\displaystyle\sum_{n=1}^\infty\left(\frac{(-1)^n-1}{n^2\pi}\cos nx+\frac{(-1)^{n+1}}n\sin nx\right)$`,
      },
      {
        label: 'b',
        ask: r`Use Parseval to find $\sum\frac1{n^2}$.`,
        steps: [
          {
            text: r`$\frac1\pi\int_{-\pi}^\pi f^2dx = 2a_0^2+\sum(a_n^2+b_n^2)$. The left side is $\frac1\pi\cdot\frac{\pi^3}3 = \frac{\pi^2}3$.`,
          },
          {
            text: r`$2a_0^2 = \frac{\pi^2}8$. Only odd $n$ contribute to $\sum a_n^2 = \frac4{\pi^2}\sum\frac1{(2k-1)^4} = \frac4{\pi^2}\cdot\frac{\pi^4}{96} = \frac{\pi^2}{24}$.`,
          },
          { text: r`$\sum\frac1{n^2} = \frac{\pi^2}3-\frac{\pi^2}8-\frac{\pi^2}{24}$.` },
        ],
        answer: r`$\displaystyle\sum_{n=1}^\infty\frac1{n^2} = \frac{\pi^2}6$`,
      },
    ],
  },
  {
    id: '10-6',
    sheet: 10,
    number: '6',
    title: 'Square error for |sin x|',
    topic: 'series',
    status: 'optional',
    parts: [
      {
        label: 'b, c',
        ask: r`Find $E_N = \int_{-\pi}^\pi(f-S_N)^2dx$ for $f = |\sin x|$ and $N = 1,\dots,5$. When is $E_N<0.01$?`,
        steps: [
          {
            text: r`$f\sim\frac2\pi-\frac4\pi\left(\frac{\cos2x}3+\frac{\cos4x}{15}+\frac{\cos6x}{35}+\dots\right)$. Only even $n$ occur.`,
            visual: { id: 'fourier', props: { fn: 'abssin', N: 2 } },
          },
          { text: r`$E_N = \int f^2dx-\pi\left(2a_0^2+\sum_{n\le N}a_n^2\right)$ with $\int f^2dx = \pi$.` },
          {
            text: r`$E_1 = \pi-\frac8\pi = 0.5951$. Subtracting $\pi a_2^2 = \frac{16}{9\pi}$ gives $E_2 = E_3 = 0.0292$. Then $E_4 = E_5 = 0.0066$.`,
          },
        ],
        answer: r`$N = 4$ is enough: the constant and two cosine terms.`,
      },
    ],
  },
  {
    id: '11-1',
    sheet: 11,
    number: '1',
    title: 'Fourier transforms',
    topic: 'transform',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`$f(x) = e^{-a|x|}$, $a>0$`,
        steps: [
          {
            text: r`Split at 0: $\int_{-\infty}^0e^{(a-i\omega)x}dx+\int_0^\infty e^{-(a+i\omega)x}dx = \frac1{a-i\omega}+\frac1{a+i\omega}$.`,
            visual: { id: 'transform', props: { fn: 'exp', a: 1 } },
          },
        ],
        answer: r`$\hat f = \sqrt{\dfrac2\pi}\dfrac a{a^2+\omega^2}$`,
      },
      {
        label: 'b',
        ask: r`$f = 1$ for $|x|\le1$, 0 otherwise`,
        steps: [
          {
            text: r`$\int_{-1}^1e^{-i\omega x}dx = \frac{e^{-i\omega}-e^{i\omega}}{-i\omega} = \frac{2\sin\omega}\omega$.`,
            visual: { id: 'transform', props: { fn: 'box', a: 1 } },
          },
        ],
        answer: r`$\hat f = \sqrt{\dfrac2\pi}\dfrac{\sin\omega}\omega$`,
      },
      {
        label: 'c',
        ask: r`$f(x) = xe^{-x^2/2}$`,
        steps: [
          { text: r`$\mathcal F(e^{-x^2/2}) = e^{-\omega^2/2}$ and $\mathcal F(xf) = i\frac d{d\omega}\hat f$.` },
          { text: r`$i\frac d{d\omega}e^{-\omega^2/2} = -i\omega e^{-\omega^2/2}$.` },
        ],
        answer: r`$\hat f = -i\omega e^{-\omega^2/2}$`,
      },
    ],
  },
  {
    id: '11-2',
    sheet: 11,
    number: '2',
    title: 'Convolution of Gaussians',
    topic: 'transform',
    status: 'core',
    intro: r`$f(x) = e^{-x^2}$ and $g(x) = e^{-3x^2}$.`,
    parts: [
      {
        label: 'a',
        ask: r`Find $f*g$ with the Fourier transform.`,
        steps: [
          { text: r`$\hat f = \frac1{\sqrt2}e^{-\omega^2/4}$ and $\hat g = \frac1{\sqrt6}e^{-\omega^2/12}$.` },
          { text: r`$\mathcal F(f*g) = \sqrt{2\pi}\hat f\hat g = \sqrt{\frac\pi6}\,e^{-\omega^2/3}$.` },
          {
            text: r`$e^{-\omega^2/4c}$ with $\frac1{4c} = \frac13$ means $c = \frac34$. The inverse of $e^{-\omega^2/4c}$ is $\sqrt{2c}\,e^{-cx^2}$, and $\sqrt{2c} = \sqrt{\frac32}$.`,
          },
          {
            text: r`$\sqrt{\frac\pi6}\cdot\sqrt{\frac32} = \sqrt{\frac\pi4} = \frac{\sqrt\pi}2$.`,
            visual: { id: 'convolution', props: { pair: 'gauss', at: 0.7 } },
          },
        ],
        answer: r`$(f*g)(x) = \dfrac{\sqrt\pi}2e^{-3x^2/4}$`,
        correction: {
          sheet: r`$\frac12\sqrt{\frac\pi3}\,e^{-3x^2/4}$`,
          correct: r`$\frac{\sqrt\pi}2e^{-3x^2/4}$`,
          why: r`The sheet's own part (b) gives $\frac{\sqrt\pi}2$. Check at $x=0$: $\int e^{-4p^2}dp = \frac{\sqrt\pi}2$.`,
        },
      },
      {
        label: 'b',
        ask: 'Verify it by direct integration.',
        steps: [
          { text: r`Complete the square: $p^2+3(x-p)^2 = 4\left(p-\frac{3x}4\right)^2+\frac34x^2$.` },
          { text: r`$\int_{-\infty}^\infty e^{-4u^2}du = \frac{\sqrt\pi}2$.` },
        ],
        answer: r`$\frac{\sqrt\pi}2e^{-3x^2/4}$, the same`,
      },
    ],
  },
  {
    id: '11-3',
    sheet: 11,
    number: '3',
    title: 'Convolution of boxes',
    topic: 'transform',
    status: 'core',
    intro: r`$f = 1$ on $(0,1)$ and 0 elsewhere. $g$ is the triangle $x$ on $(0,1]$, $2-x$ on $(1,2)$.`,
    parts: [
      {
        label: 'a',
        ask: r`Show that $f*f = g$.`,
        steps: [
          {
            text: r`The integrand $f(p)f(x-p)$ is 1 when $0<p<1$ and $x-1<p<x$.`,
            visual: { id: 'convolution', props: { pair: 'box', at: 0.5 } },
          },
          { text: r`For $0<x\le1$ the overlap is $(0,x)$, with length $x$.`, visual: { id: 'convolution', props: { pair: 'box', at: 1 } } },
          { text: r`For $1<x<2$ it is $(x-1,1)$, with length $2-x$.`, visual: { id: 'convolution', props: { pair: 'box', at: 1.5 } } },
        ],
        answer: r`$(f*f)(x) = g(x)$`,
      },
      {
        label: 'b',
        ask: r`Find $\hat f$.`,
        steps: [{ text: r`$\int_0^1e^{-i\omega x}dx = \frac{1-e^{-i\omega}}{i\omega}$.` }],
        answer: r`$\hat f = \dfrac1{\sqrt{2\pi}}\dfrac{1-e^{-i\omega}}{i\omega}$`,
      },
      {
        label: 'c',
        ask: r`Find $\hat g$ with the convolution theorem.`,
        steps: [
          {
            text: r`$\hat g = \sqrt{2\pi}\,\hat f^2 = \sqrt{2\pi}\cdot\dfrac1{2\pi}\cdot\dfrac{(1-e^{-i\omega})^2}{(i\omega)^2}$.`,
            why: r`Each $\hat f$ brings a factor $\frac1{\sqrt{2\pi}}$. One of them is cancelled by $\sqrt{2\pi}$.`,
          },
        ],
        answer: r`$\hat g = -\dfrac1{\sqrt{2\pi}}\dfrac{(1-e^{-i\omega})^2}{\omega^2}$`,
        correction: {
          sheet: r`$\sqrt{2\pi}\,\dfrac{(1-e^{-i\omega})^2}{-\omega^2}$`,
          correct: r`$\dfrac1{\sqrt{2\pi}}\dfrac{(1-e^{-i\omega})^2}{-\omega^2}$`,
          why: r`The factors $\frac1{\sqrt{2\pi}}$ inside $\hat f^2$ were lost. Check at $\omega\to0$: $\hat g(0) = \frac1{\sqrt{2\pi}}\int g\,dx = \frac1{\sqrt{2\pi}}$.`,
        },
      },
    ],
  },
  {
    id: '11-4',
    sheet: 11,
    number: '4',
    title: 'Discrete Fourier transform',
    topic: 'transform',
    status: 'core',
    parts: [
      {
        label: 'a, b',
        ask: r`Write down $F_4$, and compute $\hat f$ for $f = (1,0,-1,0)^T$.`,
        steps: [
          { text: r`The entries are $w^{nk}$ with $w = e^{-2\pi i/4} = -i$.` },
          {
            text: r`$\hat f_0 = 0,\ \hat f_1 = 1+1 = 2,\ \hat f_2 = 1-1 = 0,\ \hat f_3 = 2$.`,
            visual: { id: 'dft', props: { signal: 'alternating' } },
          },
        ],
        answer: r`$$F_4 = \begin{pmatrix}1&1&1&1\\1&-i&-1&i\\1&-1&1&-1\\1&i&-1&-i\end{pmatrix},\qquad\hat f = (0,2,0,2)^T$$`,
      },
      {
        label: 'c',
        ask: r`Another signal has $\hat g = (c,0,c,0)^T$. What is the simplest function that could have been sampled?`,
        steps: [
          {
            text: r`Invert: $g_k = \frac14\sum_n\hat g_ne^{2\pi ink/4} = \frac c4\big(1+(-1)^k\big)$, so $g = \left(\frac c2,0,\frac c2,0\right)$.`,
          },
          { text: r`With sample points $x_k = \frac{2\pi k}4$ we have $(-1)^k = \cos(2x_k)$.` },
        ],
        answer: r`$g(x) = \frac c4(1+\cos2x) = \frac c2\cos^2x$ on $[0,2\pi)$`,
        correction: {
          sheet: r`$g_k = \frac c2(1+(-1)^k)$ and $g(x) = \frac c2(1+\cos2\pi x)$`,
          correct: r`$g_k = \frac c4(1+(-1)^k)$ and $g(x) = \frac c4(1+\cos2x)$`,
          why: r`The sheet has the right vector $(\frac c2,0,\frac c2,0)$, but its formula gives $c$ at $k=0$. A factor 2 is wrong.`,
        },
      },
      {
        label: 'd',
        ask: r`Is the inverse transform of $\hat h = (0,0,0,0,1,0,0,0)$ real?`,
        steps: [{ text: r`$h_k = \frac18e^{2\pi i\cdot4k/8} = \frac18e^{i\pi k}$.` }],
        answer: r`Yes: $h_k = \frac18(-1)^k$. This is the Nyquist frequency.`,
      },
    ],
  },
  {
    id: '11-5',
    sheet: 11,
    number: '5',
    title: 'Heat equation on the real line',
    topic: 'pde',
    status: 'optional',
    intro: r`$u_t = c^2u_{xx}$ for $x\in\mathbb R$, $u(0,x) = f(x)$.`,
    parts: [
      {
        label: 'a',
        ask: r`Transform in $x$, and solve for $\hat u$.`,
        steps: [{ text: r`$\mathcal F(u_{xx}) = -\omega^2\hat u$, so $\hat u_t = -c^2\omega^2\hat u$.` }],
        answer: r`$\hat u(t,\omega) = \hat f(\omega)e^{-c^2\omega^2t}$`,
      },
      {
        label: 'b',
        ask: 'Write the solution as a convolution.',
        steps: [
          {
            text: r`$e^{-c^2\omega^2t}$ is the transform of $\frac1{\sqrt{2c^2t}}e^{-x^2/4c^2t}$.`,
            visual: { id: 'kernel', props: { initial: 'box', t: 0.2 } },
          },
          { text: r`A product of transforms is $\frac1{\sqrt{2\pi}}$ times the transform of the convolution.` },
        ],
        answer: r`$u(t,x) = \dfrac1{\sqrt{4\pi c^2t}}\displaystyle\int_{-\infty}^\infty f(y)e^{-(x-y)^2/4c^2t}dy$`,
      },
      {
        label: 'c',
        ask: r`Write the solution for $f = e^{-|x|}$.`,
        steps: [{ text: r`Insert $f$ in the formula from (b).` }],
        answer: r`$u(t,x) = \dfrac1{\sqrt{4\pi c^2t}}\displaystyle\int_{-\infty}^\infty e^{-|y|-(x-y)^2/4c^2t}dy$`,
      },
    ],
  },
  {
    id: '11-8',
    sheet: 11,
    number: '8',
    title: 'Laplace transform and impulses',
    topic: 'laplace',
    status: 'optional',
    parts: [
      {
        label: 'a',
        ask: r`$y''+4y'+3y = 0,\ y(0) = 2,\ y'(0) = -1$`,
        steps: [{ text: r`$Y = \dfrac{2s+7}{(s+1)(s+3)}$. Cover-up: $\frac52$ at $-1$ and $-\frac12$ at $-3$.` }],
        answer: r`$y = \frac52e^{-t}-\frac12e^{-3t}$`,
      },
      {
        label: 'b',
        ask: r`$y''+y = \delta(t-2\pi),\ y(0) = 0,\ y'(0) = 1$`,
        steps: [
          {
            text: r`$Y = \dfrac{1+e^{-2\pi s}}{s^2+1}$, and $\sin(t-2\pi) = \sin t$.`,
            visual: { id: 'forcing', props: { kind: 'impulse', at: 2 * Math.PI, damping: 0 } },
          },
        ],
        answer: r`$y = \sin t$ for $t<2\pi$ and $2\sin t$ afterwards`,
      },
      {
        label: 'c',
        ask: r`$y''+2y'+5y = 10\sin t+20\delta(t-\pi),\ y(0) = 1,\ y'(0) = 0$`,
        steps: [
          { text: r`$Y = \dfrac{s+2}{(s+1)^2+4}+\dfrac{10}{(s^2+1)(s^2+2s+5)}+\dfrac{20e^{-\pi s}}{(s+1)^2+4}$.` },
          { text: r`$\dfrac{10}{(s^2+1)(s^2+2s+5)} = \dfrac{2-s}{s^2+1}+\dfrac s{(s+1)^2+4}$.` },
          { text: r`The first and the last part combine to $\dfrac{2s+2}{(s+1)^2+4}$, with inverse $2e^{-t}\cos2t$.` },
        ],
        answer: r`$y = 2\sin t-\cos t+2e^{-t}\cos2t+10u(t-\pi)e^{-(t-\pi)}\sin2t$`,
      },
    ],
  },
  {
    id: '12-1',
    sheet: 12,
    number: '1',
    title: 'Checking solutions of a PDE',
    topic: 'pde',
    status: 'core',
    intro: r`Let $C = \dfrac1{32\pi^5+8\pi^3}$.`,
    parts: [
      {
        label: 'a',
        ask: r`Show that $u = C\cos2\pi x$ solves $u_{xxxxx}-u_{xxx} = -\sin2\pi x$ with $u(0) = u(1) = C$.`,
        steps: [
          { text: r`$u_{xxx} = C(2\pi)^3\sin2\pi x$ and $u_{xxxxx} = -C(2\pi)^5\sin2\pi x$.` },
          { text: r`The difference is $-C(32\pi^5+8\pi^3)\sin2\pi x$.` },
        ],
        answer: r`It equals $-\sin2\pi x$, and $\cos0 = \cos2\pi = 1$ gives the boundary values.`,
      },
      {
        label: 'b',
        ask: r`Find $\alpha$ so that $u = C\cos2\pi x+\alpha\sin4\pi x$ solves the equation with $+\cos4\pi x$ added on the right.`,
        steps: [
          {
            text: r`For $v = \alpha\sin4\pi x$: $v_{xxxxx}-v_{xxx} = \alpha\big((4\pi)^5+(4\pi)^3\big)\cos4\pi x$.`,
            why: 'The equation is linear, so the two parts can be treated separately.',
          },
        ],
        answer: r`$\alpha = \dfrac1{1024\pi^5+64\pi^3} = \dfrac1{64\pi^3(16\pi^2+1)}$`,
      },
    ],
  },
  {
    id: '12-2',
    sheet: 12,
    number: '2',
    title: 'Superposition',
    topic: 'pde',
    status: 'core',
    intro: r`$u_t-u_{xx} = f(x)$ for $x\in[0,1]$.`,
    parts: [
      {
        label: 'a, b',
        ask: r`Show that $u_1 = e^{-4\pi^2t}\cos2\pi x$, $u_2 = e^{-16\pi^2t}\cos4\pi x$ and $u_1+u_2$ solve the equation when $f = 0$.`,
        steps: [
          { text: r`For $u_1$, both $u_t$ and $u_{xx}$ equal $-4\pi^2u_1$. For $u_2$, both equal $-16\pi^2u_2$.` },
          { text: 'The equation is linear and homogeneous, so sums of solutions are solutions.' },
        ],
        answer: 'All three are solutions.',
      },
      {
        label: 'c',
        ask: r`Let $f = \sin2\pi x$. Show that $u_3 = \frac1{4\pi^2}(1-e^{-4\pi^2t})\sin2\pi x$ is a solution. Is $u_3+u_3$?`,
        steps: [
          { text: r`$u_{3,t} = e^{-4\pi^2t}\sin2\pi x$ and $u_{3,xx} = -(1-e^{-4\pi^2t})\sin2\pi x$. The difference is $\sin2\pi x$.` },
          { text: r`For $2u_3$ the left side is $2\sin2\pi x\ne f$.` },
        ],
        answer: r`$u_3$ is a solution, but $2u_3$ is not. The equation is inhomogeneous.`,
      },
      {
        label: 'd, e',
        ask: r`With $u(t,0) = u(t,1) = 0$: check $u_3$ for $u(0,x) = 0$, and $u_4 = e^{-16\pi^2t}\sin4\pi x$ for $f = 0$, $u(0,x) = \sin4\pi x$.`,
        steps: [
          { text: r`$u_3(0,x) = 0$ since $1-e^0 = 0$. $\sin2\pi x$ vanishes at 0 and 1.` },
          { text: r`$u_{4,t} = -16\pi^2u_4 = u_{4,xx}$, and $u_4(0,x) = \sin4\pi x$.` },
        ],
        answer: r`Both satisfy the PDE and all the conditions. By superposition $u_3+u_4$ solves the problem with $f = \sin2\pi x$ and $u(0,x) = \sin4\pi x$.`,
      },
    ],
  },
  {
    id: '12-3',
    sheet: 12,
    number: '3',
    title: 'Classification',
    topic: 'pde',
    status: 'core',
    parts: [
      {
        label: 'a–e',
        ask: r`Classify (a) $u_t = u_{xx}$, (b) $u_{xx}+u_{yy}+C = 0$, (c) $u_t+u_x+xu^n = 0$, (d) $u_x+u^2 = x$ and (e) $u_{xxxx}+8u_{xxyy}+u_{yyyy} = 0$.`,
        steps: [
          { text: '**Linear:** $u$ and its derivatives appear only to the first power.' },
          { text: '**Homogeneous:** every term contains $u$ or one of its derivatives.' },
        ],
        answer: r`(a) linear, homogeneous. (b) linear, inhomogeneous (if $C\ne0$). (c) homogeneous, and nonlinear for $n\ge2$ (linear for $n=1$). (d) nonlinear, inhomogeneous. (e) linear, homogeneous.`,
      },
    ],
  },
  {
    id: '12-4',
    sheet: 12,
    number: '4',
    title: 'Heat equation with separation of variables',
    topic: 'pde',
    status: 'core',
    intro: r`$u_t = 3u_{xx}$ on $[0,\pi]$, $u(0,t) = u(\pi,t) = 0$, $u(x,0) = x(x-\pi)$.`,
    parts: [
      {
        label: 'a',
        ask: r`Find all solutions of the form $F(x)G(t)$.`,
        steps: [
          {
            text: r`Insert: $FG' = 3F''G$, so $\dfrac{G'}{3G} = \dfrac{F''}F = -\lambda$, a constant.`,
            why: r`The left side depends only on $t$ and the right side only on $x$.`,
          },
          {
            text: r`$F''+\lambda F = 0$ with $F(0) = F(\pi) = 0$. For $\lambda\le0$ only $F = 0$ is possible. For $\lambda>0$: $F = \sin\sqrt\lambda x$ and $\sqrt\lambda = n$.`,
          },
          { text: r`$G' = -3n^2G$ gives $G = e^{-3n^2t}$.` },
        ],
        answer: r`$u_n(x,t) = B_ne^{-3n^2t}\sin nx,\quad n = 1,2,\dots$`,
      },
      {
        label: 'b',
        ask: r`Find $B_n$.`,
        steps: [
          {
            text: r`At $t=0$: $\sum B_n\sin nx = x(x-\pi)$, a Fourier sine series.`,
            visual: { id: 'heat', props: { initial: 'course', t: 0 } },
          },
          {
            text: r`$B_n = \frac2\pi\int_0^\pi(x^2-\pi x)\sin nx\,dx$. Integrate by parts twice. The boundary terms vanish because $x(x-\pi) = 0$ at both ends.`,
          },
          {
            text: r`$B_n = \frac2\pi\left[\frac{2\cos nx}{n^3}\right]_0^\pi = \dfrac{4((-1)^n-1)}{n^3\pi}$.`,
            visual: { id: 'heat', props: { initial: 'course', t: 0.15 } },
          },
        ],
        answer: r`$B_n = -\dfrac8{n^3\pi}$ for odd $n$ and 0 for even $n$: $\ u = -\dfrac8\pi\displaystyle\sum_{n\text{ odd}}\frac{e^{-3n^2t}\sin nx}{n^3}$`,
        correction: {
          sheet: r`$B_n = \dfrac{4(1-(-1)^n)}{n^3\pi}-\dfrac{2\pi(-1)^n}n$`,
          correct: r`$B_n = \dfrac{4((-1)^n-1)}{n^3\pi}$`,
          why: r`The two terms $\pm\frac{\pi^2}n(-1)^n$ from the integration by parts should cancel. Two quick checks: $x(x-\pi)$ is symmetric about $\frac\pi2$, so all even coefficients are 0, and it is negative, so $B_1<0$.`,
        },
      },
    ],
  },
  {
    id: '12-5',
    sheet: 12,
    number: '5',
    title: 'Riccati equation and superposition',
    topic: 'pde',
    status: 'optional',
    intro: r`$v'-v^2 = 1$, $v(0) = 0$. With $v = -u'/u$ this becomes $u''+u = 0$, $u(0) = 1$, $u'(0) = 0$.`,
    parts: [
      {
        label: 'a',
        ask: 'Why does the Riccati equation not allow superposition?',
        steps: [{ text: r`$(v_1+v_2)^2 = v_1^2+2v_1v_2+v_2^2$. The cross term is left over.` }],
        answer: 'It is nonlinear, and also inhomogeneous.',
      },
      {
        label: 'b',
        ask: r`$u_1$ and $u_2$ solve $u''+u = 0$ with $u'(0) = 0$, $u_1(0) = 3$ and $u_2(0) = 2$. Which of $u_1+u_2$ and $u_1-u_2$ solves the initial value problem?`,
        steps: [{ text: r`Both solve the ODE, by superposition. The initial values are $3+2 = 5$ and $3-2 = 1$.` }],
        answer: r`$u_1-u_2$, because $u(0) = 1$ is required.`,
      },
    ],
  },
  {
    id: '12-6',
    sheet: 12,
    number: '6',
    title: 'The 3/8 rule',
    topic: 'odes',
    status: 'optional',
    parts: [
      {
        label: 'a, b',
        ask: r`Write the tableau of the method with $y_{n+1} = y_n+\frac h8(k_1+3k_2+3k_3+k_4)$, and find its order.`,
        steps: [
          {
            text: r`$k_2$ uses $\frac13k_1$, $k_3$ uses $-\frac13k_1+k_2$, and $k_4$ uses $k_1-k_2+k_3$. The sheet leaves out a factor $h$ in the stages.`,
          },
          { text: r`Orders 1–3: $\sum b_i = 1$, $\sum b_ic_i = \frac12$, $\sum b_ic_i^2 = \frac13$ and $\sum b_ia_{ij}c_j = \frac16$ ✓` },
          {
            text: r`Order 4: $\sum b_ic_i^3 = \frac14$, $\sum b_ic_ia_{ij}c_j = \frac18$, $\sum b_ia_{ij}c_j^2 = \frac1{12}$ and $\sum b_ia_{ij}a_{jk}c_k = \frac1{24}$ ✓`,
          },
        ],
        answer: r`$$\begin{array}{c|cccc}0&&&&\\\frac13&\frac13&&&\\\frac23&-\frac13&1&&\\1&1&-1&1&\\\hline&\frac18&\frac38&\frac38&\frac18\end{array}\qquad p = 4$$`,
      },
    ],
  },
  {
    id: '12-7',
    sheet: 12,
    number: '7',
    title: 'System and Euler step',
    topic: 'odes',
    status: 'optional',
    parts: [
      {
        label: '',
        ask: r`Write $y''+y'+2y+1 = 0$, $y(0) = 0$, $y'(0) = 2$ as a system, and do one Euler step with $h = 1$.`,
        steps: [
          { text: r`$u_1 = y$, $u_2 = y'$: $u_1' = u_2$ and $u_2' = -1-2u_1-u_2$.` },
          { text: r`At $t=0$ the slopes are $2$ and $-1-0-2 = -3$.` },
        ],
        answer: r`$(u_1,u_2)\approx(0+2,\ 2-3) = (2,-1)$`,
      },
    ],
  },
  {
    id: '12-8',
    sheet: 12,
    number: '8',
    title: 'Reading off Fourier coefficients',
    topic: 'series',
    status: 'optional',
    parts: [
      {
        label: 'a, b',
        ask: r`$f = \frac12+\cos2x-4\sin4x$ and $f = 1-\sin^2x$`,
        steps: [{ text: 'The first is already a Fourier series.' }, { text: r`$1-\sin^2x = \cos^2x = \frac12+\frac12\cos2x$.` }],
        answer: r`$a_0 = \frac12,\ a_2 = 1,\ b_4 = -4$; and $a_0 = \frac12,\ a_2 = \frac12$. The rest are 0.`,
      },
      {
        label: 'c',
        ask: r`$f = |x-1|$ for $-1\le x\le1$, period 2`,
        steps: [{ text: r`On this interval $x-1\le0$, so $f = 1-x$. This is problem 9.1a.` }],
        answer: r`$a_0 = 1,\ a_n = 0,\ b_n = \dfrac{2(-1)^n}{n\pi}$`,
      },
    ],
  },
];
