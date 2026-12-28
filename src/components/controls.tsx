import type { ReactNode } from 'react';
import { Icon } from './icons.tsx';
import { Rich } from './Rich.tsx';

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  show,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  show?: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="slider">
      <span>
        <Rich>{label}</Rich>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <output>{show ?? value}</output>
    </label>
  );
}

export function Segmented<T extends string>({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="segmented" style={{ border: 0, margin: 0, minWidth: 0 }}>
      <legend className="visually-hidden">{name}</legend>
      {options.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>
          <Rich>{label}</Rich>
        </button>
      ))}
    </fieldset>
  );
}

export const PlayButton = ({ playing, onToggle }: { playing: boolean; onToggle: () => void }) => (
  <button type="button" className="button" onClick={onToggle}>
    <Icon name={playing ? 'pause' : 'play'} size={18} />
    {playing ? 'Pause' : 'Play'}
  </button>
);

/** Previous and next, for figures that move in steps. */
export function Stepper({
  value,
  max,
  name = 'step',
  onChange,
}: {
  value: number;
  max: number;
  name?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="row">
      <button
        type="button"
        className="button icon"
        aria-label={`Previous ${name}`}
        disabled={value <= 0}
        onClick={() => onChange(value - 1)}
      >
        <Icon name="previous" />
      </button>
      <button type="button" className="button icon" aria-label={`Next ${name}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Icon name="next" />
      </button>
      <span className="small muted">
        {name} {value} of {max}
      </span>
    </div>
  );
}

export const Figure = ({
  controls,
  readout,
  legend,
  children,
}: {
  controls?: ReactNode;
  readout?: ReactNode;
  legend?: ReactNode;
  children: ReactNode;
}) => (
  <div className="figure">
    {controls && <div className="controls">{controls}</div>}
    {children}
    {legend}
    {readout && (
      <div className="readout" aria-live="off">
        {readout}
      </div>
    )}
  </div>
);

export const Value = ({ name, children }: { name: string; children: ReactNode }) => (
  <span>
    <Rich>{name}</Rich> <b>{children}</b>
  </span>
);
