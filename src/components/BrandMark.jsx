/* Official Start Smart by SE emblem, redrawn as a pure vector (#se-glyph lives in
   index.html) so it stays razor sharp at any size or zoom level. */
export default function BrandMark({ className = '', size = 34 }) {
  return (
    <svg
      className={`brand-mark ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      style={{ width: size, height: size }}
    >
      <rect width="100" height="100" fill="#fde4c6" />
      <use href="#se-glyph" style={{ color: '#0c0c0c' }} />
    </svg>
  );
}
