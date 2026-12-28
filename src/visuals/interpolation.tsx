import { Figure, Segmented, Slider, Value } from '../components/controls.tsx';
import { useGlide, useGuidedList, useSynced } from '../components/hooks.ts';
import { Curve, Dot, Handle, Legend, Note, Plot, type Range, Segment, type Tone } from '../components/Plot.tsx';
import type { VisualProps } from '../content/visuals.ts';
import { fixed } from '../math/format.ts';
import { cardinal, chebyshev, equispaced, lagrange, type Point } from '../math/interpolation.ts';

const START: [number, number][] = [
  [-2, 1],
  [0, 2],
  [1, -1],
  [3, 1.5],
];

const SUB = '₀₁₂₃₄₅';

export function Interpolation({ points = START, show = 'sum' }: VisualProps['interpolation']) {
  const [mode, setMode] = useSynced(show);
  const [flat, setFlat] = useGuidedList(points.flat());
  const nodes = Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i], flat[2 * i + 1]] as [number, number]);
  const xs = nodes.map((p) => p[0]);
  // The window depends on the given points only, so it stays still while a point is dragged.
  const [px, py] = [points.map((p) => p[0]), points.map((p) => p[1])];
  const x: Range = [Math.min(...px) - 0.8, Math.max(...px) + 0.8];
  const cardinals = mode === 'cardinals';
  const spread = Math.max(...py) - Math.min(...py) || 1;
  const y: Range = cardinals ? [-1.4, 1.8] : [Math.min(0, ...py) - 0.6 * spread, Math.max(...py) + 0.6 * spread];
  const p = lagrange(nodes);

  const move = (i: number, nx: number, ny: number) => {
    // Nodes keep their order and a small distance: two equal nodes would mean division by zero.
    const at = xs[i] as number;
    const low = Math.max(x[0], ...xs.filter((v) => v < at).map((v) => v + 0.15));
    const high = Math.min(x[1], ...xs.filter((v) => v > at).map((v) => v - 0.15));
    const next = [...flat];
    next[2 * i] = Math.min(high, Math.max(low, nx));
    if (!cardinals) next[2 * i + 1] = ny;
    setFlat(next);
  };

  // When the points are (0, …, 1, …, 0), a solution is talking about one cardinal function.
  const ones = points.flatMap((q, i) => (q[1] === 1 ? [i] : []));
  const spotlight = cardinals && ones.length === 1 && points.every((q) => q[1] === 0 || q[1] === 1) ? ones[0] : undefined;
  return (
    <Figure
      controls={
        <Segmented
          name="What to show"
          value={mode}
          options={[
            ['sum', 'The polynomial'],
            ['cardinals', 'Cardinal functions'],
          ]}
          onChange={setMode}
        />
      }
      legend={
        cardinals ? (
          <Legend
            items={nodes.map((_, i) => ({ tone: (i + 1) as Tone, label: `ℓ${SUB[i]}(x), node x${SUB[i]} = ${fixed(xs[i] as number, 2)}` }))}
          />
        ) : (
          <Legend items={[{ tone: 1, label: `The only polynomial of degree ≤ ${nodes.length - 1} through all ${nodes.length} points` }]} />
        )
      }
    >
      <Plot
        x={x}
        y={y}
        label="Interpolation through points that can be moved"
        readout={(at) =>
          cardinals
            ? nodes.map((_, i) => ({ label: `ℓ${SUB[i]}`, value: cardinal(xs, i, at), tone: (i + 1) as Tone }))
            : [{ label: 'p', value: p(at), tone: 1 }]
        }
      >
        {cardinals ? (
          nodes.map((_, i) => (
            <Curve
              key={i}
              f={(at) => cardinal(xs, i, at)}
              tone={(i + 1) as Tone}
              opacity={spotlight === undefined || spotlight === i ? 1 : 0.25}
              width={spotlight === i ? 3 : 2}
            />
          ))
        ) : (
          <Curve f={p} />
        )}
        {cardinals && <Segment a={[x[0], 1]} b={[x[1], 1]} tone="muted" dashed />}
        {nodes.map(([a, b], i) => (
          <g key={i}>
            {cardinals && <Dot x={a} y={1} tone={(i + 1) as Tone} />}
            <Handle
              x={a}
              y={cardinals ? 0 : b}
              lock={cardinals ? 'x' : undefined}
              tone={cardinals ? ((i + 1) as Tone) : 2}
              name={`Point ${i}`}
              onMove={(nx, ny) => move(i, nx, ny)}
            />
            {!cardinals && (
              <Note x={a} y={b} dx={11}>
                ({fixed(a, 1)}, {fixed(b, 1)})
              </Note>
            )}
          </g>
        ))}
      </Plot>
    </Figure>
  );
}

const runge = (x: number) => 1 / (1 + 25 * x * x);

export function Runge({ n = 9, nodes = 'equal' }: VisualProps['runge']) {
  const [count, setCount] = useSynced(n);
  const [kind, setKind] = useSynced(nodes);
  // The nodes glide between the two placements.
  const mix = useGlide(kind === 'equal' ? 0 : 1, 0.7);
  const equal = equispaced(count, -1, 1);
  const cheb = [...chebyshev(count)].reverse();
  const points: Point[] = equal.map((e, i) => {
    const x = e + mix * ((cheb[i] as number) - e);
    return [x, runge(x)];
  });
  const p = lagrange(points);
  const worst = Math.max(...equispaced(401, -1, 1).map((x) => Math.abs(p(x) - runge(x))));
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Nodes"
            value={kind}
            options={[
              ['equal', 'Equal distance'],
              ['chebyshev', 'Chebyshev'],
            ]}
            onChange={setKind}
          />
          <Slider label="Nodes" value={count} min={2} max={19} onChange={setCount} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: '1/(1 + 25x²)' },
            { tone: 2, label: `interpolation, degree ${count - 1}` },
          ]}
        />
      }
      readout={<Value name="Largest error on $[-1,1]$">{worst < 100 ? worst.toFixed(4) : worst.toFixed(0)}</Value>}
    >
      <Plot
        x={[-1.02, 1.02]}
        y={[-1.2, 1.6]}
        label="Interpolation of the Runge function"
        readout={(x) => [
          { label: 'f', value: runge(x), tone: 1 },
          { label: 'p', value: p(x), tone: 2 },
        ]}
      >
        <Curve f={runge} from={-1} to={1} />
        <Curve f={p} tone={2} from={-1} to={1} samples={500} />
        {points.map(([x, y], i) => (
          <Dot key={i} x={x} y={y} tone={2} r={4.5} />
        ))}
      </Plot>
    </Figure>
  );
}
