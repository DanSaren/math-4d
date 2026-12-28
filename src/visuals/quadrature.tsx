import { Figure, Segmented, Slider, Value } from '../components/controls.tsx';
import { useSynced } from '../components/hooks.ts';
import { Area, Curve, Dot, Legend, Plot, type Range, Segment } from '../components/Plot.tsx';
import type { VisualProps } from '../content/visuals.ts';
import { GAUSS_RULES, gauss, simpson, trapezoid } from '../math/calculus.ts';
import { INTEGRALS } from '../math/examples.ts';
import { fixed, plain } from '../math/format.ts';
import { lagrange, type Point } from '../math/interpolation.ts';

const VIEW: Record<keyof typeof INTEGRALS, { x: Range; y: Range }> = {
  logsq: { x: [0.2, 2.9], y: [-0.25, 1.4] },
  expx: { x: [0.85, 2.15], y: [0, 4.3] },
  line: { x: [-0.1, 1.1], y: [-0.3, 2.3] },
  bump: { x: [-0.2, 3.2], y: [-0.3, 2.4] },
};
type Rule = NonNullable<VisualProps['quadrature']['rule']>;

export function Quadrature({ fn = 'bump', rule = 'trapezoid', n = 2 }: VisualProps['quadrature']) {
  const [id, setId] = useSynced(fn);
  const [kind, setKind] = useSynced<Rule>(rule);
  const [wish, setN] = useSynced(n);
  const { f, a, b, exact } = INTEGRALS[id];
  const isSimpson = kind === 'simpson';
  const count = isSimpson ? Math.max(2, wish + (wish % 2)) : wish;
  const h = (b - a) / count;
  const value =
    kind === 'trapezoid'
      ? trapezoid(f, a, b, count)
      : isSimpson
        ? simpson(f, a, b, count)
        : gauss(f, a, b, kind === 'gauss2' ? 2 : 3, count);

  // Every rule integrates a polynomial through its nodes exactly. That polynomial is what is drawn.
  const width = isSimpson ? 2 * h : h;
  const pieces = Array.from({ length: isSimpson ? count / 2 : count }, (_, i) => {
    const left = a + i * width;
    const inside =
      kind === 'trapezoid' ? [0, 1] : isSimpson ? [0, 0.5, 1] : GAUSS_RULES[kind === 'gauss2' ? 2 : 3].nodes.map((t) => (t + 1) / 2);
    const nodes: Point[] = inside.map((t) => [left + t * width, f(left + t * width)]);
    return { left, right: left + width, nodes, p: lagrange(nodes) };
  });
  const evaluations = new Set(pieces.flatMap((piece) => piece.nodes.map((q) => q[0].toFixed(9)))).size;
  const { x, y } = VIEW[id];
  return (
    <Figure
      controls={
        <>
          <Segmented
            name="Rule"
            value={kind}
            options={[
              ['trapezoid', 'Trapezoid'],
              ['simpson', 'Simpson'],
              ['gauss2', 'Gauss 2'],
              ['gauss3', 'Gauss 3'],
            ]}
            onChange={setKind}
          />
          <Segmented
            name="Function"
            value={id}
            options={[
              ['bump', '$1+\\sin2x$'],
              ['logsq', '$(\\ln x)^2$'],
              ['expx', '$e^x/x$'],
              ['line', '$2-2x$'],
            ]}
            onChange={setId}
          />
          <Slider label="Intervals $n$" value={count} min={isSimpson ? 2 : 1} max={16} step={isSimpson ? 2 : 1} onChange={setN} />
        </>
      }
      legend={
        <Legend
          items={[
            { tone: 1, label: 'the function' },
            { tone: 2, label: 'what the rule integrates instead' },
          ]}
        />
      }
      readout={
        <>
          <Value name="Rule">{fixed(value, 6)}</Value>
          <Value name="Exact">{exact.toFixed(6)}</Value>
          <Value name="Error">{plain(Math.abs(exact - value) < 1e-13 ? 0 : exact - value)}</Value>
          <Value name="Function values used">{evaluations}</Value>
        </>
      }
    >
      <Plot
        x={x}
        y={y}
        label="The area under a function, replaced by simpler shapes"
        readout={(at) => (at >= a && at <= b ? [{ label: 'f', value: f(at), tone: 1 }] : [])}
      >
        {pieces.map((piece) => (
          <g key={piece.left}>
            <Area f={piece.p} from={piece.left} to={piece.right} tone={2} />
            <Segment a={[piece.left, 0]} b={[piece.left, piece.p(piece.left)]} tone={2} width={1} />
            <Segment a={[piece.right, 0]} b={[piece.right, piece.p(piece.right)]} tone={2} width={1} />
            <Curve f={piece.p} from={piece.left} to={piece.right} tone={2} samples={40} />
          </g>
        ))}
        <Curve f={f} from={Math.max(x[0], 0.01)} width={2.5} />
        {pieces.flatMap((piece) => piece.nodes.map(([u, v]) => <Dot key={`${piece.left} ${u}`} x={u} y={v} tone={2} r={4.5} />))}
      </Plot>
    </Figure>
  );
}
