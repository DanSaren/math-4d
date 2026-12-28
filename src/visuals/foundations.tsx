import { memo } from 'react';
import { Figure, Segmented, Slider, Value } from '../components/controls.tsx';
import { useGlide, useGuided, useGuidedList, useSynced } from '../components/hooks.ts';
import { Curve, Handle, Legend, Note, Plot, type Range, Segment, tone, useFrame } from '../components/Plot.tsx';
import { Tex } from '../components/Rich.tsx';
import { r } from '../content/tex.ts';
import type { VisualProps } from '../content/visuals.ts';
import { TAYLOR, taylorCoefficients } from '../math/examples.ts';
import { dec, fixed, plain } from '../math/format.ts';

const VIEW: Record<keyof typeof TAYLOR, { x: Range; y: Range; x0: number; from: number; top: number }> = {
  sin: { x: [-7, 7], y: [-3, 3], x0: 0, from: -7, top: 11 },
  exp: { x: [-3, 3], y: [-3, 11], x0: 0, from: -3, top: 7 },
  ln: { x: [0, 4], y: [-3, 3], x0: 1, from: 0.35, top: 8 },
  quartic: { x: [-1.4, 2], y: [-1, 9], x0: 0.5, from: -1.4, top: 4 },
  exp3: { x: [-0.8, 1.2], y: [-1, 7], x0: 0.333, from: -0.8, top: 6 },
};

/** Terms of a Taylor polynomial as TeX, with rounded coefficients. */
function polynomialTex(c: readonly number[], x0: number): string {
  const base = Math.abs(x0) < 1e-9 ? 'x' : `(x${x0 < 0 ? '+' : '-'}${dec(Math.abs(x0), 3)})`;
  const terms = c.flatMap((value, n) => {
    if (Math.abs(value) < 1e-9) return [];
    const size = dec(Math.abs(value), 3);
    const power = n === 0 ? '' : n === 1 ? base : `${base}^{${n}}`;
    return [`${value < 0 ? '-' : '+'}${n > 0 && size === '1' ? '' : size}${power}`];
  });
  return terms.join('').replace(/^\+/, '') || '0';
}

export function Taylor({ fn = 'sin', x0, degree = 1 }: VisualProps['taylor']) {
  const [id, setId] = useSynced(fn);
  const view = VIEW[id];
  const [center, setCenter] = useGuided(x0 ?? view.x0);
  const [m, setM] = useSynced(degree);
  const glide = useGlide(m);
  const f = TAYLOR[id];
  const at = Math.min(view.x[1], Math.max(view.from, center));
  const c = taylorCoefficients(f, at, view.top);
  // While the degree glides, the newest term grows in.
  const p = (x: number) => c.reduce((sum, a, n) => sum + Math.min(1, Math.max(0, glide - n + 1)) * a * (x - at) ** n, 0);
  const value = (x: number) => f.d(0, x);
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Function"
            value={id}
            options={[
              ['sin', '$\\sin x$'],
              ['exp', '$e^x$'],
              ['ln', '$\\ln x$'],
              ['quartic', 'Polynomial'],
              ['exp3', '$e^{3x-1}$'],
            ]}
            onChange={(next) => {
              setId(next);
              setCenter(VIEW[next].x0);
              setM(Math.min(m, VIEW[next].top));
            }}
          />
          <Slider label="Degree" value={m} min={0} max={view.top} onChange={setM} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'The function' },
            { tone: 2, label: `Taylor polynomial of degree ${m}` },
          ]}
        />
      }
      readout={<Tex tex={`P_{${m}}(x) \\approx ${polynomialTex(c.slice(0, Math.min(m, 6) + 1), at)}${m > 6 ? '+\\dots' : ''}`} />}
    >
      <Plot
        x={view.x}
        y={view.y}
        label={`A function and its Taylor polynomial of degree ${m} around ${dec(at, 3)}`}
        readout={(x) => [
          { label: 'f', value: value(x), tone: 1 },
          { label: 'P', value: p(x), tone: 2 },
        ]}
      >
        <Curve f={value} tone={1} from={id === 'ln' ? 0.005 : view.x[0]} />
        <Curve f={p} tone={2} />
        <Handle x={at} y={value(at)} tone={2} lock="x" name="Centre of the expansion" onMove={(x) => setCenter(Math.max(view.from, x))} />
        <Note x={at} y={value(at)} dx={12} dy={20} strong>
          x₀ = {plain(at)}
        </Note>
      </Plot>
    </Figure>
  );
}

const u = (x: number, y: number) => Math.sin(x) * Math.cos(y / 2);
const ux = (x: number, y: number) => Math.cos(x) * Math.cos(y / 2);
const uy = (x: number, y: number) => -Math.sin(x) * Math.sin(y / 2) * 0.5;
const CELLS = 26;

const Landscape = memo(function Landscape({ size }: { size: { w: number; h: number; left: number; top: number } }) {
  const { w, h, left, top } = size;
  return (
    <>
      {Array.from({ length: CELLS * CELLS }, (_, k) => {
        const [i, j] = [k % CELLS, Math.floor(k / CELLS)];
        const value = u(-3 + (6 * (i + 0.5)) / CELLS, 3 - (6 * (j + 0.5)) / CELLS);
        return (
          <rect
            key={k}
            x={left + (i * w) / CELLS}
            y={top + (j * h) / CELLS}
            width={w / CELLS + 0.6}
            height={h / CELLS + 0.6}
            fill={`color-mix(in srgb, var(--${value > 0 ? 's2' : 's1'}) ${Math.round(Math.abs(value) * 85)}%, var(--sunken))`}
          />
        );
      })}
    </>
  );
});

function MapView() {
  const { sx, sy, y } = useFrame();
  return <Landscape size={{ left: sx(-3), top: sy(Math.min(3, y[1])), w: sx(3) - sx(-3), h: sy(-3) - sy(3) }} />;
}

export function Slices({ x = 0.8, y = 1 }: VisualProps['slices']) {
  const [point, setPoint] = useGuidedList([x, y]);
  const [px, py] = point as [number, number];
  const value = u(px, py);
  const cut = (f: (s: number) => number, at: number, slope: number, t: 1 | 2, name: string, label: string) => (
    <Plot x={[-3, 3]} y={[-1.4, 1.4]} height={168} xName={name} label={label}>
      <Curve f={f} tone={t === 1 ? 3 : 5} />
      <Segment a={[at - 0.9, value - 0.9 * slope]} b={[at + 0.9, value + 0.9 * slope]} width={2.5} />
      <Handle
        x={at}
        y={value}
        tone={t === 1 ? 3 : 5}
        lock="x"
        name={`Move along ${name}`}
        onMove={(v) => setPoint(t === 1 ? [v, py] : [px, v])}
      />
    </Plot>
  );
  return (
    <Figure
      legend={
        <Legend
          items={[
            { tone: 2, label: 'u above 0' },
            { tone: 1, label: 'u below 0' },
            { tone: 3, label: 'cut with y fixed' },
            { tone: 5, label: 'cut with x fixed' },
            { tone: 'ink', label: 'tangents' },
          ]}
        />
      }
      readout={
        <>
          <Value name={r`$u=\sin x\cos\frac y2$`}>= {fixed(value, 2)}</Value>
          <Value name="$u_x$">= {fixed(ux(px, py), 2)}</Value>
          <Value name="$u_y$">= {fixed(uy(px, py), 2)}</Value>
        </>
      }
    >
      <div className="pair">
        <Plot x={[-3, 3]} y={[-3, 3]} height={346} xName="x" yName="y" label="A map of the function u, seen from above">
          <MapView />
          <Segment a={[-3, py]} b={[3, py]} tone={3} width={2.5} />
          <Segment a={[px, -3]} b={[px, 3]} tone={5} width={2.5} />
          <Handle x={px} y={py} tone="ink" name="Point on the map" onMove={(a, b) => setPoint([a, b])} />
        </Plot>
        <div className="stack">
          {cut((s) => u(s, py), px, ux(px, py), 1, 'x', 'The cut where y is fixed')}
          {cut((s) => u(px, s), py, uy(px, py), 2, 'y', 'The cut where x is fixed')}
        </div>
      </div>
    </Figure>
  );
}

function Arrow({ to: [x, y], t }: { to: readonly [number, number]; t: 1 | 2 }) {
  const { sx, sy } = useFrame();
  return <line x1={sx(0)} y1={sy(0)} x2={sx(x)} y2={sy(y)} stroke={tone(t)} strokeWidth={3} strokeLinecap="round" />;
}

function Parallelogram({ a, b }: { a: readonly [number, number]; b: readonly [number, number] }) {
  const { sx, sy } = useFrame();
  const corners = [[0, 0], a, [a[0] + b[0], a[1] + b[1]], b] as const;
  return <polygon points={corners.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')} fill={tone(3)} opacity={0.22} />;
}

export function Vectors({ a = [1, 2], b = [2.5, 0.5] }: VisualProps['vectors']) {
  const [list, setList] = useGuidedList([...a, ...b]);
  const [ax, ay, bx, by] = list as [number, number, number, number];
  const dot = ax * bx + ay * by;
  const lengths = Math.hypot(ax, ay) * Math.hypot(bx, by);
  const area = Math.abs(ax * by - ay * bx);
  const angle = lengths > 1e-9 ? (Math.acos(Math.max(-1, Math.min(1, dot / lengths))) * 180) / Math.PI : 0;
  const text = (v: number) => fixed(v, 2);
  return (
    <Figure
      legend={
        <Legend
          items={[
            { tone: 1, label: 'v' },
            { tone: 2, label: 'w' },
            { tone: 3, label: 'parallelogram' },
          ]}
        />
      }
      readout={
        <>
          <Value name={r`$|\langle v,w\rangle|$`}>{text(Math.abs(dot))}</Value>
          <Value name={r`$\le\ \|v\|\|w\|$`}>{text(lengths)}</Value>
          <Value name={r`$\|v\|^2\|w\|^2-\langle v,w\rangle^2=$ area²`}>{text(area ** 2)}</Value>
          <Value name="Angle">{angle.toFixed(0)}°</Value>
        </>
      }
    >
      <Plot x={[-4, 4]} y={[-2.4, 2.4]} square height={320} label="Two vectors and the parallelogram they span">
        <Parallelogram a={[ax, ay]} b={[bx, by]} />
        <Arrow to={[ax, ay]} t={1} />
        <Arrow to={[bx, by]} t={2} />
        <Handle x={ax} y={ay} tone={1} name="Tip of v" onMove={(x, y) => setList([x, y, bx, by])} />
        <Handle x={bx} y={by} tone={2} name="Tip of w" onMove={(x, y) => setList([ax, ay, x, y])} />
        <Note x={ax} y={ay} dx={12} strong>
          v
        </Note>
        <Note x={bx} y={by} dx={12} strong>
          w
        </Note>
      </Plot>
    </Figure>
  );
}
