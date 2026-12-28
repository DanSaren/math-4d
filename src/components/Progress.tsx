import type { SkillRecord } from '../state/progress.ts';

export const Meter = ({ value, label }: { value: number; label: string }) => (
  <div
    className="meter"
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(value * 100)}
  >
    <div style={{ width: `${Math.round(value * 100)}%` }} />
  </div>
);

/** The last five answers: filled for right. */
export function Dots({ record }: { record: SkillRecord | undefined }) {
  const recent = record?.recent ?? [];
  const right = recent.reduce((a, b) => a + b, 0);
  return (
    <span
      className="dots"
      role="img"
      aria-label={recent.length === 0 ? 'Not tried yet' : `${right} of the last ${recent.length} answers were right`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className={recent[i] === 1 ? 'on' : recent[i] === 0 ? 'off' : undefined} />
      ))}
    </span>
  );
}
