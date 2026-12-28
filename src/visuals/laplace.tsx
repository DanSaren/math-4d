import { Figure, PlayButton, Segmented, Slider } from '../components/controls.tsx';
import { useGuided, usePlayback, useSynced } from '../components/hooks.ts';
import { Area, Curve, Dot, Handle, Legend, Note, Plot, type Range, Segment, tone, useFrame } from '../components/Plot.tsx';
import { Tex } from '../components/Rich.tsx';
import type { VisualProps } from '../content/visuals.ts';
import { CONVOLUTIONS, impulse, LAPLACE_PAIRS, PULSE_LENGTH, pulse } from '../math/examples.ts';

const PAIR_VIEW: Record<keyof typeof LAPLACE_PAIRS, Range> = { one: [-0.1, 1.3], exp: [-0.1, 1.3], sin: [-1.2, 1.2], t: [-0.1, 2.6] };

export function Laplace({ fn = 'exp', s = 1 }: VisualProps['laplace']) {
  const [id, setId] = useSynced(fn);
  const [at, setS] = useGuided(s);
  const { f, F, image } = LAPLACE_PAIRS[id];
  const damped = (t: number) => f(t) * Math.exp(-at * t);
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Function"
            value={id}
            options={[
              ['one', '$1$'],
              ['t', '$t$'],
              ['exp', '$e^{-t}$'],
              ['sin', '$\\sin2t$'],
            ]}
            onChange={setId}
          />
          <Slider label="$s$" value={Number(at.toFixed(2))} min={0.3} max={4} step={0.05} show={at.toFixed(2)} onChange={setS} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'f(t)' },
            { tone: 2, label: 'f(t)·e^(−st), and its area' },
            { tone: 3, label: 'F(s)' },
          ]}
        />
      }
      readout={<Tex tex={`F(s) = ${image},\\qquad F(${at.toFixed(2)}) = ${F(at).toFixed(3)}`} />}
    >
      <div className="pair">
        <Plot
          x={[0, 7]}
          y={PAIR_VIEW[id]}
          height={260}
          xName="t"
          label="A function and the function damped by an exponential"
          readout={(t) => [
            { label: 'f', value: f(t), tone: 1 },
            { label: 'f·e^(−st)', value: damped(t), tone: 2 },
          ]}
        >
          <Area f={damped} from={0} to={7} tone={2} opacity={0.28} />
          <Curve f={f} />
          <Curve f={damped} tone={2} />
        </Plot>
        <Plot x={[0, 4]} y={[0, 2.6]} height={260} xName="s" label="The Laplace transform as a function of s">
          <Curve f={F} from={0.02} tone={3} />
          <Segment a={[at, 0]} b={[at, F(at)]} tone="muted" dashed />
          <Handle x={at} y={F(at)} tone={3} lock="x" name="Value of s" onMove={(x) => setS(Math.max(0.3, x))} />
        </Plot>
      </div>
    </Figure>
  );
}

function Push({ from, to }: { from: number; to: number }) {
  const { sx, height } = useFrame();
  return <rect x={sx(from)} y={0} width={sx(to) - sx(from)} height={height} fill={tone(2)} opacity={0.14} />;
}

/** A spring with a weight. `y` is the displacement. */
function Spring({ y, hit }: { y: number; hit: boolean }) {
  const { sx, sy } = useFrame();
  const [top, bottom] = [sy(1.5), sy(y)];
  const coils = Array.from(
    { length: 13 },
    (_, i) => `${sx(0) + (i === 0 || i === 12 ? 0 : i % 2 ? 11 : -11)},${top + ((bottom - 14 - top) * i) / 12}`,
  ).join(' ');
  return (
    <g>
      <line x1={sx(-0.8)} x2={sx(0.8)} y1={top} y2={top} stroke="var(--axis)" strokeWidth={4} strokeLinecap="round" />
      <polyline points={coils} fill="none" stroke="var(--axis)" strokeWidth={2} strokeLinejoin="round" />
      <rect x={sx(0) - 19} y={bottom - 14} width={38} height={28} rx={6} fill={hit ? tone(2) : tone(1)} />
    </g>
  );
}

const END = 12;
export function Forcing({ kind = 'impulse', at = Math.PI, damping = 0 }: VisualProps['forcing']) {
  const [type, setType] = useSynced(kind);
  const [a, setA] = useGuided(at);
  const [c, setC] = useSynced(damping);
  const [time, setTime] = useSynced(END);
  const { playing, toggle } = usePlayback(time, setTime, { end: END, speed: 1.6 });
  const { y, free } = type === 'impulse' ? impulse(a, c) : pulse(a, c);
  const pushed = type === 'impulse' ? time >= a && time < a + 0.35 : time >= a && time < a + PULSE_LENGTH;
  const friction = c > 0 ? `${c === 0.5 ? '' : Number((2 * c).toFixed(2))}y'+` : '';
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Force"
            value={type}
            options={[
              ['impulse', 'Impulse'],
              ['pulse', 'Constant push'],
            ]}
            onChange={setType}
          />
          <PlayButton playing={playing} onToggle={toggle} />
          <Slider
            label="Time of the force"
            value={Number(a.toFixed(2))}
            min={0.2}
            max={7}
            step={0.01}
            show={a.toFixed(2)}
            onChange={setA}
          />
          <Slider label="Damping" value={c} min={0} max={1} step={0.1} onChange={setC} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'y(t)' },
            ...(type === 'impulse' ? [{ tone: 'muted' as const, label: 'without the impulse', dashed: true }] : []),
            { tone: 2, label: type === 'impulse' ? 'the impulse' : 'the force is on' },
          ]}
        />
      }
      readout={
        <Tex
          tex={
            type === 'impulse'
              ? `y''+${friction}4y=\\delta(t-${a.toFixed(2)}),\\quad y(0)=0,\\ y'(0)=1`
              : `y''+${friction}5y=3\\ \\text{ for }\\ ${a.toFixed(2)}\\le t<${(a + PULSE_LENGTH).toFixed(2)},\\quad\\text{from rest}`
          }
        />
      }
    >
      <div style={{ display: 'grid', gridTemplateColumns: '92px minmax(0, 1fr)' }}>
        <Plot bare x={[-1, 1]} y={[-1.6, 1.6]} height={280} label="A weight on a spring">
          <Spring y={y(time)} hit={pushed} />
        </Plot>
        <Plot
          x={[0, END]}
          y={[-1.6, 1.6]}
          height={280}
          xName="t"
          label="The movement of the weight"
          readout={(t) => [{ label: 'y', value: y(t), tone: 1 }]}
        >
          {type === 'pulse' && <Push from={a} to={a + PULSE_LENGTH} />}
          {type === 'impulse' && (
            <>
              <Curve f={free} tone="muted" dashed samples={500} />
              <Segment a={[a, 0]} b={[a, 1.25]} tone={2} width={3} />
              <Note x={a} y={1.25} dx={8} dy={2}>
                δ(t − a)
              </Note>
            </>
          )}
          <Curve f={y} to={time} samples={500} width={2.5} />
          <Dot x={time} y={y(time)} r={6} />
        </Plot>
      </div>
    </Figure>
  );
}

const WINDOW: Record<keyof typeof CONVOLUTIONS, { x: Range; y: Range; result: Range; start: number }> = {
  box: { x: [-1.2, 3], y: [-0.1, 1.3], result: [-0.1, 1.3], start: -0.2 },
  exp: { x: [-1.5, 6], y: [-1.15, 1.25], result: [-0.6, 0.8], start: 0 },
  gauss: { x: [-3, 3], y: [-0.1, 1.2], result: [-0.1, 1.1], start: -3 },
};

export function Convolution({ pair = 'exp', at = 1.5 }: VisualProps['convolution']) {
  const [id, setId] = useSynced(pair);
  const [t, setT] = useGuided(at);
  const { f, g, result, fTex, gTex, causal } = CONVOLUTIONS[id];
  const view = WINDOW[id];
  const { playing, toggle } = usePlayback(t, setT, { start: view.start, end: view.x[1], speed: (view.x[1] - view.start) / 6 });
  const flipped = (p: number) => g(t - p);
  const product = (p: number) => f(p) * flipped(p);
  const v = id === 'gauss' ? 'x' : 't';
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Functions"
            value={id}
            options={[
              ['box', 'Two boxes'],
              ['exp', '$\\sin3t*e^{-t}$'],
              ['gauss', 'Gaussians'],
            ]}
            onChange={(next) => {
              setId(next);
              setT(next === 'gauss' ? 0 : 1);
            }}
          />
          <PlayButton playing={playing} onToggle={toggle} />
          <Slider
            label={`$${v}$`}
            value={Number(t.toFixed(2))}
            min={view.start}
            max={view.x[1]}
            step={0.01}
            show={t.toFixed(2)}
            onChange={setT}
          />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'f' },
            { tone: 2, label: `g, flipped and moved to ${v}` },
            { tone: 3, label: 'the product, and its area' },
          ]}
        />
      }
      readout={<Tex tex={`f=${fTex},\\quad g=${gTex},\\quad(f*g)(${t.toFixed(2)})=${result(t).toFixed(3)}`} />}
    >
      <Plot
        x={view.x}
        y={view.y}
        height={215}
        xName={causal && id === 'exp' ? 'τ' : 'p'}
        label="Two functions, one flipped and moved, and their product"
      >
        <Area f={product} from={view.x[0]} to={view.x[1]} tone={3} opacity={0.4} />
        <Curve f={f} samples={900} />
        <Curve f={flipped} tone={2} samples={900} />
        <Segment a={[t, view.y[0]]} b={[t, view.y[1]]} tone="muted" dashed />
      </Plot>
      <Plot x={view.x} y={view.result} height={165} xName={v} yName="f ∗ g" label="The convolution, drawn up to the current position">
        <Curve f={result} tone="muted" dashed />
        <Curve f={result} to={t} tone={3} width={3} />
        <Segment a={[t, 0]} b={[t, result(t)]} tone="muted" dashed />
        <Handle
          x={t}
          y={result(t)}
          tone={3}
          lock="x"
          name="Position of the flipped function"
          onMove={(x) => setT(Math.max(view.start, x))}
        />
      </Plot>
    </Figure>
  );
}
