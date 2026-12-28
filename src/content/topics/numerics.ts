import { r } from '../tex.ts';
import type { Topic } from '../types.ts';

export const foundations: Topic = {
  id: 'foundations',
  title: 'Foundations',
  short: 'Foundations',
  sheets: [1],
  blurb: 'Partial derivatives, Taylor expansion, norms and inner products. The tools behind everything else.',
  lessons: [
    {
      id: 'partial-derivatives',
      title: 'Partial derivatives',
      minutes: 6,
      goal: 'Differentiate a function of several variables with respect to one of them, also twice.',
      blocks: [
        {
          kind: 'text',
          body: r`A function $u(x,y)$ is a landscape. The **partial derivative** $u_x$ is the slope you meet when you walk in the $x$-direction while $y$ stays fixed. So you treat $y$ as a constant and use the ordinary rules.`,
        },
        {
          kind: 'visual',
          title: 'Cut the landscape',
          body: r`Drag the point on the map. The two curves are the cuts through it, and the slopes of their tangents are $u_x$ and $u_y$.`,
          visual: { id: 'slices' },
        },
        {
          kind: 'recipe',
          title: r`How to find $u_{xy}$`,
          steps: [
            'Treat every variable except $x$ as a constant. Differentiate to get $u_x$.',
            'Look at $u_x$ again. Now treat every variable except $y$ as a constant.',
            'Differentiate $u_x$ with respect to $y$. Watch for products that both contain $y$.',
            r`Check with the other order: $u_{yx}$ must be the same when the second derivatives are continuous (Schwarz).`,
          ],
        },
        {
          kind: 'example',
          worked: {
            title: 'A mixed derivative',
            problem: r`Find $u_{xy}$ for $u = \sin(xy)$.`,
            steps: [
              { text: r`$u_x = y\cos(xy)$.`, why: r`The chain rule: $\partial_x(xy) = y$.` },
              { text: r`$u_x$ is a product of two factors with $y$: $u_{xy} = 1\cdot\cos(xy)+y\cdot(-x\sin(xy))$.` },
            ],
            answer: r`$u_{xy} = \cos(xy)-xy\sin(xy)$`,
          },
        },
        { kind: 'warning', body: r`Forgetting the product rule in the second step is the most common mistake here.` },
        { kind: 'check', generator: 'partial-derivative' },
      ],
    },
    {
      id: 'taylor',
      title: 'Taylor expansion',
      minutes: 8,
      goal: 'Write a Taylor polynomial and say how large the error is.',
      book: 'App. A, Sec. 15.4',
      blocks: [
        {
          kind: 'text',
          body: r`A Taylor polynomial copies the value, slope, curvature and so on of $f$ at one point $x_0$. Almost every error estimate in this course comes from it.`,
        },
        {
          kind: 'formula',
          title: 'Taylor polynomial with remainder',
          body: r`$$f(x) = \sum_{n=0}^m\frac{f^{(n)}(x_0)}{n!}(x-x_0)^n+\frac{f^{(m+1)}(\xi)}{(m+1)!}(x-x_0)^{m+1}$$`,
          note: r`$\xi$ is some point between $x_0$ and $x$. With $h = x-x_0$ the last term is $O(h^{m+1})$.`,
        },
        {
          kind: 'visual',
          title: 'Add one term at a time',
          body: r`Raise the degree, and watch the polynomial hold on to the function over a longer distance. Then move $x_0$.`,
          visual: { id: 'taylor', props: { fn: 'sin', x0: 0, degree: 1 } },
        },
        {
          kind: 'recipe',
          title: 'How to find a Taylor polynomial',
          steps: [
            'Differentiate $f$ as many times as the degree requires.',
            'Insert $x_0$ in $f$ and in every derivative.',
            r`Divide derivative number $n$ by $n!$.`,
            'Multiply by $(x-x_0)^n$ and add. Do not multiply out.',
          ],
        },
        {
          kind: 'example',
          worked: {
            title: 'An exponential',
            problem: r`Expand $e^{3x-1}$ around $x_0 = \frac13$.`,
            steps: [
              { text: r`$f^{(n)}(x) = 3^ne^{3x-1}$.`, visual: { id: 'taylor', props: { fn: 'exp3', x0: 0.333, degree: 1 } } },
              { text: r`$f^{(n)}(\frac13) = 3^ne^0 = 3^n$.`, visual: { id: 'taylor', props: { fn: 'exp3', x0: 0.333, degree: 2 } } },
              { text: r`Divide by $n!$ and add.`, visual: { id: 'taylor', props: { fn: 'exp3', x0: 0.333, degree: 4 } } },
            ],
            answer: r`$\sum_{n=0}^\infty\frac{3^n}{n!}(x-\frac13)^n$`,
          },
        },
        { kind: 'check', generator: 'taylor-polynomial' },
      ],
    },
    {
      id: 'norms',
      title: 'Norms, condition number and inner products',
      minutes: 9,
      goal: 'Bound the error of a linear system, and use Cauchy–Schwarz.',
      book: '20.4',
      blocks: [
        {
          kind: 'text',
          body: r`You solve $Ax = b$ on a computer and get $\tilde x$. You cannot see the error $x-\tilde x$, but you can compute the **residual** $r = b-A\tilde x$. The condition number says how much a small residual can hide.`,
        },
        {
          kind: 'formula',
          title: 'Condition number',
          body: r`$$\kappa(A) = \|A\|\,\|A^{-1}\|,\qquad\frac{\|x-\tilde x\|}{\|x\|}\le\kappa(A)\frac{\|r\|}{\|b\|}$$`,
        },
        {
          kind: 'recipe',
          title: 'The proof in three lines (exam classic)',
          steps: [
            r`$r = A(x-\tilde x)$, so $\|x-\tilde x\|\le\|A^{-1}\|\|r\|$.`,
            r`$b = Ax$, so $\|b\|\le\|A\|\|x\|$, which means $\frac1{\|x\|}\le\frac{\|A\|}{\|b\|}$.`,
            'Multiply the two.',
          ],
        },
        { kind: 'text', body: r`An **inner product** measures angles and lengths: $\|v\|^2 = \langle v,v\rangle$.` },
        {
          kind: 'visual',
          title: 'Cauchy–Schwarz as an area',
          body: r`Drag the vectors. $\|v\|^2\|w\|^2-\langle v,w\rangle^2$ is the squared area of the parallelogram. It is never negative, and it is zero only when the vectors are parallel.`,
          visual: { id: 'vectors' },
        },
        {
          kind: 'formula',
          title: 'Gram matrix',
          body: r`$G_{ij} = \langle v_i,v_j\rangle$ is symmetric positive definite when the vectors are linearly independent, because $x^TGx = \|\sum x_iv_i\|^2>0$ for $x\ne0$.`,
        },
        { kind: 'check', generator: 'condition-number' },
        { kind: 'check', generator: 'cauchy-schwarz' },
      ],
    },
  ],
  formulas: [
    { title: 'Taylor', body: r`$f(x) = \sum_{n=0}^m\frac{f^{(n)}(x_0)}{n!}h^n+\frac{f^{(m+1)}(\xi)}{(m+1)!}h^{m+1}$` },
    { title: 'Condition number', body: r`$\frac{\|x-\tilde x\|}{\|x\|}\le\|A\|\|A^{-1}\|\frac{\|r\|}{\|b\|}$` },
    { title: 'Cauchy–Schwarz', body: r`$\langle v,w\rangle^2\le\|v\|^2\|w\|^2$` },
  ],
};

export const interpolation: Topic = {
  id: 'interpolation',
  title: 'Interpolation',
  short: 'Interpolation',
  sheets: [2],
  blurb: 'Draw a polynomial or a trigonometric function through given points, and know how wrong it can be.',
  lessons: [
    {
      id: 'lagrange',
      title: 'Lagrange interpolation',
      minutes: 9,
      goal: 'Build the cardinal functions and the interpolating polynomial.',
      book: '19.3',
      blocks: [
        {
          kind: 'text',
          body: r`Through $n+1$ points with different $x$-values there is **exactly one** polynomial of degree at most $n$. Lagrange builds it from functions $\ell_i$ that are 1 at one node and 0 at all the others.`,
        },
        {
          kind: 'formula',
          title: 'Lagrange form',
          body: r`$$p_n(x) = \sum_{i=0}^ny_i\,\ell_i(x),\qquad\ell_i(x) = \prod_{j\ne i}\frac{x-x_j}{x_i-x_j}$$`,
        },
        {
          kind: 'visual',
          title: 'Drag the points',
          body: r`Switch to the cardinal functions to see the building blocks. Each one passes through 1 at its own node, and 0 at the others.`,
          visual: {
            id: 'interpolation',
            props: {
              points: [
                [-2, 1],
                [0, 3],
                [1, -1],
                [3, 2],
              ],
            },
          },
        },
        {
          kind: 'recipe',
          title: r`How to write $\ell_i$`,
          steps: [
            'On top: one factor $(x-x_j)$ for every node except $x_i$.',
            'Below: the top with $x_i$ inserted.',
            r`Check: $\ell_i(x_i) = 1$ and $\ell_i(x_j) = 0$.`,
          ],
        },
        {
          kind: 'example',
          worked: {
            title: 'Three points',
            problem: r`Interpolate $(3,4),\ (-1,6),\ (0,2)$.`,
            steps: [
              {
                text: r`$\ell_0 = \frac{(x+1)x}{12}$, with 1 at $x = 3$.`,
                visual: {
                  id: 'interpolation',
                  props: {
                    points: [
                      [3, 1],
                      [-1, 0],
                      [0, 0],
                    ],
                    show: 'cardinals',
                  },
                },
              },
              {
                text: r`$\ell_1 = \frac{(x-3)x}4$ and $\ell_2 = -\frac{(x-3)(x+1)}3$.`,
                visual: {
                  id: 'interpolation',
                  props: {
                    points: [
                      [3, 4],
                      [-1, 6],
                      [0, 2],
                    ],
                    show: 'cardinals',
                  },
                },
              },
              {
                text: r`Weight them with the $y$-values: $4\ell_0+6\ell_1+2\ell_2$.`,
                visual: {
                  id: 'interpolation',
                  props: {
                    points: [
                      [3, 4],
                      [-1, 6],
                      [0, 2],
                    ],
                  },
                },
              },
            ],
            answer: r`$p(x) = \frac{7x^2-17x+12}6$`,
          },
        },
        { kind: 'check', generator: 'cardinal-function' },
        { kind: 'check', generator: 'interpolate-quadratic' },
      ],
    },
    {
      id: 'newton-interpolation',
      title: 'Newton’s divided differences',
      minutes: 8,
      goal: 'Fill in a table of divided differences and read off the polynomial.',
      book: '19.3',
      blocks: [
        {
          kind: 'text',
          body: r`Newton's form gives the same polynomial, but a new point only adds one term. The coefficients come from a table.`,
        },
        {
          kind: 'formula',
          title: 'Newton form',
          body: r`$$p(x) = f[x_0]+f[x_0,x_1](x-x_0)+f[x_0,x_1,x_2](x-x_0)(x-x_1)+\dots$$ $$f[x_i,\dots,x_{i+k}] = \frac{f[x_{i+1},\dots,x_{i+k}]-f[x_i,\dots,x_{i+k-1}]}{x_{i+k}-x_i}$$`,
        },
        {
          kind: 'recipe',
          title: 'How to fill in the table',
          steps: [
            'Write the nodes and the values in two columns.',
            'Next column: difference of neighbours, divided by the distance between their nodes.',
            'For every new column, the denominator spans one node more.',
            'The top entry of each column is a coefficient in $p$.',
          ],
        },
        {
          kind: 'example',
          worked: {
            title: 'Four points',
            problem: r`Interpolate $f(x) = 3^{-(x-1)^2}$ at $-1,0,1,2$.`,
            steps: [
              {
                text: r`Values: $\frac1{81},\frac13,1,\frac13$.`,
                visual: {
                  id: 'interpolation',
                  props: {
                    points: [
                      [-1, 0.012346],
                      [0, 0.333333],
                      [1, 1],
                      [2, 0.333333],
                    ],
                  },
                },
              },
              {
                text: r`First: $\frac{26}{81},\frac23,-\frac23$. Second (divide by 2): $\frac{14}{81},-\frac23$. Third (divide by 3): $-\frac{68}{243}$.`,
              },
            ],
            answer: r`$p = \frac1{81}+\frac{26}{81}(x+1)+\frac{14}{81}(x+1)x-\frac{68}{243}(x+1)x(x-1)$`,
          },
        },
        {
          kind: 'warning',
          body: r`The denominator is $x_{i+k}-x_i$, the distance between the **outermost** nodes. It is not the distance between neighbours.`,
        },
        { kind: 'check', generator: 'divided-differences' },
      ],
    },
    {
      id: 'interpolation-error',
      title: 'Error and Chebyshev nodes',
      minutes: 8,
      goal: 'Bound the interpolation error, and explain why Chebyshev nodes are better.',
      book: '19.3',
      blocks: [
        {
          kind: 'formula',
          title: 'Interpolation error',
          body: r`$$f(x)-p_{n-1}(x) = \frac{f^{(n)}(\xi)}{n!}\prod_{i=1}^n(x-x_i)$$`,
          note: r`Here $n$ is the number of nodes, as in exercise 3.`,
        },
        {
          kind: 'text',
          body: r`You cannot change $f^{(n)}$, but you can choose the nodes. With equally spaced nodes, the product becomes large near the ends of the interval. Chebyshev nodes are closer together there, and make the largest value of the product as small as possible.`,
        },
        {
          kind: 'visual',
          title: 'The Runge phenomenon',
          body: r`Interpolate $\frac1{1+25x^2}$. Increase $n$ with equal nodes, then switch to Chebyshev nodes.`,
          visual: { id: 'runge', props: { n: 9, nodes: 'equal' } },
        },
        {
          kind: 'formula',
          title: 'Chebyshev nodes',
          body: r`$$x_k = \frac{a+b}2+\frac{b-a}2\cos\frac{(2k+1)\pi}{2n},\ k = 0,\dots,n-1\qquad|f-p_{n-1}|\le\frac{(b-a)^n}{2^{2n-1}n!}\max|f^{(n)}|$$`,
        },
        { kind: 'check', generator: 'chebyshev-nodes' },
      ],
    },
    {
      id: 'trig-interpolation',
      title: 'Trigonometric interpolation',
      minutes: 5,
      goal: 'Interpolate with sines and cosines.',
      blocks: [
        {
          kind: 'text',
          body: r`The idea is not tied to polynomials. With the basis $1,\cos x,\cos2x,\dots$ you insert the nodes and solve a linear system. If the data come from an even function, cosines are enough.`,
        },
        {
          kind: 'example',
          worked: {
            title: r`A square of a sine`,
            problem: r`$f = 1+\sin^2x$ has the values $1,\frac54,\frac74$ at $0,\frac\pi6,\frac\pi3$. Find $p = \alpha_0+\alpha_1\cos x+\alpha_2\cos2x$.`,
            steps: [
              {
                text: r`Three equations: $\alpha_0+\alpha_1+\alpha_2 = 1$, $\ \alpha_0+\frac{\sqrt3}2\alpha_1+\frac12\alpha_2 = \frac54$, $\ \alpha_0+\frac12\alpha_1-\frac12\alpha_2 = \frac74$.`,
              },
              { text: r`The solution is $\alpha_0 = \frac32,\ \alpha_1 = 0,\ \alpha_2 = -\frac12$.` },
              { text: r`$\sin^2x = \frac{1-\cos2x}2$ shows that $p$ and $f$ are the same function.` },
            ],
            answer: r`$p(x) = \frac32-\frac12\cos2x$`,
          },
        },
        { kind: 'check', generator: 'trig-interpolation' },
      ],
    },
  ],
  formulas: [
    { title: 'Lagrange', body: r`$p = \sum y_i\ell_i,\quad\ell_i = \prod_{j\ne i}\frac{x-x_j}{x_i-x_j}$` },
    { title: 'Divided difference', body: r`$f[x_i..x_{i+k}] = \frac{f[x_{i+1}..x_{i+k}]-f[x_i..x_{i+k-1}]}{x_{i+k}-x_i}$` },
    { title: 'Error with $n$ nodes', body: r`$f-p_{n-1} = \frac{f^{(n)}(\xi)}{n!}\prod(x-x_i)$` },
    { title: 'Chebyshev nodes', body: r`$x_k = \frac{a+b}2+\frac{b-a}2\cos\frac{(2k+1)\pi}{2n}$` },
  ],
};

export const quadrature: Topic = {
  id: 'quadrature',
  title: 'Numerical integration and differentiation',
  short: 'Integration',
  sheets: [3, 6],
  blurb: 'Trapezoids, Gauss points and difference formulas, always with an error estimate.',
  lessons: [
    {
      id: 'trapezoid',
      title: 'The trapezoidal rule',
      minutes: 9,
      goal: 'Use the composite rule and find how many intervals you need.',
      book: '19.5',
      blocks: [
        { kind: 'text', body: r`Replace the curve by straight lines, and add the areas of the trapezoids.` },
        {
          kind: 'visual',
          title: 'Refine the grid',
          body: r`Double $n$, and see that the error is divided by about 4.`,
          visual: { id: 'quadrature', props: { fn: 'bump', rule: 'trapezoid', n: 2 } },
        },
        {
          kind: 'formula',
          title: 'Composite trapezoidal rule',
          body: r`$$T_n = \frac h2\big(f(x_0)+f(x_n)\big)+h\sum_{i=1}^{n-1}f(x_i),\quad h = \frac{b-a}n\qquad|I-T_n|\le\frac{(b-a)^3}{12n^2}\max|f''|$$`,
        },
        {
          kind: 'recipe',
          title: 'How to find the number of intervals',
          steps: [
            r`Find $f''$, and an upper bound $M$ for $|f''|$ on $[a,b]$. It does not have to be sharp.`,
            r`Require $\frac{(b-a)^3M}{12n^2}\le\text{tol}$.`,
            'Solve for $n$ and round **up**.',
          ],
        },
        {
          kind: 'example',
          worked: {
            title: r`One trapezoid for $(\ln x)^2$`,
            problem: r`Approximate $\int_{1/e}^e(\ln x)^2dx$ with one trapezoid, and bound the error.`,
            steps: [
              {
                text: r`Both end values are 1, so $I_h = e-\frac1e\approx2.350$.`,
                visual: { id: 'quadrature', props: { fn: 'logsq', rule: 'trapezoid', n: 1 } },
              },
              { text: r`The exact value is $e-\frac5e\approx0.879$, so the error is $\frac4e\approx1.47$.` },
              {
                text: r`$f'' = \frac{2(1-\ln x)}{x^2}$ is largest at $x = \frac1e$, with value $4e^2$. The bound is 31.98.`,
                visual: { id: 'quadrature', props: { fn: 'logsq', rule: 'trapezoid', n: 8 } },
              },
            ],
            answer: r`The error 1.47 is below the bound 31.98, which is a worst case.`,
          },
        },
        {
          kind: 'text',
          body: r`**Also in the book:** Simpson's rule fits parabolas instead of lines. It has error $O(h^4)$ and is exact for polynomials up to degree 3. Try it in the figure.`,
        },
        { kind: 'check', generator: 'composite-trapezoid' },
        { kind: 'check', generator: 'trapezoid-intervals' },
      ],
    },
    {
      id: 'gauss',
      title: 'Gauss–Legendre quadrature',
      minutes: 7,
      goal: 'Move a Gauss rule from $[-1,1]$ to any interval and use it.',
      book: '19.5',
      blocks: [
        {
          kind: 'text',
          body: r`The trapezoidal rule uses fixed nodes. Gauss also chooses **where** to evaluate $f$. With $n$ nodes the rule is exact for all polynomials up to degree $2n-1$.`,
        },
        {
          kind: 'formula',
          title: 'Three-point rule',
          body: r`$$\int_{-1}^1f(t)dt\approx\tfrac59f\!\left(-\sqrt{\tfrac35}\right)+\tfrac89f(0)+\tfrac59f\!\left(\sqrt{\tfrac35}\right)$$`,
        },
        {
          kind: 'visual',
          title: 'Few points, high accuracy',
          body: 'Compare the three-point Gauss rule with the trapezoidal rule.',
          visual: { id: 'quadrature', props: { fn: 'bump', rule: 'gauss3', n: 1 } },
        },
        {
          kind: 'recipe',
          title: r`How to use it on $[a,b]$`,
          steps: [
            r`Move the nodes: $x = \frac{b-a}2t+\frac{a+b}2$.`,
            r`Evaluate $f$ at the moved nodes. The weights do not change.`,
            r`Add, and multiply by $\frac{b-a}2$.`,
          ],
        },
        { kind: 'warning', body: r`Do not forget the factor $\frac{b-a}2$. It comes from $dx = \frac{b-a}2dt$.` },
        { kind: 'check', generator: 'gauss-legendre' },
      ],
    },
    {
      id: 'error-estimates',
      title: 'Error estimates without the exact answer',
      minutes: 6,
      goal: 'Estimate the error by comparing two approximations.',
      book: '19.5',
      blocks: [
        {
          kind: 'text',
          body: r`In practice you do not know $I$. But if you know that the error behaves like $m^{-p}$, two approximations are enough to estimate it. This is also how adaptive methods decide where to refine.`,
        },
        {
          kind: 'recipe',
          title: 'How to derive it',
          steps: [
            r`Halving the interval divides the error by $2^p$: $E_1\approx2^pE_2$.`,
            r`Subtract, so that $I$ disappears: $E_1-E_2 = Q_2-Q_1$.`,
            r`So $E_2\approx\frac{Q_2-Q_1}{2^p-1}$.`,
          ],
        },
        {
          kind: 'formula',
          title: 'Two important cases',
          body: r`Trapezoidal rule ($p=2$): $E_2\approx\frac13(T_2-T_1)$. Three-point Gauss ($p=6$): $E_2\approx\frac1{63}(G_2-G_1)$.`,
        },
        { kind: 'check', generator: 'error-estimate' },
      ],
    },
    {
      id: 'differentiation',
      title: 'Numerical differentiation',
      minutes: 8,
      goal: 'Find the order and error term of a difference formula, and construct one.',
      book: '19.5',
      blocks: [
        {
          kind: 'text',
          body: r`A difference formula combines values of $u$ near $x$. Taylor expansion shows what is left when the wanted derivative is taken out.`,
        },
        {
          kind: 'recipe',
          title: 'How to analyse a formula',
          steps: [
            r`Expand every $u(x+kh)$ around $x$: $u+khu'+\frac{(kh)^2}2u''+\frac{(kh)^3}6u'''+\dots$`,
            r`Collect the coefficients of $u,\ u',\ u''$ and so on.`,
            'Everything below the wanted derivative must cancel, and its own coefficient must be 1.',
            'The first term that is left over is the error. Its power of $h$ is the **order**.',
          ],
        },
        {
          kind: 'example',
          worked: {
            title: 'A one-sided formula',
            problem: r`Find the order of $u'(x)\approx\frac{-3u(x)+4u(x+h)-u(x+2h)}{2h}$.`,
            steps: [
              { text: r`$u$: $-3+4-1 = 0$ ✓ $\quad u'$: $4h-2h = 2h$ ✓` },
              { text: r`$u''$: $4\cdot\frac{h^2}2-\frac{4h^2}2 = 0$, so one more order for free.` },
              { text: r`$u'''$: $4\cdot\frac{h^3}6-\frac{8h^3}6 = -\frac23h^3$. Divide by $2h$: $-\frac13h^2$.` },
            ],
            answer: r`$u' = \text{formula}+\frac13h^2u'''+\dots$, so the order is 2`,
          },
        },
        { kind: 'check', generator: 'difference-order' },
        { kind: 'check', generator: 'difference-weights' },
      ],
    },
  ],
  formulas: [
    { title: 'Trapezoidal rule', body: r`$T_n = \frac h2(f_0+f_n)+h\sum f_i,\quad|E|\le\frac{(b-a)^3}{12n^2}\max|f''|$` },
    { title: 'Simpson', body: r`$\frac h3(f_0+4f_1+2f_2+\dots+4f_{2m-1}+f_{2m}),\quad E = O(h^4)$` },
    {
      title: 'Gauss, 3 points',
      body: r`$t = 0,\pm\sqrt{3/5},\ w = \frac89,\frac59,\frac59,\quad E = \frac{(b-a)^7}{2016000}f^{(6)}(\xi)$`,
    },
    { title: 'Moving to $[a,b]$', body: r`$x = \frac{b-a}2t+\frac{a+b}2$, factor $\frac{b-a}2$` },
    { title: 'Error estimate', body: r`$E_2\approx\frac{Q_2-Q_1}{2^p-1}$` },
  ],
};

export const roots: Topic = {
  id: 'roots',
  title: 'Nonlinear equations',
  short: 'Equations',
  sheets: [4],
  blurb: 'Bisection, fixed-point iteration and Newton: when they converge, and how fast.',
  lessons: [
    {
      id: 'bisection',
      title: 'Bisection',
      minutes: 6,
      goal: 'Do bisection by hand and find the number of iterations in advance.',
      book: '19.2',
      blocks: [
        {
          kind: 'text',
          body: r`If $f$ is continuous and changes sign on $[a,b]$, there is a root between. Cut the interval in half, and keep the half where the sign changes.`,
        },
        {
          kind: 'visual',
          title: 'Halve the interval',
          body: 'Step through the iterations. The error bound is half the length of the interval.',
          visual: { id: 'bisection', props: { fn: 'course', step: 0 } },
        },
        {
          kind: 'formula',
          title: 'Error bound',
          body: r`$$|\tilde x_n-x^*|\le\frac{b-a}{2^{n+1}}$$`,
          note: r`$\tilde x_n$ is the midpoint after $n$ iterations.`,
        },
        {
          kind: 'warning',
          body: r`Bisection only finds roots where $f$ **changes sign**. The function in the figure also has a double root at $x = 2$, where it only touches the axis. Bisection never sees it.`,
        },
        { kind: 'check', generator: 'bisection-count' },
        { kind: 'check', generator: 'bisection-steps' },
      ],
    },
    {
      id: 'fixed-point',
      title: 'Fixed-point iteration',
      minutes: 9,
      goal: r`Decide from $g'$ if an iteration converges, and bound the error.`,
      book: '19.2',
      blocks: [
        {
          kind: 'text',
          body: r`Rewrite $f(x) = 0$ as $x = g(x)$, and repeat $x_{k+1} = g(x_k)$. Near the solution, each step multiplies the error by about $g'(x^*)$.`,
        },
        {
          kind: 'visual',
          title: 'The cobweb',
          body: r`Go up to the curve, then across to the line $y = x$, and repeat. Try different functions and starting points.`,
          visual: { id: 'cobweb', props: { g: 'cos', x0: 0.2, steps: 8 } },
        },
        {
          kind: 'formula',
          title: 'Convergence',
          body: r`If $|g'(x)|\le L<1$ on an interval that the iteration stays in, it converges, and $$|x_{k+1}-x^*|\le\frac L{1-L}|x_{k+1}-x_k|$$`,
        },
        {
          kind: 'recipe',
          title: 'How to judge a rewriting',
          steps: [
            r`Find $g'(x)$.`,
            r`Insert the root (or an interval around it).`,
            r`$|g'|<1$: converges. The smaller, the faster. $|g'|>1$: moves away. $|g'| = 1$: no conclusion.`,
          ],
        },
        {
          kind: 'example',
          worked: {
            title: 'One equation, three behaviours',
            problem: r`$x^3-3x+2 = (x-1)^2(x+2) = 0$ is iterated from $x_0 = 4$ with three different $g$.`,
            steps: [
              {
                text: r`$g_1 = \frac{x^3+2}3$ has $g_1'(x) = x^2>1$ here. It diverges.`,
                visual: { id: 'cobweb', props: { g: 'g1', x0: 1.6, steps: 6 } },
              },
              {
                text: r`$g_2 = \sqrt[3]{3x-2}$ creeps towards the double root 1, where $g_2' = 1$. It takes 1005 iterations.`,
                visual: { id: 'cobweb', props: { g: 'g2', x0: 4, steps: 14 } },
              },
              {
                text: r`$g_3 = \frac{4x-2}{x^2+1}$ jumps past 1 and ends at $-2$, where $|g_3'| = \frac45$.`,
                visual: { id: 'cobweb', props: { g: 'g3', x0: 4, steps: 14 } },
              },
            ],
            answer: r`For the root $-2$, $g_2$ is best: $|g_2'(-2)| = \frac14$.`,
          },
        },
        { kind: 'check', generator: 'fixed-point-convergence' },
        { kind: 'check', generator: 'contraction-bound' },
      ],
    },
    {
      id: 'newton',
      title: 'Newton’s method',
      minutes: 6,
      goal: 'Do Newton steps by hand, and know when the method is fast.',
      book: '19.2',
      blocks: [
        { kind: 'text', body: r`Replace the curve by its tangent, and go to the point where the tangent crosses the axis.` },
        {
          kind: 'visual',
          title: 'Follow the tangent',
          body: r`Drag the starting point and step forward. For $\arctan x$, start further out than about 1.39 and see what happens.`,
          visual: { id: 'newton', props: { fn: 'omega', x0: 2, step: 1 } },
        },
        {
          kind: 'formula',
          title: 'Newton’s method',
          body: r`$$x_{k+1} = x_k-\frac{f(x_k)}{f'(x_k)}$$`,
          note: r`Quadratic convergence near a simple root: the number of correct digits roughly doubles in each step. At a double root it is only linear.`,
        },
        { kind: 'check', generator: 'newton-steps' },
      ],
    },
    {
      id: 'newton-systems',
      title: 'Newton for systems',
      minutes: 6,
      goal: 'Do one Newton step for two equations with two unknowns.',
      blocks: [
        {
          kind: 'text',
          body: r`With several unknowns, the Jacobian matrix $J$ takes the place of $f'$. Instead of dividing, you solve a linear system.`,
        },
        { kind: 'formula', title: 'One step', body: r`$$J(x_k)\,\Delta = -F(x_k),\qquad x_{k+1} = x_k+\Delta$$` },
        {
          kind: 'recipe',
          title: 'How to do a step by hand',
          steps: [
            'Write $F$ and the Jacobian: one row for each equation, one column for each unknown.',
            r`Insert $x_k$ in both.`,
            r`Solve the $2\times2$ system for $\Delta$.`,
            r`Add $\Delta$ to $x_k$.`,
          ],
        },
        { kind: 'check', generator: 'newton-system' },
      ],
    },
  ],
  formulas: [
    { title: 'Bisection', body: r`$|\tilde x_n-x^*|\le\frac{b-a}{2^{n+1}}$` },
    { title: 'Fixed point', body: r`$|g'|\le L<1:\ |x_{k+1}-x^*|\le\frac L{1-L}|x_{k+1}-x_k|$` },
    { title: 'Newton', body: r`$x_{k+1} = x_k-f(x_k)/f'(x_k)$` },
    { title: 'Newton for systems', body: r`$J\Delta = -F,\ x_{k+1} = x_k+\Delta$` },
  ],
};

export const odes: Topic = {
  id: 'odes',
  title: 'Numerical methods for ODEs',
  short: 'ODE solvers',
  sheets: [7, 8],
  blurb: 'Euler, Heun and Runge–Kutta methods: steps by hand, order, step size control and stability.',
  lessons: [
    {
      id: 'euler-heun',
      title: 'Euler and Heun',
      minutes: 8,
      goal: 'Do steps with both methods, and explain why Heun is better.',
      book: '21.1',
      blocks: [
        {
          kind: 'text',
          body: r`$y' = f(t,y)$ gives a slope at every point in the plane. **Euler** follows the slope at the start of the step. **Heun** also looks at the slope at the end, and uses the average.`,
        },
        {
          kind: 'visual',
          title: 'One step, stage by stage',
          body: 'Change the method, and step through the stages.',
          visual: { id: 'stages', props: { method: 'heun', stage: 1 } },
        },
        {
          kind: 'formula',
          title: 'The methods',
          body: r`Euler: $y_{n+1} = y_n+hf(t_n,y_n)$, global error $O(h)$. $$\text{Heun: }\ k_1 = f(t_n,y_n),\quad k_2 = f(t_n+h,\,y_n+hk_1),\quad y_{n+1} = y_n+\tfrac h2(k_1+k_2),\quad O(h^2)$$`,
        },
        {
          kind: 'visual',
          title: 'Whole solutions',
          body: r`Halve $h$ and compare the errors at the end.`,
          visual: { id: 'methods', props: { h: 0.5 } },
        },
        { kind: 'warning', body: r`In $k_2$, both arguments change: $t_n+h$ **and** $y_n+hk_1$.` },
        { kind: 'check', generator: 'euler-steps' },
        { kind: 'check', generator: 'heun-step' },
      ],
    },
    {
      id: 'runge-kutta',
      title: 'Runge–Kutta and Butcher tableaux',
      minutes: 9,
      goal: 'Read a tableau and do a step with it.',
      book: '21.1',
      blocks: [
        {
          kind: 'text',
          body: r`A Runge–Kutta method samples the slope at several points, and combines them. A **Butcher tableau** holds all the coefficients.`,
        },
        {
          kind: 'formula',
          title: 'From tableau to method',
          body: r`$$\begin{array}{c|c}c&A\\\hline&b^T\end{array}\qquad k_i = f\Big(t_n+c_ih,\ y_n+h\sum_ja_{ij}k_j\Big),\qquad y_{n+1} = y_n+h\sum_ib_ik_i$$`,
          note: r`Each row of $A$ adds up to $c_i$. Use this to check what you have written.`,
        },
        {
          kind: 'recipe',
          title: 'How to do a step',
          steps: [
            r`Row 1: $k_1 = f(t_n,y_n)$.`,
            r`Row $i$: go to time $t_n+c_ih$. The $y$-value is $y_n$ plus $h$ times the combination in the row.`,
            r`When all the $k_i$ are found, combine them with the bottom row.`,
          ],
        },
        {
          kind: 'example',
          worked: {
            title: 'Ralston’s method',
            problem: r`One step for $y' = t^3e^{-y/2}$, $y(0) = 0$, $h = 0.48$. Here $c = (0,\frac12,\frac34)$, $a_{21} = \frac12$, $a_{32} = \frac34$ and $b = (\frac29,\frac13,\frac49)$.`,
            steps: [
              { text: r`$k_1 = f(0,0) = 0$.`, visual: { id: 'stages', props: { method: 'ralston3', stage: 1 } } },
              {
                text: r`$k_2 = f(0.24,\ 0.24k_1) = 0.24^3 = 0.013824$.`,
                visual: { id: 'stages', props: { method: 'ralston3', stage: 2 } },
              },
              {
                text: r`$k_3 = f(0.36,\ 0.36k_2) = 0.36^3e^{-0.002488} = 0.046540$.`,
                visual: { id: 'stages', props: { method: 'ralston3', stage: 3 } },
              },
              { text: r`$y_1 = 0.48(\frac13k_2+\frac49k_3)$.`, visual: { id: 'stages', props: { method: 'ralston3', stage: 4 } } },
            ],
            answer: r`$y_1\approx0.012140$`,
          },
        },
        { kind: 'check', generator: 'rk-tableau-step' },
      ],
    },
    {
      id: 'order-conditions',
      title: 'Order conditions',
      minutes: 7,
      goal: 'Find the order of a method from its tableau.',
      blocks: [
        {
          kind: 'text',
          body: r`A method has order $p$ when the global error is $O(h^p)$. You find the order by checking conditions on the coefficients, one order at a time.`,
        },
        {
          kind: 'formula',
          title: 'The conditions',
          body: r`$$\begin{aligned}p\ge1:&\ \sum b_i = 1\\p\ge2:&\ \sum b_ic_i = \tfrac12\\p\ge3:&\ \sum b_ic_i^2 = \tfrac13,\quad\sum b_ia_{ij}c_j = \tfrac16\\p\ge4:&\ \sum b_ic_i^3 = \tfrac14,\quad\sum b_ic_ia_{ij}c_j = \tfrac18,\quad\sum b_ia_{ij}c_j^2 = \tfrac1{12},\quad\sum b_ia_{ij}a_{jk}c_k = \tfrac1{24}\end{aligned}$$`,
        },
        {
          kind: 'warning',
          body: r`The number of stages is only an **upper limit**. The four-stage method in exercise 8.2 has order 2, not 4, because $\sum b_ic_i^2 = \frac38$. The official solution gets this wrong.`,
        },
        {
          kind: 'recipe',
          title: 'How to do it quickly',
          steps: [
            r`Make a small table with $b_i$, $c_i$, $b_ic_i$ and $b_ic_i^2$.`,
            'Stop at the first condition that fails.',
            r`For $\sum b_ia_{ij}c_j$: first find $\sum_ja_{ij}c_j$ for each row, then weight with $b_i$.`,
          ],
        },
        { kind: 'check', generator: 'rk-order' },
      ],
    },
    {
      id: 'adaptive',
      title: 'Adaptive step size',
      minutes: 5,
      goal: 'Accept or reject a step, and compute the next step size.',
      book: '21.1',
      blocks: [
        {
          kind: 'text',
          body: r`Take the step with two methods of different order that share their stages. The difference between the results estimates the error.`,
        },
        {
          kind: 'formula',
          title: 'New step size',
          body: r`$$\hat\epsilon = |y_{n+1}-y^*_{n+1}| = h\Big|\sum(b_i-b_i^*)k_i\Big|,\qquad h_{\text{new}} = \gamma\left(\frac{\text{tol}}{\hat\epsilon}\right)^{\frac1{p+1}}h$$`,
          note: r`$p$ is the **lowest** order of the two. $\gamma\approx0.9$ is a safety factor.`,
        },
        {
          kind: 'recipe',
          title: 'How to decide',
          steps: [
            r`$\hat\epsilon\le\text{tol}$: accept, and continue from the new point.`,
            r`$\hat\epsilon>\text{tol}$: reject, and repeat the step from the same point.`,
            r`In both cases, use $h_{\text{new}}$ next.`,
          ],
        },
        { kind: 'check', generator: 'adaptive-step' },
      ],
    },
    {
      id: 'stability',
      title: 'Stability',
      minutes: 8,
      goal: 'Find the stability function and the largest stable step.',
      book: '21.1',
      blocks: [
        {
          kind: 'text',
          body: r`The solution of $y' = \lambda y$ with $\lambda<0$ dies out. A numerical solution can grow instead, if the step is too large. Accuracy is then not the issue: the method is **unstable**.`,
        },
        {
          kind: 'formula',
          title: 'Stability function',
          body: r`Used on $y' = \lambda y$, a Runge–Kutta method gives $y_{n+1} = R(z)y_n$ with $z = \lambda h$. The stability region is $\{z\in\mathbb C:|R(z)|\le1\}$.`,
        },
        {
          kind: 'visual',
          title: 'Move z around',
          body: r`Drag $z$ in the plane. Inside the coloured region the numerical solution stays bounded.`,
          visual: { id: 'stability', props: { method: 'euler', z: -1.5 } },
        },
        {
          kind: 'recipe',
          title: 'How to find the largest step',
          steps: [
            r`Insert $f = \lambda y$ in the stages and collect powers of $z = \lambda h$. For $s = p\le4$ stages you get $1+z+\frac{z^2}2+\dots$ up to $z^p$.`,
            r`Solve $|R(z)| = 1$ on the negative axis: $z = -2$ for orders 1 and 2, $-2.513$ for order 3 and $-2.785$ for order 4.`,
            r`$h_{\max} = |z|/|\lambda|$.`,
          ],
        },
        { kind: 'check', generator: 'stability-function' },
      ],
    },
    {
      id: 'ode-systems',
      title: 'Systems and higher-order equations',
      minutes: 7,
      goal: 'Rewrite a second-order ODE as a system and do a step.',
      book: '21.3',
      blocks: [
        {
          kind: 'text',
          body: r`All the methods are written for first-order equations. A second-order equation becomes two first-order ones when you give the velocity its own name.`,
        },
        {
          kind: 'recipe',
          title: 'How to rewrite',
          steps: [
            r`Let $u_1 = y$ and $u_2 = y'$.`,
            r`The first equation is always $u_1' = u_2$.`,
            r`Solve the ODE for $y''$, and replace $y$ and $y'$. That gives $u_2'$.`,
            'Translate the initial values.',
          ],
        },
        {
          kind: 'visual',
          title: 'A pendulum with three methods',
          body: r`$\theta'' = -9.81\sin\theta$. The exact motion conserves energy. Euler adds energy in every step.`,
          visual: { id: 'pendulum', props: { h: 0.05 } },
        },
        { kind: 'warning', body: 'Compute all the slopes from the **old** values before you update anything.' },
        { kind: 'check', generator: 'system-euler' },
      ],
    },
    {
      id: 'lipschitz',
      title: 'Lipschitz continuity',
      minutes: 4,
      goal: r`Decide if $f(t,y)$ is Lipschitz in $y$.`,
      book: '1.7',
      blocks: [
        {
          kind: 'text',
          body: r`$f$ is Lipschitz in $y$ if one constant $L$ works for all points: $|f(t,y_1)-f(t,y_2)|\le L|y_1-y_2|$. Then the initial value problem has a unique solution, and the numerical methods converge.`,
        },
        {
          kind: 'recipe',
          title: 'How to decide',
          steps: [
            r`Find $\frac{\partial f}{\partial y}$.`,
            'Is its absolute value bounded for **all** $t$ and $y$ in the region?',
            r`If yes, the bound is $L$. If no, $f$ is not Lipschitz there.`,
          ],
        },
        {
          kind: 'text',
          body: r`Read the region carefully. $e^{-t}\sin y$ is Lipschitz for $t\ge0$ with $L = 1$, but not for all $t\in\mathbb R$.`,
        },
        { kind: 'check', generator: 'lipschitz' },
      ],
    },
  ],
  formulas: [
    { title: 'Heun', body: r`$k_1 = f(t_n,y_n),\ k_2 = f(t_n+h,y_n+hk_1),\ y_{n+1} = y_n+\frac h2(k_1+k_2)$` },
    { title: 'RK4', body: r`$c = (0,\frac12,\frac12,1),\ a_{21} = a_{32} = \frac12,\ a_{43} = 1,\ b = (\frac16,\frac13,\frac13,\frac16)$` },
    { title: 'Order conditions', body: r`$\sum b_i = 1;\ \sum b_ic_i = \frac12;\ \sum b_ic_i^2 = \frac13,\ \sum b_ia_{ij}c_j = \frac16$` },
    { title: 'Step size', body: r`$h_{\text{new}} = \gamma(\text{tol}/\hat\epsilon)^{1/(p+1)}h$, lowest $p$` },
    { title: 'Stability on the real axis', body: r`Order 1 and 2: $z\ge-2$. Order 3: $z\ge-2.513$. RK4: $z\ge-2.785$` },
  ],
};
