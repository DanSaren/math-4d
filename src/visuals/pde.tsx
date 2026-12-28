import { Figure, PlayButton, Segmented, Slider, Stepper, Value } from '../components/controls.tsx';
import { useGuided, usePlayback, useSynced } from '../components/hooks.ts';
import { Curve, Legend, Plot, type Range, tone, useFrame } from '../components/Plot.tsx';
import { Tex } from '../components/Rich.tsx';
import type { VisualProps } from '../content/visuals.ts';
import { dAlembert, HEAT, heatSolution, lineHeat, pluck } from '../math/examples.ts';

const { PI } = Math;
const ROD = 60;

/** The temperature as colour along the rod: blue is cold, orange is hot, grey is zero. */
function Rod({ u, scale }: { u: (x: number) => number; scale: number }) {
  const { sx, height } = useFrame();
  return Array.from({ length: ROD }, (_, i) => {
    const value = u(((i + 0.5) * PI) / ROD) / scale;
    const share = Math.round(Math.min(1, Math.abs(value)) * 100);
    return (
      <rect
        key={i}
        x={sx((i * PI) / ROD)}
        y={2}
        width={sx(PI / ROD) - sx(0) + 0.6}
        height={height - 4}
        fill={`color-mix(in srgb, var(--${value > 0 ? 's2' : 's1'}) ${share}%, var(--sunken))`}
      />
    );
  });
}

function Modes({ values }: { values: number[] }) {
  const { sx, sy } = useFrame();
  const w = Math.min(26, (sx(1) - sx(0)) * 0.55);
  return values.map((v, i) => {
    const size = Math.abs(sy(v) - sy(0));
    return size < 0.3 ? null : (
      <rect key={i} x={sx(i + 1) - w / 2} y={Math.min(sy(0), sy(v))} width={w} height={size} rx={Math.min(3, size / 2)} fill={tone(3)} />
    );
  });
}

const HEAT_VIEW: Record<keyof typeof HEAT, { y: Range; bars: Range; end: number }> = {
  course: { y: [-2.8, 0.5], bars: [-2.8, 0.4], end: 0.8 },
  mixed: { y: [-1.2, 1.9], bars: [-0.7, 1.2], end: 1.5 },
  constant: { y: [-0.2, 1.4], bars: [-0.2, 1.4], end: 2 },
};

export function Heat({ initial = 'mixed', t = 0 }: VisualProps['heat']) {
  const [id, setId] = useSynced(initial);
  const [time, setTime] = useGuided(t);
  const problem = HEAT[id];
  const view = HEAT_VIEW[id];
  const { playing, toggle } = usePlayback(time, setTime, { end: view.end, speed: view.end / 7 });
  const u = heatSolution(problem, time);
  const modes = Array.from({ length: 7 }, (_, i) => problem.B(i + 1) * Math.exp(-problem.c2 * (i + 1) ** 2 * time));
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Initial temperature"
            value={id}
            options={[
              ['mixed', 'Three modes'],
              ['course', '$x(x-\\pi)$'],
              ['constant', '$1$'],
            ]}
            onChange={(next) => {
              setId(next);
              setTime(0);
            }}
          />
          <PlayButton playing={playing} onToggle={toggle} />
          <Slider
            label="$t$"
            value={Number(time.toFixed(3))}
            min={0}
            max={view.end}
            step={0.005}
            show={time.toFixed(2)}
            onChange={setTime}
          />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'temperature now' },
            { tone: 'muted', label: 'at t = 0', dashed: true },
            { tone: 3, label: 'size of each mode sin nx' },
          ]}
        />
      }
      readout={<Tex tex={`u_t=${problem.c2 === 1 ? '' : problem.c2}u_{xx},\\quad u(x,0)=${problem.tex},\\quad u(0,t)=u(\\pi,t)=0`} />}
    >
      <Plot
        x={[0, PI]}
        y={view.y}
        pi
        height={235}
        xName="x"
        label="The temperature along the rod"
        readout={(x) => [{ label: 'u', value: u(x), tone: 1 }]}
      >
        <Curve f={problem.f} tone="muted" dashed />
        <Curve f={u} width={3} samples={240} />
      </Plot>
      <div className="under-plot rod">
        <Plot bare x={[0, PI]} y={[0, 1]} height={26} label="The rod, coloured by temperature">
          <Rod u={u} scale={id === 'course' ? 2.47 : 1.3} />
        </Plot>
      </div>
      <Plot x={[0.4, 7.6]} y={view.bars} height={135} xName="n" label="The size of each mode">
        <Modes values={modes} />
      </Plot>
    </Figure>
  );
}

export function Wave({ view = 'standing', mode = 2 }: VisualProps['wave']) {
  const [type, setType] = useSynced(view);
  const [n, setN] = useSynced(mode);
  const [time, setTime] = useSynced(0.4);
  const { playing, toggle } = usePlayback(time, setTime, { end: 2 * PI, speed: 0.9 });
  const shape = type === 'standing' ? (x: number) => Math.sin(n * x) : pluck;
  const { right, left } = dAlembert(shape, time);
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Initial shape"
            value={type}
            options={[
              ['standing', 'One mode'],
              ['travelling', 'A pluck'],
            ]}
            onChange={setType}
          />
          <PlayButton playing={playing} onToggle={toggle} />
          {type === 'standing' && <Stepper value={n} max={6} name="mode" onChange={(v) => setN(Math.max(1, v))} />}
          <Slider label="$t$" value={Number(time.toFixed(2))} min={0} max={6.28} step={0.01} show={time.toFixed(2)} onChange={setTime} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'the string' },
            { tone: 2, label: 'half that travels right', dashed: true },
            { tone: 3, label: 'half that travels left', dashed: true },
          ]}
        />
      }
      readout={
        <Tex
          tex={
            type === 'standing'
              ? `u=\\cos ${n === 1 ? '' : n}t\\,\\sin ${n === 1 ? '' : n}x=\\tfrac12\\big(\\sin ${n === 1 ? '' : n}(x-t)+\\sin ${n === 1 ? '' : n}(x+t)\\big)`
              : 'u=\\tfrac12\\big(f(x-t)+f(x+t)\\big)'
          }
        />
      }
    >
      <Plot x={[0, PI]} y={[-1.2, 1.2]} pi height={270} xName="x" label="A vibrating string and the two travelling waves it consists of">
        <Curve f={right} tone={2} dashed />
        <Curve f={left} tone={3} dashed />
        <Curve f={(x) => right(x) + left(x)} width={3} />
      </Plot>
    </Figure>
  );
}

export function Kernel({ t = 0.2, initial = 'peak' }: VisualProps['kernel']) {
  const [kind, setKind] = useSynced(initial);
  const [time, setTime] = useGuided(t);
  const { playing, toggle } = usePlayback(time, setTime, { start: 0.01, end: 3, speed: 0.45 });
  const at = Math.max(0.01, time);
  const u = lineHeat(kind, at);
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Initial temperature"
            value={kind}
            options={[
              ['peak', 'All heat at one point'],
              ['box', 'Box'],
            ]}
            onChange={setKind}
          />
          <PlayButton playing={playing} onToggle={toggle} />
          <Slider label="$t$" value={Number(at.toFixed(2))} min={0.01} max={3} step={0.01} show={at.toFixed(2)} onChange={setTime} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'temperature now' },
            ...(kind === 'box' ? [{ tone: 'muted' as const, label: 'at t = 0', dashed: true }] : []),
          ]}
        />
      }
      readout={
        <>
          <Tex
            tex={kind === 'peak' ? `u=\\frac1{\\sqrt{4\\pi t}}e^{-x^2/4t}` : `u=\\frac1{\\sqrt{4\\pi t}}\\int_{-1}^1e^{-(x-y)^2/4t}dy`}
          />
          <Value name="Total heat (constant)">{kind === 'peak' ? 1 : 2}</Value>
        </>
      }
    >
      <Plot
        x={[-6, 6]}
        y={[-0.08, 1.3]}
        height={270}
        xName="x"
        label="Heat that spreads out along a line"
        readout={(x) => [{ label: 'u', value: u(x), tone: 1 }]}
      >
        {kind === 'box' && <Curve f={(x) => (Math.abs(x) <= 1 ? 1 : 0)} tone="muted" dashed samples={1200} />}
        <Curve f={u} width={3} samples={300} />
      </Plot>
    </Figure>
  );
}
