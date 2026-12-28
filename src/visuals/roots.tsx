import { useEffect, useState } from 'react';
import { Figure, PlayButton, Segmented, Stepper, Value } from '../components/controls.tsx';
import { useGuided, useGuidedList, useSynced } from '../components/hooks.ts';
import { Curve, Dot, Handle, Legend, Note, Plot, Polyline, type Range, Segment, tone, useFrame } from '../components/Plot.tsx';
import type { VisualProps } from '../content/visuals.ts';
import { BRACKETED, FIXED_POINT, SMOOTH_ROOTS } from '../math/examples.ts';
import { fixed, plain } from '../math/format.ts';
import { bisection, iterate, newton } from '../math/roots.ts';

const STEPS = 12;
const text = (v: number, digits = 6) => (Number.isFinite(v) ? (Math.abs(v) > 1e6 ? plain(v) : fixed(v, digits)) : 'diverged');

function Band({ from, to }: { from: number; to: number }) {
  const { sx, height } = useFrame();
  return <rect x={sx(from)} y={0} width={Math.max(1, sx(to) - sx(from))} height={height} fill={tone(3)} opacity={0.18} />;
}

const BRACKET_VIEW: Record<keyof typeof BRACKETED, { x: Range; y: Range }> = {
  course: { x: [-2.2, 3.2], y: [-24, 32] },
  cubic: { x: [0.9, 2.1], y: [-2, 5.5] },
};

export function Bisection({ fn = 'course', step = 0 }: VisualProps['bisection']) {
  const [id, setId] = useSynced(fn);
  const [k, setK] = useSynced(step);
  const { f, a, b } = BRACKETED[id];
  const trail = bisection(f, a, b, STEPS);
  const now = trail[k] as (typeof trail)[number];
  const [[left, right]] = useGuidedList([now.a, now.b], 0.6) as unknown as [[number, number]];
  const { x, y } = BRACKET_VIEW[id];
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Function"
            value={id}
            options={[
              ['course', '$2(x-2)^2(1-3^x)$'],
              ['cubic', '$x^3-x-1$'],
            ]}
            onChange={(next) => {
              setId(next);
              setK(0);
            }}
          />
          <Stepper value={k} max={STEPS} name="iteration" onChange={setK} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'f' },
            { tone: 3, label: 'interval that contains a root' },
            { tone: 2, label: 'midpoint c' },
          ]}
        />
      }
      readout={
        <>
          <Value name="Interval">
            [{text(now.a, 5)}, {text(now.b, 5)}]
          </Value>
          <Value name="$c$">{text(now.c, 5)}</Value>
          <Value name="$f(c)$">{plain(f(now.c))}</Value>
          <Value name="Error at most">{plain((now.b - now.a) / 2)}</Value>
        </>
      }
    >
      <Plot
        x={x}
        y={y}
        height={250}
        label="A function that changes sign in the shaded interval"
        readout={(at) => [{ label: 'f', value: f(at), tone: 1 }]}
      >
        <Band from={left} to={right} />
        <Curve f={f} />
        <Segment a={[now.c, 0]} b={[now.c, f(now.c)]} tone={2} dashed />
        <Dot x={now.c} y={0} tone={2} />
        <Dot x={now.c} y={f(now.c)} tone={2} />
      </Plot>
      <div className="under-plot">
        <Plot x={x} y={[-Math.max(5, k) - 0.8, 0.8]} height={118} bare label="The interval after each iteration">
          {trail.slice(0, k + 1).map((t, i) => (
            <g key={i}>
              <Segment a={[t.a, -i]} b={[t.b, -i]} tone={3} width={i === k ? 5 : 3} opacity={i === k ? 1 : 0.5} />
              <Dot x={t.c} y={-i} tone={2} r={i === k ? 4.5 : 3} />
            </g>
          ))}
        </Plot>
      </div>
    </Figure>
  );
}

const NEWTON_VIEW: Record<keyof typeof SMOOTH_ROOTS, { x: Range; y: Range; x0: number }> = {
  omega: { x: [-1.2, 3], y: [-3.5, 3.2], x0: 2 },
  sqrt2: { x: [-3.5, 3.5], y: [-3, 9], x0: 3 },
  arctan: { x: [-7, 7], y: [-2.2, 2.2], x0: 1.2 },
};

export function Newton({ fn = 'omega', x0, step = 1 }: VisualProps['newton']) {
  const [id, setId] = useSynced(fn);
  const { f, df } = SMOOTH_ROOTS[id];
  const view = NEWTON_VIEW[id];
  const [start, setStart] = useGuided(x0 ?? view.x0);
  const [k, setK] = useSynced(step);
  const trail = newton(f, df, start, 7);
  const shown = Math.min(k, trail.length - 1);
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Function"
            value={id}
            options={[
              ['omega', '$x-e^{-x}$'],
              ['sqrt2', '$x^2-2$'],
              ['arctan', '$\\arctan x$'],
            ]}
            onChange={(next) => {
              setId(next);
              setStart(NEWTON_VIEW[next].x0);
              setK(1);
            }}
          />
          <Stepper value={k} max={7} onChange={setK} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'f' },
            { tone: 2, label: 'tangents' },
          ]}
        />
      }
      readout={trail.slice(0, shown + 1).map((x, i) => (
        <Value key={i} name={`$x_{${i}}$`}>
          {text(x)}
        </Value>
      ))}
    >
      <Plot x={view.x} y={view.y} label="Newton's method follows the tangent down to the axis">
        <Curve f={f} width={2.5} />
        {trail.slice(0, shown).map((x, i) => {
          const next = trail[i + 1] as number;
          const newest = i === shown - 1;
          return (
            <g key={i} opacity={newest ? 1 : 0.4}>
              <Segment a={[x, 0]} b={[x, f(x)]} tone="muted" dashed />
              <Segment a={[x, f(x)]} b={[next, 0]} tone={2} width={2} />
              <Dot x={x} y={f(x)} tone={1} r={4} />
              <Dot x={next} y={0} tone={2} />
            </g>
          );
        })}
        <Handle
          x={start}
          y={0}
          tone={2}
          lock="x"
          name="Starting point"
          onMove={(x) => setStart(id === 'sqrt2' && Math.abs(x) < 0.25 ? 0.25 : x)}
        />
        <Note x={start} y={0} dx={0} dy={24} anchor="middle" strong>
          x₀
        </Note>
        {shown > 0 && Math.abs((trail[shown] as number) - start) > 0.12 * (view.x[1] - view.x[0]) && (
          <Note x={trail[shown] as number} y={0} dx={0} dy={24} anchor="middle" strong>
            x{'₀₁₂₃₄₅₆₇'[shown]}
          </Note>
        )}
      </Plot>
    </Figure>
  );
}

const WEB_VIEW: Record<keyof typeof FIXED_POINT, { x: Range; x0: number }> = {
  cos: { x: [-0.2, 1.7], x0: 0.2 },
  omega: { x: [-0.1, 1.9], x0: 0 },
  g1: { x: [-3, 3], x0: 0 },
  g2: { x: [-3, 4.4], x0: 4 },
  g3: { x: [-3, 4.4], x0: 4 },
};
const MAX_WEB = 30;

export function Cobweb({ g = 'cos', x0, steps = 8 }: VisualProps['cobweb']) {
  const [id, setId] = useSynced(g);
  const view = WEB_VIEW[id];
  const [start, setStart] = useGuided(x0 ?? view.x0);
  const [k, setK] = useSynced(steps);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (k >= MAX_WEB) return setPlaying(false);
    const timer = setTimeout(() => setK(k + 1), 450);
    return () => clearTimeout(timer);
  }, [playing, k, setK]);
  const { g: map } = FIXED_POINT[id];
  const trail = iterate(map, start, k);
  const web = [{ x: start, y: 0 }];
  for (const [i, next] of trail.slice(1).entries()) web.push({ x: trail[i] as number, y: next }, { x: next, y: next });
  const last = trail.at(-1) as number;
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Iteration function"
            value={id}
            options={[
              ['cos', '$\\cos x$'],
              ['omega', '$\\frac35e^{e^{-x}}$'],
              ['g1', '$\\frac{x^3+2}3$'],
              ['g2', '$\\sqrt[3]{3x-2}$'],
              ['g3', '$\\frac{4x-2}{x^2+1}$'],
            ]}
            onChange={(next) => {
              setId(next);
              setStart(WEB_VIEW[next].x0);
            }}
          />
          <PlayButton
            playing={playing}
            onToggle={() => {
              if (!playing && k >= MAX_WEB) setK(0);
              setPlaying(!playing);
            }}
          />
          <Stepper value={k} max={MAX_WEB} name="iteration" onChange={setK} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'g(x)' },
            { tone: 'muted', label: 'y = x' },
            { tone: 2, label: 'the iteration' },
          ]}
        />
      }
      readout={
        <>
          <Value name={`$x_{${trail.length - 1}}$`}>{text(last)}</Value>
          {trail.length > 1 && <Value name="Last change">{text(Math.abs(last - (trail.at(-2) as number)))}</Value>}
        </>
      }
    >
      <Plot x={view.x} y={view.x} height={360} label="Cobweb diagram of a fixed-point iteration">
        <Curve f={(x) => x} tone="muted" />
        <Curve f={map} width={2.5} samples={600} />
        <Polyline points={web} tone={2} width={1.6} />
        <Dot x={last} y={last} tone={2} r={4.5} />
        <Handle x={start} y={0} tone={2} lock="x" name="Starting point" onMove={setStart} />
        <Note x={start} y={0} dx={0} dy={24} anchor="middle" strong>
          x₀
        </Note>
      </Plot>
    </Figure>
  );
}
