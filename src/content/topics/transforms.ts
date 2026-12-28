import { r } from '../tex.ts';
import type { Topic } from '../types.ts';

export const laplace: Topic = {
  id: 'laplace',
  title: 'Laplace transform',
  short: 'Laplace',
  sheets: [5, 6],
  blurb: 'Turn differential equations into algebra, and handle switches, impulses and memory.',
  lessons: [
    {
      id: 'laplace-basics',
      title: 'The transform and its table',
      minutes: 7,
      goal: 'Transform polynomials, exponentials, sines and cosines.',
      book: '6.1',
      blocks: [
        { kind: 'formula', title: 'Definition', body: r`$$F(s) = \mathcal L(f)(s) = \int_0^\infty f(t)e^{-st}\,dt$$` },
        {
          kind: 'visual',
          title: 'An area that depends on s',
          body: r`$F(s)$ is the signed area under $f(t)e^{-st}$. A larger $s$ damps the function faster, so the area shrinks.`,
          visual: { id: 'laplace', props: { fn: 'exp', s: 1 } },
        },
        {
          kind: 'formula',
          title: 'The table to know by heart',
          body: r`$$1\to\frac1s\qquad t^n\to\frac{n!}{s^{n+1}}\qquad e^{at}\to\frac1{s-a}\qquad\cos\omega t\to\frac s{s^2+\omega^2}\qquad\sin\omega t\to\frac\omega{s^2+\omega^2}$$ $$\cosh at\to\frac s{s^2-a^2}\qquad\sinh at\to\frac a{s^2-a^2}$$`,
        },
        {
          kind: 'text',
          body: r`The transform is **linear**: $\mathcal L(af+bg) = aF+bG$. It is not multiplicative: $\mathcal L(fg)\ne FG$.`,
        },
        { kind: 'check', generator: 'laplace-linear' },
      ],
    },
    {
      id: 'shifting',
      title: 'Shifting in s',
      minutes: 7,
      goal: r`Handle factors $e^{at}$, and complete the square in the inverse.`,
      book: '6.1',
      blocks: [
        { kind: 'formula', title: 'First shifting theorem', body: r`$$\mathcal L\big(e^{at}f(t)\big) = F(s-a)$$` },
        {
          kind: 'recipe',
          title: 'How to invert a quadratic without real roots',
          steps: [
            r`Complete the square: $s^2+4s+13 = (s+2)^2+9$.`,
            r`Write the numerator with the same $(s+2)$: $2s+10 = 2(s+2)+6$.`,
            r`Split into a cosine part and a sine part. The sine needs $\omega = 3$ on top: $6 = 2\cdot3$.`,
            r`Result: $e^{-2t}(2\cos3t+2\sin3t)$.`,
          ],
        },
        { kind: 'warning', body: r`$\mathcal L(e^{3t}\sin4t)$ has $\omega = 4$ in both places: $\frac4{(s-3)^2+16}$.` },
        { kind: 'check', generator: 'laplace-s-shift' },
        { kind: 'check', generator: 'inverse-square' },
      ],
    },
    {
      id: 'partial-fractions',
      title: 'Partial fractions',
      minutes: 8,
      goal: 'Split a rational function quickly with the cover-up method.',
      book: '6.4',
      blocks: [
        { kind: 'text', body: r`Inverse transforms are read from the table, once the fraction is split into simple pieces.` },
        {
          kind: 'formula',
          title: 'Which pieces?',
          body: r`$$(s-a)\ \to\ \frac A{s-a}\qquad(s-a)^2\ \to\ \frac A{s-a}+\frac B{(s-a)^2}\qquad s^2+\omega^2\ \to\ \frac{As+B}{s^2+\omega^2}$$`,
        },
        {
          kind: 'recipe',
          title: 'Cover-up',
          steps: [
            r`To find $A$ over $(s-a)$: cover that factor in $F$ and insert $s = a$ in the rest.`,
            'For a double factor, cover-up gives the coefficient of the **squared** term.',
            r`Find what is left by comparing the highest power of $s$, or by inserting an easy value of $s$.`,
          ],
        },
        {
          kind: 'example',
          worked: {
            title: 'With a double root',
            problem: r`Invert $F = \frac{5s^2+24s+32}{(s+2)^2(s-4)(s+4)}$.`,
            steps: [
              { text: r`Cover $(s+2)^2$, $s=-2$: $\frac{20-48+32}{(-6)(2)} = -\frac13$.` },
              {
                text: r`Cover $(s-4)$, $s=4$: $\frac{208}{36\cdot8} = \frac{13}{18}$. Cover $(s+4)$, $s=-4$: $\frac{16}{4\cdot(-8)} = -\frac12$.`,
              },
              { text: r`The $\frac1{s+2}$ coefficient: the $s^3$ terms add up to 0, so $A = -\frac{13}{18}+\frac12 = -\frac29$.` },
            ],
            answer: r`$-\left(\frac29+\frac t3\right)e^{-2t}+\frac{13}{18}e^{4t}-\frac12e^{-4t}$`,
          },
        },
        { kind: 'check', generator: 'inverse-distinct' },
        { kind: 'check', generator: 'inverse-double' },
      ],
    },
    {
      id: 'laplace-odes',
      title: 'Solving ODEs',
      minutes: 9,
      goal: 'Solve an initial value problem in four steps.',
      book: '6.2',
      blocks: [
        {
          kind: 'formula',
          title: 'Transform of derivatives',
          body: r`$$\mathcal L(y') = sY-y(0)\qquad\mathcal L(y'') = s^2Y-sy(0)-y'(0)$$ $$\mathcal L(y''') = s^3Y-s^2y(0)-sy'(0)-y''(0)$$`,
        },
        {
          kind: 'recipe',
          title: 'The four steps',
          steps: [
            'Transform both sides, and insert the initial values.',
            r`Solve the algebraic equation for $Y(s)$.`,
            'Split into partial fractions.',
            r`Read $y(t)$ from the table. **Check $y(0)$ and $y'(0)$.**`,
          ],
        },
        {
          kind: 'example',
          worked: {
            title: 'With a right-hand side',
            problem: r`$y'''+y' = 1$ with $y(0) = 1,\ y'(0) = -1,\ y''(0) = -1$.`,
            steps: [
              { text: r`$(s^3Y-s^2+s+1)+(sY-1) = \frac1s$.` },
              { text: r`$Y = \frac{s^3-s^2+1}{s^2(s^2+1)}$.` },
              { text: r`$Y = \frac1{s^2}+\frac s{s^2+1}-\frac2{s^2+1}$.` },
              {
                text: r`$y(0) = 0+1-0 = 1$ ✓ and $y'(0) = 1-0-2 = -1$ ✓`,
                why: 'This check takes ten seconds and finds most mistakes. It would have caught the error in the official solution of 5.4a.',
              },
            ],
            answer: r`$y = t+\cos t-2\sin t$`,
          },
        },
        {
          kind: 'warning',
          body: r`If the equation is $2y''+\dots$, the initial values are multiplied by 2 as well: $2\mathcal L(y'') = 2s^2Y-2sy(0)-2y'(0)$.`,
        },
        { kind: 'check', generator: 'ivp-real' },
        { kind: 'check', generator: 'ivp-forced' },
      ],
    },
    {
      id: 'heaviside',
      title: 'Step functions and delay',
      minutes: 7,
      goal: 'Write piecewise functions with unit steps and transform them.',
      book: '6.3',
      blocks: [
        {
          kind: 'text',
          body: r`$u(t-a)$ is 0 before $t = a$ and 1 after. It works as a switch: $f(t)\big(u(t-a)-u(t-b)\big)$ is $f$ switched on between $a$ and $b$.`,
        },
        { kind: 'formula', title: 'Second shifting theorem', body: r`$$\mathcal L\big(f(t-a)u(t-a)\big) = e^{-as}F(s)$$` },
        {
          kind: 'visual',
          title: 'Switch a force on and off',
          body: 'A damped oscillator is pushed by a constant force for two seconds.',
          visual: { id: 'forcing', props: { kind: 'pulse', at: 1, damping: 1 } },
        },
        {
          kind: 'warning',
          body: r`The function must be shifted by the same $a$ as the step. To transform $t\,u(t-2)$, first write $t = (t-2)+2$. This gives $e^{-2s}\left(\frac1{s^2}+\frac2s\right)$.`,
        },
        { kind: 'check', generator: 'step-functions' },
      ],
    },
    {
      id: 'impulses',
      title: 'Dirac’s delta',
      minutes: 7,
      goal: 'Solve equations with impulses, and explain what they do.',
      book: '6.4',
      blocks: [
        { kind: 'text', body: r`$\delta(t-a)$ models a very short, very strong push at $t = a$, with total size 1.` },
        { kind: 'formula', title: 'Transform', body: r`$$\mathcal L(\delta(t-a)) = e^{-as}$$` },
        {
          kind: 'visual',
          title: 'Hit an oscillator',
          body: r`Move the time of the hit. At $t = \pi$ it comes in phase and doubles the amplitude. At $t = \frac\pi2$ it stops the motion completely.`,
          visual: { id: 'forcing', props: { kind: 'impulse', at: Math.PI, damping: 0 } },
        },
        {
          kind: 'example',
          worked: {
            title: 'An impulse in phase',
            problem: r`$y''+4y = \delta(t-\pi)$ with $y(0) = 0,\ y'(0) = 1$.`,
            steps: [
              { text: r`$(s^2+4)Y-1 = e^{-\pi s}$.` },
              { text: r`$Y = \frac1{s^2+4}+\frac{e^{-\pi s}}{s^2+4}$. The second term is the first one, delayed by $\pi$.` },
              {
                text: r`$y = \frac12\sin2t+\frac12u(t-\pi)\sin(2(t-\pi))$.`,
                visual: { id: 'forcing', props: { kind: 'impulse', at: Math.PI, damping: 0 } },
              },
            ],
            answer: r`$\frac12\sin2t$ before $\pi$, $\sin2t$ after`,
          },
        },
        {
          kind: 'text',
          body: r`In a second-order equation, the impulse makes the **velocity** jump by its size. The position is continuous.`,
        },
        { kind: 'check', generator: 'ivp-impulse' },
      ],
    },
    {
      id: 'convolution',
      title: 'Convolution and integral equations',
      minutes: 9,
      goal: 'Use the convolution theorem in both directions.',
      book: '6.5',
      blocks: [
        {
          kind: 'formula',
          title: 'Convolution theorem',
          body: r`$$(f*g)(t) = \int_0^tf(\tau)g(t-\tau)\,d\tau,\qquad\mathcal L(f*g) = F(s)G(s)$$`,
        },
        {
          kind: 'visual',
          title: 'Flip, slide, multiply, add',
          body: r`$g$ is flipped and moved to $t$. The convolution is the area under the product.`,
          visual: { id: 'convolution', props: { pair: 'exp', at: 1.5 } },
        },
        {
          kind: 'recipe',
          title: 'How to solve an integral equation',
          steps: [
            r`Recognise $\int_0^ty(\tau)k(t-\tau)d\tau$ as $y*k$.`,
            r`Transform: the integral becomes $Y\cdot K$.`,
            r`Solve for $Y$ and invert.`,
            r`Check $t = 0$: the integral vanishes there.`,
          ],
        },
        {
          kind: 'example',
          worked: {
            title: 'A Volterra equation',
            problem: r`$y(t) = t^2+\int_0^ty(\tau)e^{2(t-\tau)}d\tau$`,
            steps: [
              { text: r`$Y = \frac2{s^3}+\frac Y{s-2}$.` },
              { text: r`$Y\cdot\frac{s-3}{s-2} = \frac2{s^3}$, so $Y = \frac{2(s-2)}{s^3(s-3)}$.` },
              { text: r`$Y = -\frac2{27s}-\frac2{9s^2}+\frac4{3s^3}+\frac2{27(s-3)}$.` },
            ],
            answer: r`$y = -\frac2{27}-\frac29t+\frac23t^2+\frac2{27}e^{3t}$`,
          },
        },
        { kind: 'check', generator: 'convolution' },
        { kind: 'check', generator: 'volterra' },
      ],
    },
    {
      id: 'transform-calculus',
      title: 'Differentiating and integrating transforms',
      minutes: 6,
      goal: r`Handle factors $t$ and $\frac1t$, logarithms and arctangents.`,
      book: '6.6',
      blocks: [
        {
          kind: 'formula',
          title: 'Rules',
          body: r`$$\mathcal L(tf) = -F'(s)\qquad\mathcal L\left(\frac{f(t)}t\right) = \int_s^\infty F(\sigma)d\sigma\qquad\mathcal L\left(\int_0^tf\,d\tau\right) = \frac{F(s)}s$$`,
        },
        {
          kind: 'text',
          body: r`A logarithm or an arctangent is not in the basic table, but its **derivative** is a rational function. Differentiate, invert, and divide by $-t$.`,
        },
        {
          kind: 'example',
          worked: {
            title: 'A logarithm',
            problem: r`Invert $F = \ln\frac{s+2}{s-2}$.`,
            steps: [{ text: r`$F' = \frac1{s+2}-\frac1{s-2}$.` }, { text: r`$-tf(t) = e^{-2t}-e^{2t}$.` }],
            answer: r`$f(t) = \frac{e^{2t}-e^{-2t}}t = \frac{2\sinh2t}t$`,
          },
        },
        { kind: 'check', generator: 'laplace-t-multiply' },
        { kind: 'check', generator: 'inverse-log' },
        { kind: 'check', generator: 'laplace-properties' },
      ],
    },
    {
      id: 'laplace-systems',
      title: 'Systems of ODEs',
      minutes: 7,
      goal: 'Solve two coupled equations.',
      book: '6.7',
      blocks: [
        {
          kind: 'recipe',
          title: 'How to solve a system',
          steps: [
            r`Transform each equation. You get two linear equations for $Y_1$ and $Y_2$.`,
            r`Solve them by substitution or Cramer's rule. The determinant is the characteristic polynomial.`,
            'Split each into partial fractions and invert.',
            'Check the initial values in **both** components.',
          ],
        },
        {
          kind: 'example',
          worked: {
            title: 'Two tanks and an impulse',
            problem: r`$y_1' = -2y_1+y_2+\delta(t-2)$, $y_2' = 3y_1-4y_2$, $y_1(0) = 1$, $y_2(0) = 0$.`,
            steps: [
              { text: r`$(s+2)Y_1-Y_2 = 1+e^{-2s}$ and $-3Y_1+(s+4)Y_2 = 0$.` },
              { text: r`Determinant: $(s+2)(s+4)-3 = (s+1)(s+5)$.` },
              { text: r`$Y_1 = \frac{s+4}{(s+1)(s+5)}(1+e^{-2s})$ and $Y_2 = \frac3{(s+1)(s+5)}(1+e^{-2s})$.` },
              { text: r`The impulse gives the same response once more, delayed by 2.` },
            ],
            answer: r`$y_1 = g_1(t)+u(t-2)g_1(t-2)$ with $g_1 = \frac34e^{-t}+\frac14e^{-5t}$, and likewise $g_2 = \frac34(e^{-t}-e^{-5t})$`,
          },
        },
        { kind: 'check', generator: 'laplace-system' },
      ],
    },
  ],
  formulas: [
    {
      title: 'Powers and exponentials',
      body: r`$t^n\to\frac{n!}{s^{n+1}},\quad e^{at}\to\frac1{s-a},\quad t^ne^{at}\to\frac{n!}{(s-a)^{n+1}}$`,
    },
    { title: 'Sine and cosine', body: r`$\sin\omega t\to\frac\omega{s^2+\omega^2},\quad\cos\omega t\to\frac s{s^2+\omega^2}$` },
    { title: 'Derivatives', body: r`$y'\to sY-y(0),\quad y''\to s^2Y-sy(0)-y'(0)$` },
    { title: 'Shifts', body: r`$e^{at}f\to F(s-a),\quad f(t-a)u(t-a)\to e^{-as}F(s)$` },
    { title: 'Impulse and step', body: r`$\delta(t-a)\to e^{-as},\quad u(t-a)\to e^{-as}/s$` },
    { title: 'Calculus', body: r`$tf\to-F',\quad\frac ft\to\int_s^\infty F,\quad\int_0^tf\to\frac Fs$` },
    { title: 'Convolution', body: r`$f*g\to FG$` },
  ],
};

export const series: Topic = {
  id: 'series',
  title: 'Fourier series',
  short: 'Fourier series',
  sheets: [9, 10],
  blurb: 'Build periodic functions from sines and cosines, and use symmetry to do half the work.',
  lessons: [
    {
      id: 'periodic',
      title: 'Periodic functions',
      minutes: 4,
      goal: 'Find the fundamental period.',
      book: '11.1',
      blocks: [
        {
          kind: 'text',
          body: r`$f$ has period $p$ if $f(x+p) = f(x)$ for all $x$. The smallest positive $p$ is the **fundamental period**. A constant function has no smallest period.`,
        },
        {
          kind: 'recipe',
          title: 'How to find it',
          steps: [
            r`$\cos(kx+\varphi)$ and $\sin(kx+\varphi)$ have period $\frac{2\pi}k$.`,
            r`$|\sin kx|$ and $|\cos kx|$ have half of that, $\frac\pi k$.`,
            'For a sum, find the smallest number that is a multiple of all the periods.',
          ],
        },
        { kind: 'check', generator: 'periods' },
      ],
    },
    {
      id: 'fourier-coefficients',
      title: 'Fourier coefficients',
      minutes: 10,
      goal: r`Compute $a_0$, $a_n$ and $b_n$ for a function with period $2L$.`,
      book: '11.1–11.2',
      blocks: [
        {
          kind: 'formula',
          title: 'Fourier series',
          body: r`$$f\sim a_0+\sum_{n=1}^\infty\left(a_n\cos\frac{n\pi x}L+b_n\sin\frac{n\pi x}L\right)$$ $$a_0 = \frac1{2L}\int_{-L}^Lf\,dx,\quad a_n = \frac1L\int_{-L}^Lf\cos\frac{n\pi x}Ldx,\quad b_n = \frac1L\int_{-L}^Lf\sin\frac{n\pi x}Ldx$$`,
          note: r`$a_0$ has the factor $\frac1{2L}$, because it is the mean value. The others have $\frac1L$.`,
        },
        {
          kind: 'visual',
          title: 'Build a function from waves',
          body: r`Add terms and see the sum take shape. The bars show the size of each coefficient.`,
          visual: { id: 'fourier', props: { fn: 'square', N: 3 } },
        },
        {
          kind: 'recipe',
          title: 'How to compute the coefficients',
          steps: [
            'Sketch the function. Find $L$ (half the period).',
            'Is it even or odd, perhaps after a constant is taken out? Cross out what vanishes.',
            r`Find $a_0$ first: it is the average, often visible in the sketch.`,
            r`Integrate by parts. Use $\cos n\pi = (-1)^n$ and $\sin n\pi = 0$.`,
            r`Check the sign of the first coefficient against the sketch.`,
          ],
        },
        {
          kind: 'example',
          worked: {
            title: 'A falling line',
            problem: r`$f(x) = 1-x$ on $[-1,1]$, period 2.`,
            steps: [
              {
                text: r`$L = 1$. The constant 1 is the mean, so $a_0 = 1$. The rest is odd, so $a_n = 0$.`,
                visual: { id: 'fourier', props: { fn: 'ramp', N: 0 } },
              },
              {
                text: r`$b_n = -2\int_0^1x\sin n\pi x\,dx = -2\left[-\frac{x\cos n\pi x}{n\pi}+\frac{\sin n\pi x}{n^2\pi^2}\right]_0^1 = \frac{2(-1)^n}{n\pi}$.`,
                visual: { id: 'fourier', props: { fn: 'ramp', N: 1 } },
              },
              {
                text: r`Check: $b_1 = -\frac2\pi<0$, and the function does fall through $x = 0$ ✓`,
                visual: { id: 'fourier', props: { fn: 'ramp', N: 8 } },
                why: 'The official solution of 9.1a has the opposite sign, and this check reveals it.',
              },
            ],
            answer: r`$f\sim1+\sum\frac{2(-1)^n}{n\pi}\sin n\pi x$`,
          },
        },
        { kind: 'check', generator: 'fourier-linear' },
        { kind: 'check', generator: 'trig-polynomial' },
      ],
    },
    {
      id: 'symmetry',
      title: 'Even and odd functions',
      minutes: 5,
      goal: 'See which integrals are zero without computing them.',
      book: '11.2',
      blocks: [
        {
          kind: 'visual',
          title: 'Areas that cancel',
          body: r`For an odd function, the area to the left cancels the area to the right.`,
          visual: { id: 'symmetry', props: { fn: 'odd' } },
        },
        {
          kind: 'formula',
          title: 'Rules',
          body: r`Even: $f(-x) = f(x)$, and $\int_{-L}^Lf = 2\int_0^Lf$. Odd: $f(-x) = -f(x)$, and $\int_{-L}^Lf = 0$. $$\text{even}\cdot\text{even} = \text{even},\quad\text{odd}\cdot\text{odd} = \text{even},\quad\text{even}\cdot\text{odd} = \text{odd}$$`,
        },
        {
          kind: 'text',
          body: r`So an **even** function has only cosines ($b_n = 0$), and an **odd** function has only sines ($a_0 = a_n = 0$).`,
        },
        { kind: 'warning', body: 'The interval must be symmetric about 0. Say so in your answer.' },
        { kind: 'check', generator: 'even-odd' },
      ],
    },
    {
      id: 'half-range',
      title: 'Half-range expansions',
      minutes: 7,
      goal: 'Expand a function on $[0,L]$ in only sines or only cosines.',
      book: '11.2',
      blocks: [
        {
          kind: 'text',
          body: r`A function given only on $[0,L]$ can be continued as you like. Mirror it (even) to get a cosine series. Mirror it and turn it upside down (odd) to get a sine series.`,
        },
        {
          kind: 'visual',
          title: 'Two continuations of the same function',
          body: 'Switch between even and odd, and look for jumps and corners.',
          visual: { id: 'extension', props: { fn: 'bump', kind: 'even', N: 3 } },
        },
        {
          kind: 'formula',
          title: 'Coefficients',
          body: r`$$\text{Even: }a_0 = \frac1L\int_0^Lf\,dx,\ a_n = \frac2L\int_0^Lf\cos\frac{n\pi x}Ldx\qquad\text{Odd: }b_n = \frac2L\int_0^Lf\sin\frac{n\pi x}Ldx$$`,
        },
        { kind: 'text', body: r`Sine series are what you need for the heat equation with zero temperature at both ends.` },
        { kind: 'check', generator: 'half-range' },
      ],
    },
    {
      id: 'convergence',
      title: 'Convergence, smoothness and Gibbs',
      minutes: 7,
      goal: 'Say what the series converges to, and how fast.',
      book: '11.1, 11.7',
      blocks: [
        {
          kind: 'formula',
          title: 'Convergence',
          body: r`If $f$ is piecewise continuous with one-sided derivatives, the series converges to $f(x)$ where $f$ is continuous. At a jump it converges to the average $\frac12\big(f(x^-)+f(x^+)\big)$.`,
        },
        {
          kind: 'visual',
          title: 'The Gibbs phenomenon',
          body: r`Near a jump, the partial sums overshoot by about 8.95 % of the jump. More terms make the peak narrower, but not lower.`,
          visual: { id: 'fourier', props: { fn: 'gibbs', N: 20 } },
        },
        {
          kind: 'formula',
          title: 'Smoothness decides the speed',
          body: r`Jump in $f$: coefficients $\sim\frac1n$. Continuous with a corner: $\sim\frac1{n^2}$. Jump first in $f''$: $\sim\frac1{n^3}$.`,
          note: 'Look at the **periodic extension**, also at the ends of the interval.',
        },
        { kind: 'check', generator: 'decay-rate' },
        { kind: 'check', generator: 'jump-value' },
      ],
    },
    {
      id: 'parseval',
      title: 'Parseval and the square error',
      minutes: 7,
      goal: 'Use Parseval to sum a series and to find the error of a partial sum.',
      book: '11.4',
      blocks: [
        {
          kind: 'formula',
          title: 'Parseval’s identity',
          body: r`$$\frac1\pi\int_{-\pi}^\pi f^2dx = 2a_0^2+\sum_{n=1}^\infty(a_n^2+b_n^2)$$`,
          note: r`With period $2L$: replace $\frac1\pi\int_{-\pi}^\pi$ by $\frac1L\int_{-L}^L$.`,
        },
        {
          kind: 'text',
          body: r`The partial sum $S_N$ is the best approximation with $N$ harmonics. Its square error is what Parseval says is missing: $$E_N = \int_{-\pi}^\pi f^2dx-\pi\Big(2a_0^2+\sum_{n=1}^N(a_n^2+b_n^2)\Big)$$`,
        },
        {
          kind: 'example',
          worked: {
            title: r`The sum of $\frac1{n^2}$`,
            problem: r`Use $f = 0$ for $x<0$, $f = x$ for $x>0$ on $(-\pi,\pi)$.`,
            steps: [
              { text: r`$a_0 = \frac\pi4$, $a_n = \frac{(-1)^n-1}{n^2\pi}$ and $b_n = \frac{(-1)^{n+1}}n$.` },
              { text: r`Left side: $\frac1\pi\int_0^\pi x^2dx = \frac{\pi^2}3$.` },
              {
                text: r`Right side: $\frac{\pi^2}8+\frac4{\pi^2}\sum\frac1{(2k-1)^4}+\sum\frac1{n^2} = \frac{\pi^2}8+\frac{\pi^2}{24}+\sum\frac1{n^2}$.`,
                why: r`$\sum\frac1{(2k-1)^4} = \frac{\pi^4}{96}$.`,
              },
            ],
            answer: r`$\sum\frac1{n^2} = \frac{\pi^2}6$`,
          },
        },
        { kind: 'warning', body: r`The factor 2 in front of $a_0^2$ is easy to forget.` },
        { kind: 'check', generator: 'parseval' },
      ],
    },
  ],
  formulas: [
    {
      title: 'Coefficients',
      body: r`$a_0 = \frac1{2L}\int f,\ a_n = \frac1L\int f\cos\frac{n\pi x}L,\ b_n = \frac1L\int f\sin\frac{n\pi x}L$`,
    },
    {
      title: 'Useful integrals',
      body: r`$\int x\sin kx = -\frac{x\cos kx}k+\frac{\sin kx}{k^2},\quad\int x\cos kx = \frac{x\sin kx}k+\frac{\cos kx}{k^2}$`,
    },
    { title: 'Integers', body: r`$\cos n\pi = (-1)^n,\quad\sin n\pi = 0$` },
    { title: 'Parseval', body: r`$\frac1L\int_{-L}^Lf^2 = 2a_0^2+\sum(a_n^2+b_n^2)$` },
  ],
};

export const transform: Topic = {
  id: 'transform',
  title: 'Fourier transform and DFT',
  short: 'Fourier transform',
  sheets: [11],
  blurb: 'Frequencies of functions that are not periodic, and of sampled signals.',
  lessons: [
    {
      id: 'fourier-transform',
      title: 'The Fourier transform',
      minutes: 9,
      goal: 'Transform boxes, exponentials and Gaussians, and use the rules.',
      book: '11.9',
      blocks: [
        {
          kind: 'formula',
          title: 'Definition used in this course',
          body: r`$$\hat f(\omega) = \frac1{\sqrt{2\pi}}\int_{-\infty}^\infty f(x)e^{-i\omega x}dx,\qquad f(x) = \frac1{\sqrt{2\pi}}\int_{-\infty}^\infty\hat f(\omega)e^{i\omega x}d\omega$$`,
        },
        {
          kind: 'visual',
          title: 'Narrow and wide',
          body: r`Make the function narrower, and its transform becomes wider.`,
          visual: { id: 'transform', props: { fn: 'box', a: 1 } },
        },
        {
          kind: 'formula',
          title: 'Transforms to know',
          body: r`$$e^{-a|x|}\to\sqrt{\frac2\pi}\frac a{a^2+\omega^2}\qquad\mathbb 1_{|x|\le b}\to\sqrt{\frac2\pi}\frac{\sin b\omega}\omega\qquad e^{-ax^2}\to\frac1{\sqrt{2a}}e^{-\omega^2/4a}$$`,
        },
        {
          kind: 'formula',
          title: 'Rules',
          body: r`$$f'\to i\omega\hat f\qquad f''\to-\omega^2\hat f\qquad xf\to i\hat f'(\omega)\qquad f(x-a)\to e^{-i\omega a}\hat f$$`,
        },
        {
          kind: 'example',
          worked: {
            title: 'Use a rule instead of an integral',
            problem: r`Transform $xe^{-x^2/2}$.`,
            steps: [
              {
                text: r`$e^{-x^2/2}$ has $a = \frac12$, so its transform is $e^{-\omega^2/2}$.`,
                visual: { id: 'transform', props: { fn: 'gauss', a: 0.5 } },
              },
              { text: r`Multiplication by $x$ gives $i\frac d{d\omega}$: $i\cdot(-\omega)e^{-\omega^2/2}$.` },
            ],
            answer: r`$-i\omega e^{-\omega^2/2}$`,
          },
        },
        { kind: 'check', generator: 'fourier-pairs' },
        { kind: 'check', generator: 'transform-rules' },
      ],
    },
    {
      id: 'fourier-convolution',
      title: 'Convolution on the real line',
      minutes: 8,
      goal: 'Compute convolutions directly and with the transform.',
      book: '11.9',
      blocks: [
        {
          kind: 'formula',
          title: 'Convolution theorem',
          body: r`$$(f*g)(x) = \int_{-\infty}^\infty f(p)g(x-p)dp,\qquad\mathcal F(f*g) = \sqrt{2\pi}\,\hat f\,\hat g$$`,
        },
        {
          kind: 'warning',
          body: r`The factor $\sqrt{2\pi}$ belongs to this definition of the transform. For the Laplace transform there is no such factor.`,
        },
        {
          kind: 'visual',
          title: 'Slide one box over another',
          body: r`The convolution is the length of the overlap, and gives a triangle.`,
          visual: { id: 'convolution', props: { pair: 'box', at: 0.8 } },
        },
        {
          kind: 'recipe',
          title: 'How to convolve piecewise functions',
          steps: [
            r`Find where $f(p)\ne0$ and where $g(x-p)\ne0$. The second interval moves with $x$.`,
            r`Split into cases by how the intervals overlap.`,
            'Integrate over the overlap in each case.',
            'Check that the pieces fit together at the borders.',
          ],
        },
        { kind: 'check', generator: 'box-convolution' },
        { kind: 'check', generator: 'gaussian-convolution' },
      ],
    },
    {
      id: 'dft',
      title: 'The discrete Fourier transform',
      minutes: 9,
      goal: r`Write $F_4$, transform by hand, and connect index to frequency.`,
      book: '11.9',
      blocks: [
        {
          kind: 'formula',
          title: 'DFT',
          body: r`$$\hat f_n = \sum_{k=0}^{N-1}f_ke^{-2\pi ink/N},\qquad f_k = \frac1N\sum_{n=0}^{N-1}\hat f_ne^{2\pi ink/N}$$`,
          note: r`As matrices: $\hat f = F_Nf$ and $f = \frac1N\overline{F_N}\hat f$. The entries of $F_N$ are $w^{nk}$ with $w = e^{-2\pi i/N}$.`,
        },
        {
          kind: 'formula',
          title: r`The matrix for $N = 4$`,
          body: r`$$F_4 = \begin{pmatrix}1&1&1&1\\1&-i&-1&i\\1&-1&1&-1\\1&i&-1&-i\end{pmatrix}$$`,
        },
        {
          kind: 'visual',
          title: 'From samples to frequencies',
          body: 'Change the signal, and remove the high frequencies with the filter.',
          visual: { id: 'dft', props: { signal: 'course' } },
        },
        {
          kind: 'text',
          body: r`For samples with distance $\Delta t$, $\hat f_n$ belongs to the frequency $\frac n{N\Delta t}$ for $n\le\frac N2$. The upper half are the negative frequencies. For real signals $\hat f_{N-n} = \overline{\hat f_n}$.`,
        },
        { kind: 'check', generator: 'dft-four' },
        { kind: 'check', generator: 'dft-frequency' },
      ],
    },
  ],
  formulas: [
    { title: 'Definition', body: r`$\hat f(\omega) = \frac1{\sqrt{2\pi}}\int f(x)e^{-i\omega x}dx$` },
    {
      title: 'Pairs',
      body: r`$e^{-ax^2}\to\frac{e^{-\omega^2/4a}}{\sqrt{2a}},\quad e^{-a|x|}\to\sqrt{\frac2\pi}\frac a{a^2+\omega^2},\quad\mathbb 1_{|x|\le b}\to\sqrt{\frac2\pi}\frac{\sin b\omega}\omega$`,
    },
    { title: 'Rules', body: r`$f'\to i\omega\hat f,\quad f''\to-\omega^2\hat f,\quad f*g\to\sqrt{2\pi}\hat f\hat g$` },
    { title: 'DFT', body: r`$\hat f_n = \sum f_ke^{-2\pi ink/N}$, frequency $\frac n{N\Delta t}$` },
  ],
};

export const pde: Topic = {
  id: 'pde',
  title: 'Partial differential equations',
  short: 'PDEs',
  sheets: [12],
  blurb: 'Classification, superposition and the heat equation, solved with Fourier series and transforms.',
  lessons: [
    {
      id: 'pde-basics',
      title: 'Classification and superposition',
      minutes: 7,
      goal: 'Classify a PDE, check a solution, and use superposition correctly.',
      book: '12.1',
      blocks: [
        {
          kind: 'text',
          body: r`**Linear:** $u$ and its derivatives appear only to the first power and are not multiplied together. Coefficients may depend on $x$ and $t$. **Homogeneous:** every term contains $u$ or a derivative of $u$.`,
        },
        {
          kind: 'formula',
          title: 'Superposition',
          body: r`If $u_1$ and $u_2$ solve a **linear homogeneous** PDE, so does $c_1u_1+c_2u_2$.`,
          note: r`For an inhomogeneous linear equation: solution with source $f$ + solution with source $0$ = solution with source $f$.`,
        },
        {
          kind: 'recipe',
          title: 'How to check a proposed solution',
          steps: [
            'Compute the derivatives that appear in the equation.',
            'Insert them. Both sides must agree for all $x$ and $t$.',
            'Check every boundary condition and the initial condition separately.',
          ],
        },
        { kind: 'check', generator: 'classify-pde' },
        { kind: 'check', generator: 'pde-parameter' },
      ],
    },
    {
      id: 'heat-equation',
      title: 'The heat equation on an interval',
      minutes: 12,
      goal: 'Solve the heat equation with separation of variables, from start to finish.',
      book: '12.6',
      blocks: [
        {
          kind: 'text',
          body: r`$u_t = c^2u_{xx}$ describes the temperature in a rod. Where the curve bends down, the temperature falls. The ends are kept at 0.`,
        },
        {
          kind: 'visual',
          title: 'Watch it cool',
          body: r`Press play. The high modes disappear first, because mode $n$ decays like $e^{-c^2n^2t}$. Soon only $\sin x$ is left.`,
          visual: { id: 'heat', props: { initial: 'mixed', t: 0 } },
        },
        {
          kind: 'recipe',
          title: 'Separation of variables',
          steps: [
            r`Insert $u = F(x)G(t)$ and divide: $\frac{G'}{c^2G} = \frac{F''}F$. One side depends on $t$ only and the other on $x$ only, so both equal a constant $-\mu$.`,
            r`Solve $F''+\mu F = 0$ with $F(0) = F(L) = 0$. This works only for $\mu_n = \left(\frac{n\pi}L\right)^2$, with $F_n = \sin\frac{n\pi x}L$.`,
            r`Solve $G' = -c^2\mu_nG$: $G_n = e^{-c^2\mu_nt}$.`,
            r`Add all of them: $u = \sum B_n\sin\frac{n\pi x}Le^{-c^2\mu_nt}$.`,
            r`At $t = 0$ this is a Fourier **sine** series: $B_n = \frac2L\int_0^Lu(x,0)\sin\frac{n\pi x}Ldx$.`,
          ],
        },
        {
          kind: 'example',
          worked: {
            title: 'The exercise, solved correctly',
            problem: r`$u_t = 3u_{xx}$ on $[0,\pi]$, zero at both ends, $u(x,0) = x(x-\pi)$.`,
            steps: [
              {
                text: r`$L = \pi$ and $c^2 = 3$, so $u = \sum B_ne^{-3n^2t}\sin nx$.`,
                visual: { id: 'heat', props: { initial: 'course', t: 0 } },
              },
              {
                text: r`$B_n = \frac2\pi\int_0^\pi x(x-\pi)\sin nx\,dx = \frac{4((-1)^n-1)}{n^3\pi}$.`,
                why: 'The boundary terms vanish in the first integration by parts, because $x(x-\\pi)$ is 0 at both ends.',
              },
              { text: r`Only odd $n$ survive: $B_n = -\frac8{n^3\pi}$.`, visual: { id: 'heat', props: { initial: 'course', t: 0.1 } } },
            ],
            answer: r`$u = -\frac8\pi\left(e^{-3t}\sin x+\frac{e^{-27t}}{27}\sin3x+\dots\right)$`,
          },
        },
        { kind: 'text', body: r`**A shortcut:** if $u(x,0)$ is already a sum of sines, read off the $B_n$. No integration is needed.` },
        { kind: 'check', generator: 'heat-modes' },
        { kind: 'check', generator: 'separate-variables' },
        { kind: 'check', generator: 'heat-coefficients' },
      ],
    },
    {
      id: 'heat-line',
      title: 'The heat equation on the whole line',
      minutes: 7,
      goal: 'Solve it with the Fourier transform.',
      book: '12.7',
      blocks: [
        {
          kind: 'text',
          body: r`Without boundaries there are no special frequencies. The Fourier transform in $x$ takes the place of the series, and turns the PDE into one ODE for each $\omega$.`,
        },
        {
          kind: 'recipe',
          title: 'How to solve it',
          steps: [
            r`Transform in $x$: $\hat u_t = -c^2\omega^2\hat u$.`,
            r`Solve in $t$: $\hat u(\omega,t) = \hat f(\omega)e^{-c^2\omega^2t}$.`,
            r`A product of transforms is a convolution: $u = f*(\text{heat kernel})$.`,
          ],
        },
        {
          kind: 'formula',
          title: 'Heat kernel',
          body: r`$$u(x,t) = \frac1{\sqrt{4\pi c^2t}}\int_{-\infty}^\infty f(y)e^{-(x-y)^2/4c^2t}dy$$`,
        },
        {
          kind: 'visual',
          title: 'Heat spreads out',
          body: 'The solution is the initial temperature, smoothed with a Gaussian that becomes wider.',
          visual: { id: 'kernel', props: { initial: 'box', t: 0.05 } },
        },
        { kind: 'check', generator: 'heat-fourier' },
      ],
    },
    {
      id: 'wave-equation',
      title: 'The wave equation',
      minutes: 7,
      goal: 'Solve the vibrating string, and compare it with the heat equation.',
      book: '12.3–12.4',
      extra: true,
      blocks: [
        {
          kind: 'text',
          body: r`This is in the textbook, but not in the exercise sheets. The method is the same as for the heat equation, but $G$ satisfies a **second-order** equation, so the modes oscillate instead of decaying.`,
        },
        {
          kind: 'formula',
          title: 'Solution',
          body: r`$$u_{tt} = c^2u_{xx}:\quad u = \sum_{n=1}^\infty(B_n\cos\lambda_nt+B_n^*\sin\lambda_nt)\sin\frac{n\pi x}L,\quad\lambda_n = \frac{cn\pi}L$$ $$B_n = \frac2L\int_0^Lu(x,0)\sin\frac{n\pi x}Ldx,\qquad B_n^* = \frac2{\lambda_nL}\int_0^Lu_t(x,0)\sin\frac{n\pi x}Ldx$$`,
        },
        {
          kind: 'visual',
          title: 'Standing waves and travelling waves',
          body: r`Every solution is also a sum of two waves that travel in opposite directions (d'Alembert).`,
          visual: { id: 'wave', props: { view: 'standing', mode: 2 } },
        },
        {
          kind: 'formula',
          title: 'D’Alembert (string released from rest)',
          body: r`$$u(x,t) = \tfrac12\big(f(x+ct)+f(x-ct)\big)$$`,
          note: r`On an interval, $f$ is the odd periodic extension of the initial shape.`,
        },
        { kind: 'check', generator: 'wave-modes' },
      ],
    },
  ],
  formulas: [
    {
      title: 'Heat equation on $[0,L]$',
      body: r`$u = \sum B_n\sin\frac{n\pi x}Le^{-c^2(n\pi/L)^2t},\quad B_n = \frac2L\int_0^Lf\sin\frac{n\pi x}L$`,
    },
    {
      title: r`Heat equation on $\mathbb R$`,
      body: r`$\hat u = \hat fe^{-c^2\omega^2t},\quad u = \frac1{\sqrt{4\pi c^2t}}\int f(y)e^{-(x-y)^2/4c^2t}dy$`,
    },
    { title: 'Superposition', body: 'Only for linear, homogeneous equations.' },
  ],
};
