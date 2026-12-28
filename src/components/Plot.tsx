import { createContext, type KeyboardEvent, type PointerEvent, type ReactNode, useContext, useId, useRef, useState } from 'react';
import { plain } from '../math/format.ts';
import { useWidth } from './hooks.ts';

/** A small plotting kit: coordinates in, SVG out. */

export type Range = readonly [number, number];
export type Tone = 1 | 2 | 3 | 4 | 5 | 'ink' | 'muted';
export const tone = (t: Tone): string => (t === 'ink' ? 'var(--ink)' : t === 'muted' ? 'var(--axis)' : `var(--s${t})`);

type Frame = {
  x: Range;
  y: Range;
  width: number;
  height: number;
  sx: (x: number) => number;
  sy: (y: number) => number;
  toData: (clientX: number, clientY: number) => { x: number; y: number };
};
const FrameContext = createContext<Frame | null>(null);
export function useFrame(): Frame {
  const frame = useContext(FrameContext);
  if (!frame) throw new Error('Only inside <Plot>');
  return frame;
}

function ticks([low, high]: Range, count: number): number[] {
  const raw = (high - low) / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 5, 10].find((m) => m * power >= raw) as number) * power;
  const out: number[] = [];
  for (let v = Math.ceil(low / step - 1e-9) * step; v <= high + 1e-9 * step; v += step) out.push(Math.abs(v) < step * 1e-6 ? 0 : v);
  return out;
}

const PI_NAMES: Record<string, string> = { '0': '0', '1': 'π', '-1': '−π', '0.5': 'π/2', '-0.5': '−π/2' };
const piTick = (v: number) => {
  const k = Math.round((v / Math.PI) * 2) / 2;
  return PI_NAMES[k] ?? `${String(k).replace('-', '−')}π`;
};

type PlotProps = {
  x: Range;
  y: Range;
  /** Describes the figure for people who cannot see it. */
  label: string;
  height?: number;
  xName?: string;
  yName?: string;
  /** Ticks in multiples of π. */
  pi?: boolean;
  /** Same scale on both axes. The ranges are then the least that is shown. */
  square?: boolean;
  bare?: boolean;
  /** Values to show for the x under the pointer. */
  readout?: (x: number) => { label: string; value: number; tone: Tone }[];
  children: ReactNode;
};

export function Plot({ x, y, label, height = 300, xName, yName, pi, square, bare, readout, children }: PlotProps) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const width = useWidth(box);
  const clip = useId();
  const [hover, setHover] = useState<number | null>(null);
  const pad = bare ? { l: 4, r: 4, t: 4, b: 4 } : { l: 40, r: 12, t: 14, b: 26 };
  const inner = { w: Math.max(10, width - pad.l - pad.r), h: height - pad.t - pad.b };
  let [viewX, view] = [x, y];
  if (square) {
    // Widen the direction with room to spare, so that everything asked for stays visible.
    const unit = Math.min(inner.w / (x[1] - x[0]), inner.h / (y[1] - y[0]));
    const around = ([low, high]: Range, pixels: number): Range => [(low + high - pixels / unit) / 2, (low + high + pixels / unit) / 2];
    [viewX, view] = [around(x, inner.w), around(y, inner.h)];
  }
  const sx = (v: number) => pad.l + ((v - viewX[0]) / (viewX[1] - viewX[0])) * inner.w;
  const sy = (v: number) => pad.t + ((view[1] - v) / (view[1] - view[0])) * inner.h;
  const toData = (clientX: number, clientY: number) => {
    const rect = (svg.current as SVGSVGElement).getBoundingClientRect();
    const px = ((clientX - rect.left) * width) / rect.width;
    const py = ((clientY - rect.top) * height) / rect.height;
    return { x: viewX[0] + ((px - pad.l) / inner.w) * (viewX[1] - viewX[0]), y: view[1] - ((py - pad.t) / inner.h) * (view[1] - view[0]) };
  };
  const frame: Frame = { x: viewX, y: view, width, height, sx, sy, toData };
  const xTicks = pi ? piTicks(viewX) : ticks(viewX, Math.max(3, Math.floor(width / 85)));
  const yTicks = ticks(view, Math.max(2, Math.floor(height / 60)));
  const at = hover !== null && hover >= viewX[0] && hover <= viewX[1] ? hover : null;
  const values = at !== null && readout ? readout(at).filter((v) => Number.isFinite(v.value)) : [];

  return (
    <div className="plot" ref={box}>
      <svg
        ref={svg}
        viewBox={`0 0 ${width} ${height}`}
        height={height}
        role="img"
        aria-label={label}
        onPointerMove={readout ? (e: PointerEvent) => setHover(toData(e.clientX, e.clientY).x) : undefined}
        onPointerLeave={readout ? () => setHover(null) : undefined}
      >
        <defs>
          <clipPath id={clip}>
            {/* A little wider than the plot, so that points on its edge stay whole. */}
            <rect x={pad.l - (bare ? 0 : 8)} y={pad.t - 8} width={inner.w + (bare ? 0 : 16)} height={inner.h + 16} />
          </clipPath>
        </defs>
        {!bare && (
          <g>
            {xTicks.map((v) => (
              <g key={v}>
                <line x1={sx(v)} x2={sx(v)} y1={pad.t} y2={height - pad.b} stroke={v === 0 ? 'var(--axis)' : 'var(--grid)'} />
                <text x={sx(v)} y={height - 9} textAnchor="middle">
                  {pi ? piTick(v) : plain(v, 6)}
                </text>
              </g>
            ))}
            {yTicks.map((v) => (
              <g key={v}>
                <line x1={pad.l} x2={width - pad.r} y1={sy(v)} y2={sy(v)} stroke={v === 0 ? 'var(--axis)' : 'var(--grid)'} />
                <text x={pad.l - 6} y={sy(v) + 4} textAnchor="end">
                  {plain(v, 6)}
                </text>
              </g>
            ))}
            {xName && (
              <text className="halo" x={width - pad.r - 4} y={height - pad.b - 7} textAnchor="end">
                {xName}
              </text>
            )}
            {yName && (
              <text className="halo" x={pad.l + 7} y={pad.t + 11}>
                {yName}
              </text>
            )}
          </g>
        )}
        <g clipPath={`url(#${clip})`}>
          <FrameContext value={frame}>{children}</FrameContext>
          {at !== null && values.length > 0 && (
            <g pointerEvents="none">
              <line x1={sx(at)} x2={sx(at)} y1={pad.t} y2={height - pad.b} stroke="var(--line-strong)" />
              {values.map((v) => (
                <circle key={v.label} cx={sx(at)} cy={sy(v.value)} r={4} fill={tone(v.tone)} stroke="var(--surface)" strokeWidth={2} />
              ))}
              {values.map((v, i) => (
                <text
                  key={v.label}
                  className="halo"
                  x={sx(at) + (sx(at) > width / 2 ? -9 : 9)}
                  y={pad.t + 14 + i * 16}
                  textAnchor={sx(at) > width / 2 ? 'end' : 'start'}
                >
                  {v.label} = {plain(v.value, 4)}
                </text>
              ))}
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}

function piTicks([low, high]: Range): number[] {
  const step = high - low > 9 ? Math.PI : Math.PI / 2;
  const out: number[] = [];
  for (let k = Math.ceil(low / step - 1e-6); k * step <= high + 1e-6; k++) out.push(k * step);
  return out;
}

type Style = { tone?: Tone; dashed?: boolean; width?: number; opacity?: number };

export function pathOf(points: readonly { x: number; y: number }[], { sx, sy, y }: Frame): string {
  const span = y[1] - y[0];
  let pen = false;
  let d = '';
  for (const p of points) {
    // Points far outside are cut, so that poles do not produce endless lines.
    if (!Number.isFinite(p.y) || p.y > y[1] + 20 * span || p.y < y[0] - 20 * span) {
      pen = false;
      continue;
    }
    d += `${pen ? 'L' : 'M'}${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`;
    pen = true;
  }
  return d;
}

export function Polyline({ points, tone: t = 1, dashed, width = 2, opacity }: Style & { points: readonly { x: number; y: number }[] }) {
  const frame = useFrame();
  return (
    <path
      d={pathOf(points, frame)}
      fill="none"
      stroke={tone(t)}
      strokeWidth={width}
      strokeDasharray={dashed ? '6 5' : undefined}
      strokeLinejoin="round"
      strokeLinecap="round"
      opacity={opacity}
    />
  );
}

const sample = (f: (x: number) => number, [a, b]: Range, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n).map((x) => ({ x, y: f(x) }));

export function Curve({
  f,
  from,
  to,
  samples = 360,
  ...style
}: Style & { f: (x: number) => number; from?: number; to?: number; samples?: number }) {
  const { x } = useFrame();
  return <Polyline points={sample(f, [from ?? x[0], to ?? x[1]], samples)} {...style} />;
}

/** The area between a function and the x-axis. */
export function Area({
  f,
  from,
  to,
  tone: t = 1,
  opacity = 0.2,
}: {
  f: (x: number) => number;
  from: number;
  to: number;
  tone?: Tone;
  opacity?: number;
}) {
  const frame = useFrame();
  const points = [{ x: from, y: 0 }, ...sample(f, [from, to], 200), { x: to, y: 0 }];
  return <path d={`${pathOf(points, frame)}Z`} fill={tone(t)} opacity={opacity} />;
}

export function Segment({
  a,
  b,
  tone: t = 'ink',
  dashed,
  width = 1.5,
  opacity,
}: Style & { a: readonly [number, number]; b: readonly [number, number] }) {
  const { sx, sy } = useFrame();
  return (
    <line
      x1={sx(a[0])}
      y1={sy(a[1])}
      x2={sx(b[0])}
      y2={sy(b[1])}
      stroke={tone(t)}
      strokeWidth={width}
      strokeDasharray={dashed ? '5 4' : undefined}
      strokeLinecap="round"
      opacity={opacity}
    />
  );
}

export function Dot({ x, y, tone: t = 1, r = 5, hollow }: { x: number; y: number; tone?: Tone; r?: number; hollow?: boolean }) {
  const { sx, sy } = useFrame();
  if (!Number.isFinite(y)) return null;
  return (
    <circle
      cx={sx(x)}
      cy={sy(y)}
      r={r}
      fill={hollow ? 'var(--surface)' : tone(t)}
      stroke={hollow ? tone(t) : 'var(--surface)'}
      strokeWidth={2}
    />
  );
}

export function Note({
  x,
  y,
  dx = 8,
  dy = -8,
  anchor = 'start',
  strong,
  children,
}: {
  x: number;
  y: number;
  dx?: number;
  dy?: number;
  anchor?: 'start' | 'middle' | 'end';
  strong?: boolean;
  children: ReactNode;
}) {
  const { sx, sy } = useFrame();
  return (
    <text className={strong ? 'halo strong' : 'halo'} x={sx(x) + dx} y={sy(y) + dy} textAnchor={anchor} pointerEvents="none">
      {children}
    </text>
  );
}

/** A point that can be dragged, or moved with the arrow keys. */
export function Handle({
  x,
  y,
  tone: t = 1,
  name,
  lock,
  onMove,
}: {
  x: number;
  y: number;
  tone?: Tone;
  name: string /** Moves only along this axis. */;
  lock?: 'x';
  onMove: (x: number, y: number) => void;
}) {
  const frame = useFrame();
  const [active, setActive] = useState(false);
  const clamp = (v: number, [a, b]: Range) => Math.min(b, Math.max(a, v));
  const move = (nx: number, ny: number) => onMove(clamp(nx, frame.x), lock ? y : clamp(ny, frame.y));
  const drag = (event: PointerEvent) => {
    const p = frame.toData(event.clientX, event.clientY);
    move(p.x, p.y);
  };
  const keys = (event: KeyboardEvent) => {
    const dx = (frame.x[1] - frame.x[0]) / 50;
    const dy = (frame.y[1] - frame.y[0]) / 50;
    const by = { ArrowLeft: [-dx, 0], ArrowRight: [dx, 0], ArrowUp: [0, dy], ArrowDown: [0, -dy] }[event.key];
    if (!by) return;
    event.preventDefault();
    move(x + (by[0] as number), y + (by[1] as number));
  };
  return (
    <g
      className="grab"
      tabIndex={0}
      role="slider"
      aria-label={name}
      aria-valuenow={Number(x.toFixed(3))}
      aria-valuetext={lock ? `x = ${x.toFixed(2)}` : `(${x.toFixed(2)}, ${y.toFixed(2)})`}
      onKeyDown={keys}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setActive(true);
      }}
      onPointerMove={active ? drag : undefined}
      onPointerUp={() => setActive(false)}
      onPointerCancel={() => setActive(false)}
    >
      <circle cx={frame.sx(x)} cy={frame.sy(y)} r={20} fill="transparent" />
      <circle
        className="ring"
        cx={frame.sx(x)}
        cy={frame.sy(y)}
        r={active ? 10 : 8}
        fill={tone(t)}
        stroke="var(--surface)"
        strokeWidth={2.5}
      />
    </g>
  );
}

export const Legend = ({ items }: { items: { tone: Tone; label: string; dashed?: boolean }[] }) => (
  <div className="legend">
    {items.map((item) => (
      <span key={item.label}>
        <i className={item.dashed ? 'dashed' : undefined} style={{ borderColor: tone(item.tone) }} />
        {item.label}
      </span>
    ))}
  </div>
);
