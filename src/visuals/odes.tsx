import { useMemo } from 'react';
import { Figure, PlayButton, Slider, Stepper, Value } from '../components/controls.tsx';
import { useGuided, useGuidedList, usePlayback, useSynced } from '../components/hooks.ts';
import { Curve, Dot, Handle, Legend, Note, Plot, Polyline, Segment, type Tone, tone, useFrame } from '../components/Plot.tsx';
import type { VisualProps } from '../content/visuals.ts';
import { fixed, plain } from '../math/format.ts';
import {
  amplification,
  type MethodId,
  realStabilityLimit,
  rkStep,
  rkStepVector,
  solve,
  stabilityPolynomial,
  TABLEAUX,
  type VectorField,
} from '../math/ode.ts';

function MethodPicker({ value, onChange }: { value: MethodId; onChange: (id: MethodId) => void }) {
  return (
    <label className="row small">
      Method
      <select className="button" value={value} onChange={(e) => onChange(e.target.value as MethodId)}>
        {Object.entries(TABLEAUX).map(([id, { name }]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

// ——— One step, stage by stage ———

const slope = (t: number, y: number) => y - t * t + 1;
const exact = (t: number) => (t + 1) ** 2 - 0.5 * Math.exp(t);
const Y0 = 0.5;

function SlopeField() {
  const { sx, sy, x, y } = useFrame();
  const marks = [];
  for (let t = Math.ceil(x[0] * 5) / 5; t <= x[1]; t += 0.2) {
    for (let v = Math.ceil(y[0] * 2) / 2; v <= y[1]; v += 0.5) {
      const [dx, dy] = [sx(1) - sx(0), sy(0) - sy(1)];
      const [ux, uy] = [dx, slope(t, v) * dy];
      const scale = 7 / Math.hypot(ux, uy);
      marks.push(
        `M${(sx(t) - ux * scale).toFixed(1)} ${(sy(v) + uy * scale).toFixed(1)}L${(sx(t) + ux * scale).toFixed(1)} ${(sy(v) - uy * scale).toFixed(1)}`,
      );
    }
  }
  return <path d={marks.join('')} stroke="var(--line-strong)" strokeWidth={1.2} />;
}

const SUB = '₀₁₂₃₄';
const toneOf = (i: number) => (i + 1) as Tone;

export function Stages({ method = 'heun', stage = 1, h = 1.6 }: VisualProps['stages']) {
  const [id, setId] = useSynced(method);
  const [size, setSize] = useGuided(h);
  const [wish, setStage] = useSynced(stage);
  const tableau = TABLEAUX[id];
  const count = tableau.b.length;
  const shown = Math.min(wish, count + 1);
  const { y: y1, k } = rkStep(tableau, slope, 0, Y0, size);
  const points = k.map((ki, i) => {
    const row = tableau.a[i] as number[];
    return { t: (tableau.c[i] as number) * size, y: Y0 + size * row.reduce((sum, a, j) => sum + a * (k[j] as number), 0), k: ki };
  });
  const done = shown > count;
  const cell = (value: number) => ({ 0: '' })[value] ?? fraction(value);
  return (
    <Figure
      controls={
        <>
          <MethodPicker
            value={id}
            onChange={(next) => {
              setId(next);
              setStage(1);
            }}
          />
          <Stepper value={shown} max={count + 1} name="stage" onChange={setStage} />
          <Slider label="$h$" value={Number(size.toFixed(2))} min={0.4} max={2} step={0.05} show={size.toFixed(2)} onChange={setSize} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 'ink', label: 'exact solution', dashed: true },
            ...points.slice(0, shown).map((_, i) => ({ tone: toneOf(i), label: `slope k${SUB[i + 1]}` })),
            ...(done ? [{ tone: 'ink' as const, label: 'the step, with the weighted slope' }] : []),
          ]}
        />
      }
      readout={
        <>
          {points.slice(0, shown).map((p, i) => (
            <Value key={i} name={`$k_${i + 1}$`}>
              {fixed(p.k, 3)}
            </Value>
          ))}
          {done && (
            <>
              <Value name="$y_1$">{y1.toFixed(4)}</Value>
              <Value name="Exact">{exact(size).toFixed(4)}</Value>
            </>
          )}
        </>
      }
    >
      <p className="small muted">An example equation, y′ = y − t² + 1 with y(0) = 0.5, that shows the geometry of the method.</p>
      <div className="stages">
        <Plot
          x={[-0.15, 2.2]}
          y={[-0.2, 6.6]}
          height={330}
          xName="t"
          yName="y"
          label={`One step with ${tableau.name}, after ${shown} stages`}
        >
          <SlopeField />
          <Curve f={exact} from={0} tone="ink" dashed width={1.6} />
          {points.slice(0, shown).map((p, i) => {
            const reach = 0.24;
            return (
              <g key={i}>
                {i > 0 && <Segment a={[0, Y0]} b={[p.t, p.y]} tone={toneOf(i)} dashed opacity={0.6} />}
                <Segment a={[p.t - reach, p.y - reach * p.k]} b={[p.t + reach, p.y + reach * p.k]} tone={toneOf(i)} width={4} />
                <Dot x={p.t} y={p.y} tone={toneOf(i)} />
              </g>
            );
          })}
          {done && (
            <>
              <Segment a={[0, Y0]} b={[size, y1]} width={2.5} />
              <Segment a={[size, y1]} b={[size, exact(size)]} tone="muted" width={3} />
              <Dot x={size} y={y1} tone="ink" r={6} />
              <Note x={size} y={y1} dx={10} dy={4} strong>
                y₁
              </Note>
            </>
          )}
        </Plot>
        <table className="tableau" aria-label="Butcher tableau">
          <tbody>
            {tableau.a.map((row, i) => (
              <tr key={i} className={shown === i + 1 ? 'now' : undefined}>
                <th scope="row">{fraction(tableau.c[i] as number)}</th>
                {tableau.b.map((_, j) => (
                  <td key={j}>{cell((row as number[])[j] ?? 0)}</td>
                ))}
              </tr>
            ))}
            <tr className={done ? 'last now' : 'last'}>
              <th scope="row">
                <span className="visually-hidden">weights</span>
              </th>
              {tableau.b.map((b, j) => (
                <td key={j}>{fraction(b)}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Figure>
  );
}

function fraction(value: number): string {
  for (const bottom of [1, 2, 3, 4, 6, 8, 9, 24]) {
    const top = value * bottom;
    if (Math.abs(top - Math.round(top)) < 1e-9)
      return (bottom === 1 ? `${Math.round(top)}` : `${Math.round(top)}/${bottom}`).replace('-', '−');
  }
  return value.toFixed(3);
}

// ——— Whole solutions ———

const COMPARED = [
  { id: 'euler', tone: 2, name: 'Euler' },
  { id: 'heun', tone: 3, name: 'Heun' },
  { id: 'rk4', tone: 5, name: 'RK4' },
] as const;
const decay = (t: number, y: number) => -2 * t * y * y;
const bell = (t: number) => 1 / (1 + t * t);
const LENGTH = 2;

export function Methods({ h = 0.5 }: VisualProps['methods']) {
  const [n, setN] = useSynced(Math.max(2, Math.round(LENGTH / h)));
  const run = (id: MethodId, steps: number) => solve(TABLEAUX[id], decay, 0, 1, LENGTH / steps, steps);
  const errorAt = (id: MethodId, steps: number) => Math.abs((run(id, steps).at(-1) as { y: number }).y - bell(LENGTH));
  return (
    <Figure
      controls={
        <>
          <Slider label="Steps from 0 to 2" value={n} min={2} max={32} onChange={setN} />
          <button type="button" className="button" disabled={n > 16} onClick={() => setN(n * 2)}>
            Halve h
          </button>
        </>
      }
      legend={<Legend items={[{ tone: 1, label: 'exact: 1/(1 + t²)' }, ...COMPARED.map((m) => ({ tone: m.tone, label: m.name }))]} />}
    >
      <Plot x={[0, LENGTH]} y={[0, 1.15]} height={270} xName="t" label="Euler, Heun and RK4 compared with the exact solution of y' = −2ty²">
        <Curve f={bell} width={3} />
        {COMPARED.map((m) => {
          const points = run(m.id, n).map((p) => ({ x: p.t, y: p.y }));
          return (
            <g key={m.id}>
              <Polyline points={points} tone={m.tone} width={1.8} />
              {points.map((p) => (
                <Dot key={p.x} x={p.x} y={p.y} tone={m.tone} r={4} />
              ))}
            </g>
          );
        })}
      </Plot>
      <div className="table-scroll">
        <table className="data">
          <caption>Error at t = 2 for y′ = −2ty², y(0) = 1, with h = {(LENGTH / n).toFixed(3)}</caption>
          <thead>
            <tr>
              <th scope="col">Method</th>
              <th scope="col">h</th>
              <th scope="col">h/2</th>
              <th scope="col">Falls by a factor</th>
            </tr>
          </thead>
          <tbody>
            {COMPARED.map((m) => {
              const [one, two] = [errorAt(m.id, n), errorAt(m.id, 2 * n)];
              return (
                <tr key={m.id}>
                  <th scope="row">{m.name}</th>
                  <td>{plain(one)}</td>
                  <td>{plain(two)}</td>
                  <td>{(one / two).toFixed(1)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Figure>
  );
}

// ——— Stability ———

/** The stability region as thin horizontal lines, one per row. */
function Region({ coefficients }: { coefficients: number[] }) {
  const { sx, sy, x, y, height } = useFrame();
  const d = useMemo(() => {
    const rows = 300;
    const columns = 120;
    const step = (x[1] - x[0]) / columns;
    let path = '';
    for (let j = 0; j < rows; j++) {
      const im = y[0] + ((y[1] - y[0]) * (j + 0.5)) / rows;
      const inside = (re: number) => amplification(coefficients, re, im) <= 1;
      // The exact place where the border is crossed between two samples.
      const border = (from: number, to: number) => {
        let [a, b] = [from, to];
        const side = inside(a);
        for (let i = 0; i < 8; i++) {
          const mid = (a + b) / 2;
          if (inside(mid) === side) a = mid;
          else b = mid;
        }
        return a;
      };
      let start: number | null = inside(x[0]) ? x[0] : null;
      for (let i = 1; i <= columns; i++) {
        const re = x[0] + i * step;
        const here = inside(re);
        if (here && start === null) start = border(re - step, re);
        else if (start !== null && (!here || i === columns)) {
          path += `M${sx(start).toFixed(1)} ${sy(im).toFixed(1)}H${sx(here ? re : border(re - step, re)).toFixed(1)}`;
          start = null;
        }
      }
    }
    return path;
  }, [coefficients, sx, sy, x, y]);
  return <path d={d} stroke={tone(3)} strokeWidth={(height - 40) / 300 + 0.4} opacity={0.3} />;
}

const POWERS = 14;
export function Stability({ method = 'euler', z = -1.5 }: VisualProps['stability']) {
  const [id, setId] = useSynced(method);
  const [point, setPoint] = useGuidedList([z, 0]);
  const [re, im] = point as [number, number];
  const coefficients = useMemo(() => stabilityPolynomial(TABLEAUX[id]), [id]);
  const size = amplification(coefficients, re, im);
  // The numerical solution yₙ = R(z)ⁿ. Its real part is drawn.
  const factor = useMemo(() => {
    let [a, b] = [0, 0];
    for (let i = coefficients.length - 1; i >= 0; i--) [a, b] = [a * re - b * im + (coefficients[i] as number), a * im + b * re];
    return { a, b };
  }, [coefficients, re, im]);
  const numbers = [{ x: 0, y: 1, i: 0 }];
  for (let n = 1; n <= POWERS; n++) {
    const last = numbers[n - 1] as { y: number; i: number };
    numbers.push({ x: n, y: last.y * factor.a - last.i * factor.b, i: last.y * factor.b + last.i * factor.a });
  }
  const stable = size <= 1 + 1e-9;
  return (
    <Figure
      controls={
        <>
          <MethodPicker value={id} onChange={setId} />
          <Slider
            label="$z=\lambda h$"
            value={Number(re.toFixed(2))}
            min={-4}
            max={1}
            step={0.01}
            show={fixed(re, 2)}
            onChange={(v) => setPoint([v, 0])}
          />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 3, label: 'stable: |R(z)| ≤ 1' },
            { tone: 2, label: 'numerical solution' },
            { tone: 1, label: 'exact solution' },
          ]}
        />
      }
      readout={
        <>
          <Value name="$|R(z)|$">{size.toFixed(3)}</Value>
          <b>{stable ? 'Stable' : 'Unstable: it grows'}</b>
          <Value name="Real axis: stable down to $z=$">−{realStabilityLimit(coefficients).toFixed(3)}</Value>
        </>
      }
    >
      <div className="pair">
        <Plot x={[-4, 1.4]} y={[-3, 3]} square height={300} xName="Re z" yName="Im z" label="The stability region in the complex plane">
          <Region coefficients={coefficients} />
          <Handle
            x={re}
            y={im}
            tone={stable ? 2 : 'ink'}
            name="The number z"
            onMove={(a, b) => setPoint([a, Math.abs(b) < 0.08 ? 0 : b])}
          />
          <Note x={re} y={im} dx={12} strong>
            z
          </Note>
        </Plot>
        <Plot x={[0, POWERS]} y={[-2.5, 2.5]} height={300} xName="step n" label="The numerical and the exact solution of y' = λy">
          <Curve f={(n) => Math.exp(re * n) * Math.cos(im * n)} />
          <Polyline points={numbers} tone={2} />
          {numbers.map((p) => (
            <Dot key={p.x} x={p.x} y={p.y} tone={2} r={4} />
          ))}
        </Plot>
      </div>
    </Figure>
  );
}

// ——— Pendulum ———

const G = 9.81;
const swing: VectorField = (_, y) => [y[1] as number, -G * Math.sin(y[0] as number)];
const energy = ([angle, speed]: readonly number[]) => (speed as number) ** 2 / 2 + G * (1 - Math.cos(angle as number));
const DURATION = 6;

function trajectory(method: MethodId, h: number): number[][] {
  const states: number[][] = [[Math.PI / 4, 0]];
  for (let i = 0; i < Math.round(DURATION / h); i++) states.push(rkStepVector(TABLEAUX[method], swing, 0, states[i] as number[], h));
  return states;
}
const SWINGS = [
  { id: 'exact', tone: 1, name: 'accurate' },
  { id: 'euler', tone: 2, name: 'Euler' },
  { id: 'heun', tone: 3, name: 'Heun' },
] as const;

export function Pendulum({ h = 0.05 }: VisualProps['pendulum']) {
  const [size, setSize] = useSynced(h);
  const [time, setTime] = useSynced(0);
  const { playing, toggle } = usePlayback(time, setTime, { end: DURATION });
  const paths = useMemo(
    () => ({
      exact: { h: 0.005, states: trajectory('rk4', 0.005) },
      euler: { h: size, states: trajectory('euler', size) },
      heun: { h: size, states: trajectory('heun', size) },
    }),
    [size],
  );
  const state = (id: 'exact' | 'euler' | 'heun') => {
    const path = paths[id];
    const at = Math.min(path.states.length - 1, time / path.h);
    const [low, high] = [path.states[Math.floor(at)] as number[], path.states[Math.ceil(at)] as number[]];
    return low.map((v, i) => v + (at % 1) * ((high[i] as number) - v));
  };
  const top = Math.max(6, ...paths.euler.states.map(energy)) * 1.1;
  return (
    <Figure
      controls={
        <>
          <PlayButton playing={playing} onToggle={toggle} />
          <Slider label="$h$" value={size} min={0.01} max={0.1} step={0.01} onChange={setSize} />
        </>
      }
      legend={<Legend items={SWINGS.map((s) => ({ tone: s.tone, label: s.name }))} />}
      readout={
        <>
          <Value name="$t$">{time.toFixed(2)}</Value>
          {SWINGS.map((s) => (
            <Value key={s.id} name={`Energy, ${s.name}:`}>
              {energy(state(s.id)).toFixed(3)}
            </Value>
          ))}
        </>
      }
    >
      <div className="pair">
        <Plot bare square x={[-1.35, 1.35]} y={[-1.3, 1.3]} height={270} label="Three pendulums, each computed with its own method">
          {SWINGS.map((s) => {
            const angle = state(s.id)[0] as number;
            const [x, y] = [Math.sin(angle), -Math.cos(angle)];
            return (
              <g key={s.id}>
                <Segment a={[0, 0]} b={[x, y]} tone={s.tone} width={2.5} />
                <Dot x={x} y={y} tone={s.tone} r={11} />
              </g>
            );
          })}
          <Dot x={0} y={0} tone="muted" r={4} />
        </Plot>
        <Plot x={[0, DURATION]} y={[0, top]} height={270} xName="t" yName="energy" label="The energy of each pendulum over time">
          {SWINGS.map((s) => (
            <Polyline
              key={s.id}
              points={paths[s.id].states.map((v, i) => ({ x: i * paths[s.id].h, y: energy(v) }))}
              tone={s.tone}
              width={s.id === 'heun' ? 3 : 2}
              dashed={s.id === 'heun'}
            />
          ))}
          <Segment a={[time, 0]} b={[time, top]} tone="muted" dashed />
        </Plot>
      </div>
    </Figure>
  );
}
