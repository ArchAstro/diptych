// Local helpers for the foundations demos. Not a demo itself (no Bad/Good exports).
import "./fnd-shared.css";

export function Spinner({ size = 14 }: { size?: number }) {
  return <span className="fnd-spin" style={{ width: size, height: size }} aria-hidden />;
}

/** Person-plus glyph (not in the kit icon set). Same 20px stroke geometry as kit icons. */
export function UserPlusIcon({ size = 18, stroke = 1.7 }: { size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.5 16.5a5.5 5.5 0 0 1 9.6-3.6M15.5 11v5M13 13.5h5" />
    </svg>
  );
}

/** Seconds with one decimal, e.g. 2.4s */
export const secs = (ms: number) => `${(ms / 1000).toFixed(1)}s`;
