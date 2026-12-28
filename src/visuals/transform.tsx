import { Figure, Segmented, Slider, Value } from '../components/controls.tsx';
import { useGuided, useSynced } from '../components/hooks.ts';
import { Curve, Dot, Legend, Plot, Segment, tone, useFrame } from '../components/Plot.tsx';
import { Tex } from '../components/Rich.tsx';
import type { VisualProps } from '../content/visuals.ts';
import { SIGNALS, TRANSFORMS } from '../math/examples.ts';
import { dft } from '../math/fourier.ts';

export function Transform({ fn = 'box', a = 1 }: VisualProps['transform']) {
  const [id, setId] = useSynced(fn);
  const [value, setA] = useGuided(a);
  const { f, F, tex, image } = TRANSFORMS[id];
  const top = Math.max(1.25, F(0, value) * 1.15);
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Function"
            value={id}
            options={[
              ['box', 'Box'],
              ['exp', '$e^{-a|x|}$'],
              ['gauss', '$e^{-ax^2}$'],
            ]}
            onChange={setId}
          />
          <Slider label="$a$" value={Number(value.toFixed(2))} min={0.3} max={3} step={0.05} show={value.toFixed(2)} onChange={setA} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'the function f(x)' },
            { tone: 2, label: 'its transform' },
          ]}
        />
      }
      readout={<Tex tex={`f(x)=${tex}\\qquad\\hat f(\\omega)=${image}`} />}
    >
      <div className="pair">
        <Plot
          x={[-5, 5]}
          y={[-0.2, 1.25]}
          height={250}
          xName="x"
          label="The function"
          readout={(x) => [{ label: 'f', value: f(x, value), tone: 1 }]}
        >
          <Curve f={(x) => f(x, value)} samples={1200} width={2.5} />
        </Plot>
        <Plot
          x={[-12, 12]}
          y={[-0.25 * top, top]}
          height={250}
          xName="ω"
          label="Its Fourier transform"
          readout={(w) => [{ label: 'f̂', value: F(w, value), tone: 2 }]}
        >
          <Curve f={(w) => F(w, value)} tone={2} samples={600} width={2.5} />
        </Plot>
      </div>
    </Figure>
  );
}

function Stem({ x, y, on }: { x: number; y: number; on: boolean }) {
  const { sx, sy } = useFrame();
  const w = Math.min(14, (sx(1) - sx(0)) * 0.6);
  const height = sy(0) - sy(y);
  return height < 0.5 ? null : (
    <rect
      x={sx(x) - w / 2}
      y={sy(y)}
      width={w}
      height={height}
      rx={Math.min(3, height / 2)}
      fill={on ? tone(2) : 'var(--axis)'}
      opacity={on ? 1 : 0.5}
    />
  );
}

export function Dft({ signal = 'course', cutoff }: VisualProps['dft']) {
  const [id, setId] = useSynced(signal);
  const { f, N } = SIGNALS[id];
  const [wish, setCutoff] = useSynced(cutoff ?? 16);
  const limit = Math.min(wish, N / 2);
  const samples = Array.from({ length: N }, (_, k) => f(k / N));
  const spectrum = dft(samples);
  // Index n above N/2 is the negative frequency n − N.
  const frequency = (n: number) => (n <= N / 2 ? n : n - N);
  const kept = (n: number) => Math.abs(frequency(n)) <= limit;
  const filtered = (t: number) =>
    spectrum.reduce((sum, { re, im }, n) => {
      if (!kept(n)) return sum;
      const angle = 2 * Math.PI * frequency(n) * t;
      return sum + (re * Math.cos(angle) - im * Math.sin(angle)) / N;
    }, 0);
  const sizes = spectrum.map((c) => Math.hypot(c.re, c.im));
  const top = Math.max(...sizes) * 1.15;
  const complete = limit >= N / 2;
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Signal"
            value={id}
            options={[
              ['alternating', '$(1,0,-1,0)$'],
              ['mix', 'Two sines'],
              ['course', 'Product of waves'],
            ]}
            onChange={(next) => {
              setId(next);
              setCutoff(16);
            }}
          />
          <Slider label="Keep frequencies up to" value={limit} min={0} max={N / 2} onChange={setCutoff} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'the signal and its samples' },
            { tone: 2, label: 'size of f̂ₙ' },
            { tone: 3, label: complete ? 'put together again' : 'after the filter' },
          ]}
        />
      }
      readout={
        <>
          <Tex tex={`f(t)=${SIGNALS[id].tex}`} />
          <Value name="Samples $N$">{N}</Value>
          <Value name="Frequencies in the signal">{sizes.flatMap((s, n) => (s > 1e-6 && n <= N / 2 ? [n] : [])).join(', ')}</Value>
        </>
      }
    >
      <Plot x={[0, 1]} y={[-1.5, 2.1]} height={215} xName="t" label="A signal, its samples, and the signal after the filter">
        <Curve f={f} opacity={0.45} />
        <Curve f={filtered} tone={3} width={2.5} />
        {samples.map((v, k) => (
          <g key={k}>
            <Segment a={[k / N, 0]} b={[k / N, v]} tone={1} width={1} opacity={0.5} />
            <Dot x={k / N} y={v} r={4} />
          </g>
        ))}
      </Plot>
      <Plot x={[-0.6, N - 0.4]} y={[0, top]} height={150} xName="n" label="The size of each DFT coefficient">
        {sizes.map((s, n) => (
          <Stem key={n} x={n} y={s} on={kept(n)} />
        ))}
      </Plot>
    </Figure>
  );
}
