import { useMemo } from 'react';
import { Figure, Segmented, Slider, Value } from '../components/controls.tsx';
import { useGlide, useGuided, useSynced } from '../components/hooks.ts';
import { Area, Curve, Dot, Handle, Legend, Plot, type Range, Segment, tone, useFrame } from '../components/Plot.tsx';
import type { VisualProps } from '../content/visuals.ts';
import { integrate } from '../math/calculus.ts';
import { everywhere, extend, HALF_RANGE, PERIODIC, type Periodic, SYMMETRIC, seriesOf } from '../math/examples.ts';
import { fixed } from '../math/format.ts';
import type { Coefficients } from '../math/fourier.ts';

/** A periodic function, drawn piece by piece, so that jumps are gaps and corners are sharp. */
function PeriodicCurve({ of, tone: t = 1, width }: { of: Periodic; tone?: 1 | 2; width?: number }) {
  const { x } = useFrame();
  const f = everywhere(of);
  const cuts: number[] = [];
  // Also cut at corners, and at the ends of the period, so that the samples hit them exactly.
  for (let k = Math.floor(x[0] / (2 * of.L)) - 1; k <= x[1] / (2 * of.L) + 1; k++)
    for (const j of [...of.breaks, of.L]) cuts.push(j + 2 * k * of.L);
  const ends = [x[0], ...cuts.filter((c) => c > x[0] && c < x[1]).sort((a, b) => a - b), x[1]];
  const e = 1e-7;
  return ends
    .slice(1)
    .map((to, i) => <Curve key={i} f={f} from={(ends[i] as number) + e} to={to - e} tone={t} width={width} samples={160} />);
}

/** A partial sum where the newest term may be partly included, so that terms grow in. */
const growingSum =
  ({ a0, a, b }: Coefficients, L: number, N: number) =>
  (x: number) => {
    let sum = a0;
    for (let n = 1; n <= Math.ceil(N); n++) {
      const weight = Math.min(1, N - n + 1);
      const angle = (n * Math.PI * x) / L;
      sum += weight * ((a[n - 1] ?? 0) * Math.cos(angle) + (b[n - 1] ?? 0) * Math.sin(angle));
    }
    return sum;
  };

function Bars({ values, count, active }: { values: { a: number; b: number }[]; count: number; active: number }) {
  const { sx, sy } = useFrame();
  const w = Math.min(12, (sx(1) - sx(0)) * 0.34);
  return values.slice(0, count).map(({ a, b }, n) =>
    [a, b].map((v, k) => {
      const [top, height] = [Math.min(sy(0), sy(v)), Math.abs(sy(v) - sy(0))];
      return height < 0.3 ? null : (
        <rect
          key={`${n}${k}`}
          x={sx(n) + (k === 0 ? -w - 1 : 1)}
          y={top}
          width={w}
          height={height}
          rx={Math.min(3, height / 2)}
          fill={tone(k === 0 ? 3 : 4)}
          opacity={n <= active ? 1 : 0.3}
        />
      );
    }),
  );
}

const MAX_N = 60;
const BARS = 13;

export function Fourier({ fn = 'square', N = 3 }: VisualProps['fourier']) {
  const [id, setId] = useSynced(fn);
  const [count, setCount] = useSynced(N);
  const glide = useGlide(count, 0.6);
  const of: Periodic = PERIODIC[id];
  const c = useMemo(() => seriesOf(of, MAX_N), [of]);
  const { L } = of;
  const f = everywhere(of);
  const sum = growingSum(c, L, glide);
  const values = Array.from({ length: 200 }, (_, i) => of.f(-L + ((i + 0.5) * L) / 100));
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const pad = 0.28 * (high - low);
  const bars = [{ a: c.a0, b: 0 }, ...c.a.map((a, i) => ({ a, b: c.b[i] as number }))];
  const largest = Math.max(...bars.slice(0, BARS).map((v) => Math.max(Math.abs(v.a), Math.abs(v.b))));
  const lowest = Math.min(0, ...bars.slice(0, BARS).map((v) => Math.min(v.a, v.b)));
  // Parseval: what the partial sum misses of (1/2L)∫f².
  const total = integrate((x) => of.f(x) ** 2, -L, L, 800) / (2 * L);
  const caught = c.a0 ** 2 + c.a.slice(0, count).reduce((s, a, i) => s + (a * a + (c.b[i] as number) ** 2) / 2, 0);
  const label = of.L === 1 ? 'nπx' : of.L === Math.PI ? 'nx' : '2nx';
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Function"
            value={id}
            options={[
              ['square', 'Square'],
              ['sawtooth', '$x$'],
              ['ramp', '$1-x$'],
              ['gibbs', '$1-x$, odd'],
              ['parabola', '$x^2-x$'],
              ['abssin', '$|\\sin x|$'],
              ['triangle', 'Triangle'],
              ['tent', 'Tent'],
              ['quarter', '$x$, cut off'],
            ]}
            onChange={setId}
          />
          <Slider label="Terms $N$" value={count} min={0} max={MAX_N} onChange={setCount} />
          <button type="button" className="button" disabled={count >= MAX_N} onClick={() => setCount(count + 1)}>
            Add a term
          </button>
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'the function' },
            { tone: 2, label: `partial sum with N = ${count}` },
            { tone: 3, label: `aₙ, with cos ${label}` },
            { tone: 4, label: `bₙ, with sin ${label}` },
          ]}
        />
      }
      readout={
        <>
          {bars.slice(0, 5).map((v, n) => (
            <Value key={n} name={n === 0 ? '$a_0$' : `$(a_${n},b_${n})$`}>
              {n === 0 ? fixed(v.a, 3) : `(${fixed(v.a, 3)}, ${fixed(v.b, 3)})`}
            </Value>
          ))}
          <Value name="Mean square error">{Math.max(0, total - caught).toFixed(5)}</Value>
        </>
      }
    >
      <Plot
        x={[-2 * L, 2 * L]}
        y={[low - pad, high + pad]}
        pi={L !== 1}
        xName="x"
        height={280}
        label="A periodic function and a partial sum of its Fourier series"
        readout={(x) => [
          { label: 'f', value: f(x), tone: 1 },
          { label: 'S', value: sum(x), tone: 2 },
        ]}
      >
        <PeriodicCurve of={of} width={2.5} />
        <Curve f={sum} tone={2} samples={900} />
      </Plot>
      <Plot
        x={[-0.6, BARS - 0.4]}
        y={[lowest < 0 ? -largest * 1.1 : 0, largest * 1.1] as Range}
        height={130}
        xName="n"
        label="The size of the Fourier coefficients"
      >
        <Bars values={bars} count={BARS} active={count} />
      </Plot>
    </Figure>
  );
}

export function Extension({ fn = 'bump', kind = 'even', N = 0 }: VisualProps['extension']) {
  const [id, setId] = useSynced(fn);
  const [way, setWay] = useSynced(kind);
  const [count, setCount] = useSynced(N);
  const glide = useGlide(count);
  const half = HALF_RANGE[id];
  const of = useMemo(() => extend(half, way), [half, way]);
  const c = useMemo(() => seriesOf(of, 20), [of]);
  const peak = Math.max(...Array.from({ length: 50 }, (_, i) => Math.abs(half.f((half.L * i) / 49))));
  const y: Range = way === 'odd' ? [-1.35 * peak, 1.35 * peak] : [-0.35 * peak, 1.35 * peak];
  const name = { even: 'only cosines', odd: 'only sines', periodic: 'both sines and cosines' }[way];
  const smooth =
    of.jumps.length > 0
      ? 'It jumps, so the coefficients decay like 1/n.'
      : way === 'odd' && id === 'bump'
        ? 'No jump and no corner, so they decay like 1/n³.'
        : 'No jump, but corners, so they decay like 1/n².';
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Function"
            value={id}
            options={[
              ['bump', '$x(\\pi-x)$'],
              ['ramp', '$x$'],
              ['exp', '$e^x$'],
            ]}
            onChange={setId}
          />
          <Segmented
            name="Extension"
            value={way}
            options={[
              ['even', 'Even'],
              ['odd', 'Odd'],
              ['periodic', 'Periodic'],
            ]}
            onChange={setWay}
          />
          <Slider label="Terms $N$" value={count} min={0} max={20} onChange={setCount} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 'ink', label: `f, given on [0, ${half.L === 1 ? '1' : 'π'}]` },
            { tone: 1, label: 'the extension' },
            { tone: 2, label: `partial sum: ${name}` },
          ]}
        />
      }
      readout={<span>{smooth}</span>}
    >
      <Plot
        x={[-3 * half.L, 3 * half.L]}
        y={y}
        pi={half.L !== 1}
        height={290}
        xName="x"
        label="A function on an interval, continued to the whole line"
      >
        <PeriodicCurve of={of} />
        <Curve f={half.f} from={0} to={half.L} tone="ink" width={4} />
        <Curve f={growingSum(c, of.L, glide)} tone={2} samples={700} />
      </Plot>
    </Figure>
  );
}

export function Symmetry({ fn = 'odd' }: VisualProps['symmetry']) {
  const [id, setId] = useSynced(fn);
  const [at, setAt] = useGuided(1.2);
  const { f } = SYMMETRIC[id];
  const a = Math.abs(at);
  const [left, right] = [integrate(f, -a, 0), integrate(f, 0, a)];
  const text = (v: number) => fixed(v, 3);
  return (
    <Figure
      controls={
        <Segmented
          name="Function"
          value={id}
          options={[
            ['odd', 'Odd: $x^3-2x$'],
            ['even', 'Even: $x^4-2x^2$'],
            ['mixed', 'Neither: $x^2+x-1$'],
          ]}
          onChange={setId}
        />
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'f' },
            { tone: 3, label: 'area to the left' },
            { tone: 2, label: 'area to the right' },
          ]}
        />
      }
      readout={
        <>
          <Value name={`$\\int_{-${a.toFixed(2)}}^0f$`}>{text(left)}</Value>
          <Value name={`$\\int_0^{${a.toFixed(2)}}f$`}>{text(right)}</Value>
          <Value name="Together">{text(left + right)}</Value>
        </>
      }
    >
      <Plot x={[-2, 2]} y={[-2.4, 2.4]} height={300} xName="x" label="A function with the areas on both sides of the y-axis">
        <Area f={f} from={-a} to={0} tone={3} opacity={0.35} />
        <Area f={f} from={0} to={a} tone={2} opacity={0.35} />
        <Curve f={f} width={2.5} />
        <Segment a={[-a, f(-a)]} b={[a, f(a)]} tone="muted" dashed />
        <Dot x={-a} y={f(-a)} tone={3} r={6} />
        <Handle x={a} y={f(a)} tone={2} lock="x" name="Limit of the integral" onMove={(x) => setAt(Math.max(0.05, x))} />
      </Plot>
    </Figure>
  );
}
