import { r } from '../tex.ts';
import type { CourseProblem } from '../types.ts';

export const sheets1to4: CourseProblem[] = [
  {
    id: '1-1',
    sheet: 1,
    number: '1',
    title: 'Partial derivatives',
    topic: 'foundations',
    status: 'core',
    intro: r`For each $u(x,y,z)$, find $u_x,\ u_y,\ u_{zx},\ u_{xz},\ u_{zz}$.`,
    parts: [
      {
        label: 'a1',
        ask: r`$u = x^2 - y^2z^3$`,
        steps: [
          { text: r`$u_x = 2x$ and $u_y = -2yz^3$.` },
          { text: r`$u_z = -3y^2z^2$, so $u_{zx} = 0$ and $u_{zz} = -6y^2z$.`, why: r`$u_z$ does not contain $x$.` },
          { text: r`$u_{xz} = \partial_z(2x) = 0$, equal to $u_{zx}$ as Schwarz' theorem says.` },
        ],
        answer: r`$u_x = 2x,\ u_y = -2yz^3,\ u_{zx} = u_{xz} = 0,\ u_{zz} = -6y^2z$`,
      },
      {
        label: 'a2',
        ask: r`$u = \cos(xy) - 5z$`,
        steps: [
          { text: r`The chain rule gives $u_x = -y\sin(xy)$ and $u_y = -x\sin(xy)$.` },
          { text: r`$u_z = -5$ is constant, so all its derivatives are 0.` },
        ],
        answer: r`$u_x = -y\sin(xy),\ u_y = -x\sin(xy),\ u_{zx} = u_{xz} = u_{zz} = 0$`,
      },
      {
        label: 'a3',
        ask: r`$u = \ln(xz)\,e^{z^2+y}$`,
        steps: [
          { text: r`$u_x = \frac{z}{xz}e^{z^2+y} = \frac1xe^{z^2+y}$ and $u_y = \ln(xz)e^{z^2+y}$.` },
          { text: r`$u_z = \left(\frac1z+2z\ln(xz)\right)e^{z^2+y}$ by the product rule.` },
          { text: r`$u_{zx} = \frac{2z}{x}e^{z^2+y} = u_{xz}$.` },
          {
            text: r`Differentiate $u_z$ once more: $$u_{zz} = \left(-\frac1{z^2}+2\ln(xz)+2\right)e^{z^2+y}+2z\left(\frac1z+2z\ln(xz)\right)e^{z^2+y}$$`,
            why: r`Product rule again. The last term comes from $\partial_ze^{z^2+y} = 2ze^{z^2+y}$.`,
          },
        ],
        answer: r`$u_{xz} = \frac{2z}{x}e^{z^2+y},\quad u_{zz} = \left(4-\frac1{z^2}+2\ln(xz)+4z^2\ln(xz)\right)e^{z^2+y}$`,
      },
      {
        label: 'a4',
        ask: r`$u = -\dfrac{e^z}{\sqrt{x^2+y^2}}$`,
        steps: [
          { text: r`Write $u = -e^z(x^2+y^2)^{-1/2}$. Then $u_x = xe^z(x^2+y^2)^{-3/2}$, and by symmetry $u_y = ye^z(x^2+y^2)^{-3/2}$.` },
          {
            text: r`Differentiating with respect to $z$ changes nothing, since $\partial_ze^z = e^z$. So $u_{xz} = u_{zx} = u_x$ and $u_{zz} = u$.`,
          },
        ],
        answer: r`$u_x = \dfrac{xe^z}{(x^2+y^2)^{3/2}} = u_{xz} = u_{zx},\quad u_y = \dfrac{ye^z}{(x^2+y^2)^{3/2}},\quad u_{zz} = u$`,
      },
      {
        label: 'a5',
        ask: r`$u = xe^{-x}\sin y$`,
        steps: [
          { text: r`The product rule in $x$: $u_x = (e^{-x}-xe^{-x})\sin y = (1-x)e^{-x}\sin y$.` },
          { text: r`$u_y = xe^{-x}\cos y$. There is no $z$, so the remaining derivatives are 0.` },
        ],
        answer: r`$u_x = (1-x)e^{-x}\sin y,\ u_y = xe^{-x}\cos y,\ u_{zx} = u_{xz} = u_{zz} = 0$`,
        correction: {
          sheet: r`$u_x = e^{-z}\sin y$`,
          correct: r`$u_x = (1-x)e^{-x}\sin y$`,
          why: r`The solution sheet mistypes the function as $xe^{-z}\sin y$ and differentiates that. The line for $u_{xz}$ on the same sheet uses the right expression.`,
        },
      },
      {
        label: 'a6',
        ask: r`$u = \sqrt{z\ln(xy)}$`,
        steps: [
          { text: r`$u_x = \dfrac{z/x}{2\sqrt{z\ln(xy)}}$ and $u_y = \dfrac{z/y}{2\sqrt{z\ln(xy)}}$.`, why: r`$\partial_x\ln(xy) = 1/x$.` },
          { text: r`Write $u = \sqrt z\,\sqrt{\ln(xy)}$ to see the $z$-dependence: $u_{xz} = \dfrac{1}{4x\sqrt{z\ln(xy)}}$.` },
          { text: r`$u_{zz} = -\frac14z^{-3/2}\sqrt{\ln(xy)} = -\frac14(\ln(xy))^2(z\ln(xy))^{-3/2}$.` },
        ],
        answer: r`$u_x = \dfrac{z}{2x\sqrt{z\ln(xy)}},\ u_{xz} = u_{zx} = \dfrac{1}{4x\sqrt{z\ln(xy)}},\ u_{zz} = -\dfrac{\sqrt{\ln(xy)}}{4z^{3/2}}$`,
      },
      {
        label: 'b',
        ask: r`For $f:\mathbb R^m\to\mathbb R^m$, show that $(f_yf)_yf = f^Tf_{yy}f+f_y^2f$.`,
        steps: [
          { text: r`Work with component $i$: $(f_yf)^i = \sum_kf^i_kf^k$.` },
          { text: r`Differentiate with respect to $y_j$ with the product rule: $\sum_k\big(f^i_{kj}f^k+f^i_kf^k_j\big)$.` },
          { text: r`Multiply by $f^j$ and sum over $j$: $$\sum_{j,k}f^i_{kj}f^kf^j+\sum_{j,k}f^i_kf^k_jf^j$$` },
          {
            text: r`The first sum is component $i$ of $f^Tf_{yy}f$, and the second is component $i$ of $f_y^2f$.`,
            why: 'This identity is used to derive the order conditions for Runge–Kutta methods.',
          },
        ],
        answer: r`Both sides have the component $\sum_{j,k}(f^i_{kj}f^kf^j+f^i_kf^k_jf^j)$.`,
      },
    ],
  },
  {
    id: '1-2',
    sheet: 1,
    number: '2',
    title: 'Taylor polynomials',
    topic: 'foundations',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`Find all Taylor polynomials of $f(x) = 2x^4-x^3+2x^2-3x+1$ around $x_0 = \frac12$.`,
        steps: [
          {
            text: r`Differentiate: $f' = 8x^3-3x^2+4x-3$, $f'' = 24x^2-6x+4$, $f''' = 48x-6$, $f'''' = 48$.`,
            visual: { id: 'taylor', props: { fn: 'quartic', x0: 0.5, degree: 0 } },
          },
          {
            text: r`At $x_0 = \frac12$: $f = 0,\ f' = -\frac34,\ f'' = 7,\ f''' = 18,\ f'''' = 48$.`,
            visual: { id: 'taylor', props: { fn: 'quartic', x0: 0.5, degree: 1 } },
          },
          {
            text: r`Divide by the factorials: the coefficients are $0,\ -\frac34,\ \frac72,\ 3,\ 2$.`,
            visual: { id: 'taylor', props: { fn: 'quartic', x0: 0.5, degree: 2 } },
          },
          { text: r`$P_4 = f$ exactly, because $f$ has degree 4.`, visual: { id: 'taylor', props: { fn: 'quartic', x0: 0.5, degree: 4 } } },
        ],
        answer: r`$P_4(x) = -\frac34(x-\frac12)+\frac72(x-\frac12)^2+3(x-\frac12)^3+2(x-\frac12)^4$. Cut it earlier for $P_0,\dots,P_3$.`,
      },
      {
        label: 'b',
        ask: r`Find the Taylor series of $e^{3x-1}$ around $x_0 = \frac13$.`,
        steps: [
          {
            text: r`$f^{(n)}(x) = 3^ne^{3x-1}$, since each derivative brings out a factor 3.`,
            visual: { id: 'taylor', props: { fn: 'exp3', x0: 0.333, degree: 2 } },
          },
          { text: r`At $x_0 = \frac13$ the exponent is 0, so $f^{(n)}(x_0) = 3^n$.` },
        ],
        answer: r`$\displaystyle\sum_{n=0}^\infty\frac{3^n}{n!}\left(x-\tfrac13\right)^n$`,
      },
    ],
  },
  {
    id: '1-3',
    sheet: 1,
    number: '3',
    title: 'Norms and condition number',
    topic: 'foundations',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`$\tilde x$ is an approximate solution of $Ax=b$ and $r = b-A\tilde x$. Show that $\dfrac{\|x-\tilde x\|}{\|x\|}\le\kappa(A)\dfrac{\|r\|}{\|b\|}$.`,
        steps: [
          { text: r`$r = Ax-A\tilde x = A(x-\tilde x)$, so $x-\tilde x = A^{-1}r$ and $\|x-\tilde x\|\le\|A^{-1}\|\|r\|$.` },
          { text: r`$\|b\| = \|Ax\|\le\|A\|\|x\|$, so $\dfrac1{\|x\|}\le\dfrac{\|A\|}{\|b\|}$.` },
          { text: r`Multiply the two inequalities.` },
        ],
        answer: r`$\dfrac{\|x-\tilde x\|}{\|x\|}\le\|A\|\|A^{-1}\|\dfrac{\|r\|}{\|b\|} = \kappa(A)\dfrac{\|r\|}{\|b\|}$`,
      },
      {
        label: 'b',
        ask: r`Let $R = AX-I$. Show that $X$ is non-singular if $\|R\|<1$.`,
        steps: [
          { text: r`Suppose $Xv = 0$ for some $v$. Then $Rv = AXv-v = -v$.` },
          { text: r`So $\|v\| = \|Rv\|\le\|R\|\|v\|$. Since $\|R\|<1$, this forces $v = 0$.` },
          {
            text: r`Only $v=0$ solves $Xv=0$, so the square matrix $X$ is non-singular.`,
            why: r`The solution sheet instead uses the geometric series $(I+R)^{-1} = \sum(-1)^nR^n$. Both proofs are fine.`,
          },
        ],
        answer: r`$Xv = 0$ implies $v = 0$, so $X$ is non-singular.`,
      },
    ],
  },
  {
    id: '1-4',
    sheet: 1,
    number: '4',
    title: 'Inner products',
    topic: 'foundations',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`Show that $\|v_i\|^2\|v_j\|^2-\langle v_i,v_j\rangle^2\ge0$, with equality exactly when the vectors are parallel.`,
        steps: [
          {
            text: r`For every $t$: $0\le\|v_i-tv_j\|^2 = \|v_i\|^2-2t\langle v_i,v_j\rangle+t^2\|v_j\|^2$.`,
            visual: { id: 'vectors', props: { a: [2, 1.5], b: [2.5, 0.3] } },
          },
          {
            text: r`A second-degree polynomial in $t$ that is never negative has discriminant $\le0$: $4\langle v_i,v_j\rangle^2-4\|v_i\|^2\|v_j\|^2\le0$.`,
          },
          {
            text: r`Equality means there is a double root $t_0$ with $\|v_i-t_0v_j\| = 0$, that is $v_i = t_0v_j$. Conversely, parallel vectors give equality.`,
            visual: { id: 'vectors', props: { a: [1.5, 0.9], b: [2.5, 1.5] } },
          },
        ],
        answer: r`This is the Cauchy–Schwarz inequality.`,
      },
      {
        label: 'b',
        ask: r`Show that the Gram matrix $A_{ij} = \langle v_i,v_j\rangle$ of linearly independent vectors is symmetric positive definite.`,
        steps: [
          { text: r`Symmetric: $\langle v_i,v_j\rangle = \langle v_j,v_i\rangle$.` },
          { text: r`$x^TAx = \sum_{i,j}x_i\langle v_i,v_j\rangle x_j = \big\|\sum_ix_iv_i\big\|^2\ge0$.` },
          { text: r`It is 0 only if $\sum x_iv_i = 0$, and then all $x_i = 0$ because the vectors are independent.` },
        ],
        answer: r`$x^TAx = \|\sum x_iv_i\|^2>0$ for $x\ne0$.`,
      },
    ],
  },
  {
    id: '2-1',
    sheet: 2,
    number: '1',
    title: 'Lagrange interpolation',
    topic: 'interpolation',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`Find the cardinal functions for $x_0 = 3,\ x_1 = -1,\ x_2 = 0$.`,
        steps: [
          {
            text: r`$\ell_0$ is zero at $-1$ and $0$: $\ell_0 = \dfrac{(x+1)x}{(3+1)(3-0)} = \dfrac{x(x+1)}{12}$.`,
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
            text: r`$\ell_1$ is zero at $3$ and $0$: $\ell_1 = \dfrac{(x-3)x}{(-1-3)(-1)} = \dfrac{x(x-3)}{4}$.`,
            visual: {
              id: 'interpolation',
              props: {
                points: [
                  [3, 0],
                  [-1, 1],
                  [0, 0],
                ],
                show: 'cardinals',
              },
            },
          },
          {
            text: r`$\ell_2$ is zero at $3$ and $-1$: $\ell_2 = \dfrac{(x-3)(x+1)}{(-3)(1)}$.`,
            visual: {
              id: 'interpolation',
              props: {
                points: [
                  [3, 0],
                  [-1, 0],
                  [0, 1],
                ],
                show: 'cardinals',
              },
            },
          },
        ],
        answer: r`$\ell_0 = \frac{x(x+1)}{12},\quad\ell_1 = \frac{x(x-3)}4,\quad\ell_2 = -\frac{(x-3)(x+1)}3$`,
      },
      {
        label: 'b, c',
        ask: r`Show that $\ell_i(x_j) = \delta_{ij}$, and that $p_n = \sum y_i\ell_i$ is the interpolation polynomial.`,
        steps: [
          { text: r`At $x = x_i$ every factor $\frac{x_i-x_j}{x_i-x_j}$ is 1. At $x = x_j$ with $j\ne i$ one factor is 0.` },
          { text: r`Each $\ell_i$ is a product of $n$ linear factors, so $p_n$ has degree at most $n$.` },
          { text: r`$p_n(x_j) = \sum_iy_i\delta_{ij} = y_j$. The interpolating polynomial is unique, so this is it.` },
        ],
        answer: r`$p_n(x_j) = \sum_iy_i\ell_i(x_j) = y_j$ for all $j$.`,
      },
      {
        label: 'd',
        ask: r`Interpolate $(3,4),\ (-1,6),\ (0,2)$.`,
        steps: [
          {
            text: r`$p = 4\ell_0+6\ell_1+2\ell_2 = \frac{x(x+1)}3+\frac{3x(x-3)}2-\frac{2(x-3)(x+1)}3$.`,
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
          { text: r`Common denominator 6: $\dfrac{2x^2+2x+9x^2-27x-4x^2+8x+12}{6}$.` },
        ],
        answer: r`$p(x) = \dfrac{7x^2-17x+12}{6}$`,
      },
    ],
  },
  {
    id: '2-2',
    sheet: 2,
    number: '2',
    title: 'Trigonometric interpolation',
    topic: 'interpolation',
    status: 'core',
    intro: r`$f(x) = 1+\sin^2x$ is sampled at $x = 0,\ \frac\pi6,\ \frac\pi3$ with values $1,\ \frac54,\ \frac74$. Find $p = \alpha_0+\alpha_1\cos x+\alpha_2\cos2x$ through the points.`,
    parts: [
      {
        label: 'a',
        ask: 'Find the coefficients.',
        steps: [
          {
            text: r`Insert the nodes: $$\begin{aligned}\alpha_0+\alpha_1+\alpha_2&=1\\\alpha_0+\tfrac{\sqrt3}2\alpha_1+\tfrac12\alpha_2&=\tfrac54\\\alpha_0+\tfrac12\alpha_1-\tfrac12\alpha_2&=\tfrac74\end{aligned}$$`,
          },
          {
            text: r`Eliminate $\alpha_0$: $\left(1-\frac{\sqrt3}2\right)\alpha_1+\frac12\alpha_2 = -\frac14$ and $\frac12\alpha_1+\frac32\alpha_2 = -\frac34$.`,
          },
          { text: r`Both are satisfied by $\alpha_1 = 0$ and $\alpha_2 = -\frac12$. Then $\alpha_0 = \frac32$.` },
        ],
        answer: r`$\alpha_0 = \frac32,\ \alpha_1 = 0,\ \alpha_2 = -\frac12$`,
      },
      {
        label: 'b',
        ask: r`Show that $p(x) = f(x)$ for all $x$.`,
        steps: [{ text: r`$\sin^2x = \frac{1-\cos2x}2$, so $1+\sin^2x = \frac32-\frac12\cos2x$.` }],
        answer: r`$f(x) = \frac32-\frac12\cos2x = p(x)$`,
      },
    ],
  },
  {
    id: '2-3',
    sheet: 2,
    number: '3',
    title: 'Polynomial interpolation',
    topic: 'interpolation',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`Find the cardinal functions for the nodes $-1,0,1,2$.`,
        steps: [
          {
            text: r`For each $i$, put the other three nodes on top, and divide by the value at $x_i$. The denominators are $-6,\ 2,\ -2,\ 6$.`,
          },
        ],
        answer: r`$\ell_0 = -\frac{x(x-1)(x-2)}6,\ \ell_1 = \frac{(x+1)(x-1)(x-2)}2,\ \ell_2 = -\frac{x(x+1)(x-2)}2,\ \ell_3 = \frac{x(x+1)(x-1)}6$`,
      },
      {
        label: 'b',
        ask: r`Interpolate $f(x) = 2^{x^2-x-4}$ in these nodes.`,
        steps: [
          {
            text: r`$f(-1) = f(2) = 2^{-2} = \frac14$ and $f(0) = f(1) = 2^{-4} = \frac1{16}$.`,
            visual: {
              id: 'interpolation',
              props: {
                points: [
                  [-1, 0.25],
                  [0, 0.0625],
                  [1, 0.0625],
                  [2, 0.25],
                ],
              },
            },
          },
          {
            text: r`$\frac14(\ell_0+\ell_3) = \frac{x(x-1)}8$ and $\frac1{16}(\ell_1+\ell_2) = -\frac{(x+1)(x-2)}{32}$.`,
            why: 'The symmetry of the data makes the cubic terms cancel.',
          },
          { text: r`Add: $\dfrac{4x^2-4x-x^2+x+2}{32}$.` },
        ],
        answer: r`$p(x) = \dfrac{3x^2-3x+2}{32}$`,
      },
    ],
  },
  {
    id: '2-4',
    sheet: 2,
    number: '4',
    title: 'Newton interpolation',
    topic: 'interpolation',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`Set up the divided differences of $f(x) = 3^{-(x-1)^2}$ at $-1,0,1,2$.`,
        steps: [
          {
            text: r`Values: $\frac1{81},\ \frac13,\ 1,\ \frac13$.`,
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
          { text: r`First differences: $\frac13-\frac1{81} = \frac{26}{81}$, then $\frac23$ and $-\frac23$.` },
          {
            text: r`Second differences: $\frac12\left(\frac23-\frac{26}{81}\right) = \frac{14}{81}$ and $\frac12\left(-\frac23-\frac23\right) = -\frac23$.`,
          },
          { text: r`Third: $\frac13\left(-\frac23-\frac{14}{81}\right) = -\frac{68}{243}$.` },
        ],
        answer: r`$f[x_0] = \frac1{81},\ f[x_0,x_1] = \frac{26}{81},\ f[x_0,x_1,x_2] = \frac{14}{81},\ f[x_0,\dots,x_3] = -\frac{68}{243}$`,
      },
      {
        label: 'b',
        ask: 'Find the interpolating polynomial. Would Lagrange give the same?',
        steps: [
          {
            text: r`$p = \frac1{81}+\frac{26}{81}(x+1)+\frac{14}{81}(x+1)x-\frac{68}{243}(x+1)x(x-1)$.`,
            why: 'The top diagonal of the table gives the coefficients.',
          },
          { text: r`Multiply out, with $(x+1)x(x-1) = x^3-x$.` },
        ],
        answer: r`$p(x) = -\frac{68}{243}x^3+\frac{14}{81}x^2+\frac{188}{243}x+\frac13$. Yes: the polynomial is unique.`,
      },
    ],
  },
  {
    id: '3-1',
    sheet: 3,
    number: '1',
    title: 'Trapezoidal rule',
    topic: 'quadrature',
    status: 'core',
    intro: r`$\displaystyle I = \int_{1/e}^e(\ln x)^2\,dx$, approximated with one trapezoid.`,
    parts: [
      {
        label: 'a',
        ask: r`Find $I_h$.`,
        steps: [
          { text: r`$f(1/e) = (-1)^2 = 1$ and $f(e) = 1$.`, visual: { id: 'quadrature', props: { fn: 'logsq', rule: 'trapezoid', n: 1 } } },
          { text: r`$I_h = \frac{b-a}2(1+1) = e-\frac1e$.` },
        ],
        answer: r`$I_h = e-\frac1e\approx2.3504$`,
      },
      {
        label: 'b',
        ask: r`Find the error $|I-I_h|$.`,
        steps: [
          { text: r`Integration by parts twice: $\int(\ln x)^2dx = x(\ln x)^2-2x\ln x+2x$.` },
          { text: r`At $e$ it is $e$. At $1/e$ it is $\frac1e+\frac2e+\frac2e = \frac5e$. So $I = e-\frac5e\approx0.8789$.` },
        ],
        answer: r`$E = \frac4e\approx1.4715$`,
      },
      {
        label: 'c',
        ask: r`Find an upper bound from $|I-I_h|\le\frac{(b-a)^3}{12}\max|f''|$.`,
        steps: [
          { text: r`$f'' = \dfrac{2(1-\ln x)}{x^2}$.` },
          {
            text: r`Its derivative $\frac{4\ln x-6}{x^3}$ is negative on the whole interval, so $f''$ decreases from $4e^2$ at $1/e$ to 0 at $e$.`,
          },
          { text: r`The bound is $\dfrac{(e-1/e)^3}{12}\cdot4e^2 = \dfrac{(e-1/e)^3e^2}{3}$.` },
        ],
        answer: r`Bound $\approx31.98$, which is much larger than the real error 1.47. The bound uses the largest $|f''|$ everywhere, so it is a worst case.`,
      },
    ],
  },
  {
    id: '3-2',
    sheet: 3,
    number: '2',
    title: 'Gauss–Legendre quadrature',
    topic: 'quadrature',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`Transfer the three-point rule from $[-1,1]$ to $(a,b)$.`,
        steps: [
          {
            text: r`Substitute $x = \frac{b-a}2t+\frac{a+b}2$, so $dx = \frac{b-a}2dt$.`,
            visual: { id: 'quadrature', props: { fn: 'bump', rule: 'gauss3', n: 1 } },
          },
        ],
        answer: r`$$G(f)(a,b) = \frac{b-a}2\left[\tfrac59f\left(\tfrac{a+b}2-\tfrac{b-a}2\sqrt{\tfrac35}\right)+\tfrac89f\left(\tfrac{a+b}2\right)+\tfrac59f\left(\tfrac{a+b}2+\tfrac{b-a}2\sqrt{\tfrac35}\right)\right]$$`,
      },
      {
        label: 'b',
        ask: r`One interval has error $\frac{(b-a)^7}{2016000}f^{(6)}(\xi)$. What is the error of the composite rule $G_m$?`,
        steps: [
          { text: r`Each piece has length $h = \frac{b-a}m$ and error $\frac{h^7}{2016000}f^{(6)}(\xi_i)$.` },
          { text: r`Add $m$ of them. By the intermediate value theorem $\sum f^{(6)}(\xi_i) = m\,f^{(6)}(\xi)$.` },
        ],
        answer: r`$E_m = \dfrac{(b-a)^7}{2016000\,m^6}f^{(6)}(\xi) = O(h^6)$`,
      },
      {
        label: 'c',
        ask: r`Estimate $E_1$ and $E_2$ from $G_1$ and $G_2$ only.`,
        steps: [{ text: r`From (b): $E_1\approx2^6E_2 = 64E_2$.` }, { text: r`$G_2-G_1 = E_1-E_2\approx63E_2$.` }],
        answer: r`$E_2\approx\frac{G_2-G_1}{63},\qquad E_1\approx\frac{64}{63}(G_2-G_1)$`,
      },
    ],
  },
  {
    id: '3-3',
    sheet: 3,
    number: '3',
    title: 'Composite trapezoidal rule',
    topic: 'quadrature',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`Derive the composite formula with $n$ intervals.`,
        steps: [
          {
            text: r`Add the trapezoids $\frac h2(f(x_i)+f(x_{i+1}))$. Every inner node belongs to two of them.`,
            visual: { id: 'quadrature', props: { fn: 'expx', rule: 'trapezoid', n: 4 } },
          },
        ],
        answer: r`$T_n = \dfrac h2\big(f(x_0)+f(x_n)\big)+h\displaystyle\sum_{i=1}^{n-1}f(x_i)$`,
      },
      {
        label: 'b',
        ask: r`Show that the error is at most $M/n^2$.`,
        steps: [
          { text: r`Each piece has error at most $\frac{h^3}{12}\max|f''|$, and there are $n$ pieces.` },
          { text: r`$n h^3 = \frac{(b-a)^3}{n^2}$.`, why: r`The problem uses $h = 1/n$, so $b-a = 1$.` },
        ],
        answer: r`$|I-T_n|\le\dfrac{(b-a)^3}{12n^2}\max|f''| = \dfrac{M}{n^2}$ for $b-a = 1$`,
      },
      {
        label: 'c',
        ask: r`Find $n$ so that $\left|\int_1^2\frac{e^x}xdx-T_n\right|\le10^{-5}$.`,
        steps: [
          { text: r`$f'' = \dfrac{e^x(x^2-2x+2)}{x^3}$.`, visual: { id: 'quadrature', props: { fn: 'expx', rule: 'trapezoid', n: 8 } } },
          { text: r`A quick bound on $[1,2]$: $e^x\le e^2$, $x^2-2x+2\le2$ and $x^3\ge1$, so $|f''|\le2e^2$.` },
          {
            text: r`$\dfrac{2e^2}{12n^2}\le10^{-5}$ gives $n\ge350.9$.`,
            why: r`A sharper look shows $\max|f''| = f''(1) = e$, and then $n = 151$ is already enough.`,
          },
        ],
        answer: r`$n = 351$ suffices (and $n = 151$ with the sharp bound).`,
      },
    ],
  },
  {
    id: '3-4',
    sheet: 3,
    number: '4',
    title: 'Debugging a quadrature code',
    topic: 'quadrature',
    status: 'programming',
    parts: [
      {
        label: 'a, b',
        ask: r`A code that should compute $\int_0^1(2-2x)dx = 1$ has two mistakes. Find them, and name the method.`,
        steps: [
          { text: r`The loop runs over \`range(N-1)\` and misses the last interval. It should be \`range(N)\`.` },
          { text: r`The sum is overwritten with \`S = …\`. It should be \`S += …\`.` },
        ],
        answer: 'The composite trapezoidal rule. It is exact here, because the integrand is linear.',
      },
    ],
  },
  {
    id: '3-6',
    sheet: 3,
    number: 'Optional',
    title: 'Error estimate for the trapezoidal rule',
    topic: 'quadrature',
    status: 'optional',
    parts: [
      {
        label: 'd1',
        ask: r`Assume $f''$ is constant on $[a,b]$. Show that $E_1\approx\frac43(T_2-T_1)$ and $E_2\approx\frac13(T_2-T_1)$.`,
        steps: [
          { text: r`$E_1 = M(b-a)^3$ and $E_2 = \frac14M(b-a)^3$, so $E_1 = 4E_2$.` },
          { text: r`$T_2-T_1 = (I-T_1)-(I-T_2) = E_1-E_2 = 3E_2$.` },
        ],
        answer: r`$E_2 = \frac13(T_2-T_1)$ and $E_1 = 4E_2 = \frac43(T_2-T_1)$`,
      },
    ],
  },
  {
    id: '4-1',
    sheet: 4,
    number: '1',
    title: 'Bisection',
    topic: 'roots',
    status: 'core',
    intro: r`$f(x) = (2-2\cdot3^x)x^2+4(2x-2)3^x+4(2-2x)$ on $[-2,3]$.`,
    parts: [
      {
        label: 'a',
        ask: 'Simplify and sketch the function.',
        steps: [
          {
            text: r`Collect the terms with and without $3^x$: $2(x^2-4x+4)-2\cdot3^x(x^2-4x+4)$.`,
            visual: { id: 'bisection', props: { fn: 'course', step: 0 } },
          },
        ],
        answer: r`$f(x) = 2(x-2)^2(1-3^x)$, with a simple root at 0 and a double root at 2`,
      },
      {
        label: 'b',
        ask: 'Do 4 iterations of bisection. What is the error bound?',
        steps: [
          {
            text: r`$f(-2)>0$ and $f(3)<0$. $c = 0.5$: $f<0$, keep $[-2,0.5]$.`,
            visual: { id: 'bisection', props: { fn: 'course', step: 1 } },
          },
          { text: r`$c = -0.75$: $f>0$, keep $[-0.75,0.5]$.`, visual: { id: 'bisection', props: { fn: 'course', step: 2 } } },
          { text: r`$c = -0.125$: $f>0$, keep $[-0.125,0.5]$.`, visual: { id: 'bisection', props: { fn: 'course', step: 3 } } },
          { text: r`$c = 0.1875$: $f<0$, keep $[-0.125,0.1875]$.`, visual: { id: 'bisection', props: { fn: 'course', step: 4 } } },
        ],
        answer: r`$\tilde x = 0.03125$ approximates the root $x = 0$, with error at most $\frac5{2^5} = 0.15625$`,
      },
      {
        label: 'c',
        ask: r`How many iterations guarantee an error below $10^{-3}$?`,
        steps: [
          { text: r`$\dfrac5{2^{n+1}}<10^{-3}$ means $2^{n+1}>5000$.` },
          { text: r`$2^{12} = 4096$ is too small and $2^{13} = 8192$ is enough, so $n+1 = 13$.` },
        ],
        answer: r`$n = 12$`,
      },
      {
        label: 'd',
        ask: r`Show that $x = 2$ is a root too. Why does bisection not find it?`,
        steps: [
          { text: r`$f(2) = 2\cdot0\cdot(1-9) = 0$.` },
          { text: r`Near 2, $f\approx-16(x-2)^2\le0$. The function touches the axis without crossing it.` },
        ],
        answer: 'It is a double root, so the sign does not change there. Bisection needs a change of sign.',
      },
    ],
  },
  {
    id: '4-2',
    sheet: 4,
    number: '2',
    title: 'Fixed-point iteration',
    topic: 'roots',
    status: 'core',
    intro: r`$f(x) = x^3-3x+2 = (x-1)^2(x+2)$ is rewritten as $x = g(x)$ with $g_1 = \frac{x^3+2}3$, $g_2 = \sqrt[3]{3x-2}$ and $g_3 = \frac{4x-2}{x^2+1}$.`,
    parts: [
      {
        label: 'a',
        ask: r`Find $g_i'$. Where do the iterations converge, and which is fastest?`,
        steps: [
          { text: r`$g_1' = x^2,\quad g_2' = (3x-2)^{-2/3},\quad g_3' = \dfrac{-4x^2+4x+4}{(x^2+1)^2}$.` },
          {
            text: r`At $x = -2$: $g_1' = 4$, $g_2' = \frac14$ and $g_3' = -\frac45$. So $g_2$ and $g_3$ converge near $-2$, and $g_2$ is fastest.`,
          },
          {
            text: r`At $x = 1$ all three have $g_i' = 1$, because 1 is a double root. The theorem gives no answer there.`,
            why: r`A closer look: $g_1$ converges to 1 from the left only, $g_2$ from the right only, and both very slowly.`,
          },
        ],
        answer: r`Choose $g_2$: $|g_2'(-2)| = \frac14$ gives the fastest convergence to $-2$.`,
      },
      {
        label: 'b',
        ask: r`Start at $x^{(0)} = 4$ and iterate until two iterates differ by less than $10^{-6}$.`,
        steps: [
          { text: r`$g_1$: $4,\ 22,\ 3550,\dots$ diverges.`, visual: { id: 'cobweb', props: { g: 'g1', x0: 1.6, steps: 6 } } },
          {
            text: r`$g_2$: $4,\ 2.154,\ 1.647,\ 1.433,\ 1.320,\dots$ creeps down towards 1. It stops after 1005 iterations at 1.0010, so the true error is about 1000 times the tolerance.`,
            why: r`Close to 1 the error $e$ becomes $e-e^2$, which is extremely slow.`,
            visual: { id: 'cobweb', props: { g: 'g2', x0: 4, steps: 14 } },
          },
          {
            text: r`$g_3$: $4,\ 0.824,\ 0.771,\ 0.680,\ 0.493,\ -0.024,\ -2.094,\ -1.927,\dots$ passes 1, moves away from it, and converges to $-2$ after 61 iterations.`,
            why: r`To the left of 1, $g_3(x)<x$, so the iterates are pushed away from 1.`,
            visual: { id: 'cobweb', props: { g: 'g3', x0: 4, steps: 14 } },
          },
        ],
        answer: r`$g_1$ diverges, $g_2\to1$ (very slowly), $g_3\to-2$ (61 iterations)`,
        correction: {
          sheet: r`$g_3$ converges slowly towards $x = 1$`,
          correct: r`$g_3$ converges to $x = -2$`,
          why: r`The sheet computes two iterates and extrapolates. Since $x-g_3(x) = \frac{(x-1)^2(x+2)}{x^2+1}>0$ on $(-2,1)$, the iterates decrease away from 1. The second iterate is also 0.7711, not 0.7597.`,
        },
      },
    ],
  },
  {
    id: '4-3',
    sheet: 4,
    number: '3',
    title: 'Newton’s method',
    topic: 'roots',
    status: 'core',
    parts: [
      {
        label: 'a',
        ask: r`Do two steps of Newton's method for $f(x) = x-e^{-x}$ from $x_0 = 2$.`,
        steps: [
          { text: r`$f'(x) = 1+e^{-x}$.`, visual: { id: 'newton', props: { fn: 'omega', x0: 2, step: 0 } } },
          { text: r`$x_1 = 2-\dfrac{1.864665}{1.135335} = 0.357609$.`, visual: { id: 'newton', props: { fn: 'omega', x0: 2, step: 1 } } },
          {
            text: r`$x_2 = 0.357609-\dfrac{-0.341738}{1.699347} = 0.558708$.`,
            visual: { id: 'newton', props: { fn: 'omega', x0: 2, step: 2 } },
          },
        ],
        answer: r`$x_1\approx0.357609,\ x_2\approx0.558708$ (the root is $0.567143$)`,
        correction: {
          sheet: r`$x_1 = 0.357617,\ x_2 = 0.558672$`,
          correct: r`$x_1 = 0.357609,\ x_2 = 0.558708$`,
          why: 'A small rounding slip in the first division, which carries on to the second step. The method is the same.',
        },
      },
    ],
  },
  {
    id: '4-4',
    sheet: 4,
    number: '4',
    title: 'Existence, uniqueness and an error bound',
    topic: 'roots',
    status: 'core',
    intro: r`Consider $e^{e^{-x}} = \frac{5x}3$.`,
    parts: [
      {
        label: 'a',
        ask: r`Show that the equation has exactly one solution $\hat x$.`,
        steps: [
          { text: r`Let $h(x) = e^{e^{-x}}-\frac{5x}3$. Then $h(0) = e>0$ and $h(3)\approx1.05-5<0$, so there is a root in $(0,3)$.` },
          { text: r`$h'(x) = -e^{e^{-x}-x}-\frac53<0$ everywhere, so $h$ is strictly decreasing and has at most one root.` },
        ],
        answer: 'The intermediate value theorem gives existence, and monotonicity gives uniqueness.',
      },
      {
        label: 'b',
        ask: r`A program iterates $x\leftarrow g(x) = \frac35e^{e^{-x}}$ from $x = 0$ and stops when two iterates differ by at most $10^{-6}$. Bound the error of the result $x$.`,
        steps: [
          {
            text: r`Let $h$ be as in (a). Since $|h'|\ge\frac53$ everywhere, the mean value theorem gives $|h(x)| = |h(x)-h(\hat x)|\ge\frac53|x-\hat x|$.`,
            visual: { id: 'cobweb', props: { g: 'omega', x0: 0, steps: 10 } },
          },
          { text: r`So $|x-\hat x|\le\frac35|h(x)|$. Also $\frac35h(x) = g(x)-x$, so $|x-\hat x|\le|g(x)-x|$.` },
          {
            text: r`When the loop stops, $x = g(x_{\text{old}})$ with $|x-x_{\text{old}}|\le10^{-6}$. The iterates end up near 0.9, where $|g'|<\frac12$. So $|g(x)-x| = |g(x)-g(x_{\text{old}})|\le\frac12\cdot10^{-6}$.`,
            why: r`Even without that detail, $|g'|<1$ near the solution gives the simple bound $10^{-6}$.`,
          },
        ],
        answer: r`$|\hat x-x|\le\frac35|h(x)|\le10^{-6}$. The program gives $x\approx0.900728$, with a true error of $1.4\cdot10^{-7}$.`,
      },
    ],
  },
];
