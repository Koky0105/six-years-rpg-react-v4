export default function MagicCircle({
  x,
  y,
  tile,
  visible,
}: {
  x: number;
  y: number;
  tile: number;
  visible: boolean;
}) {
  if (!visible) return null;
  const s = tile;
  return (
    <svg
      className="absolute magic-rotate"
      viewBox="0 0 100 100"
      width={s}
      height={s}
      style={{ left: x * tile, top: y * tile, mixBlendMode: "screen" }}
    >
      <defs>
        <radialGradient id="mg">
          <stop offset="0%" stopColor="#b08d57" stopOpacity="0.6" />
          <stop offset="60%" stopColor="#4ade80" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle
        cx="50"
        cy="50"
        r="46"
        stroke="#b08d57"
        strokeWidth="1.5"
        fill="url(#mg)"
      />
      <circle
        cx="50"
        cy="50"
        r="33"
        stroke="#86efac"
        strokeWidth="0.8"
        fill="none"
      />
      <g stroke="#a3e635" strokeWidth="0.6">
        <line x1="50" y1="5" x2="50" y2="95" />
        <line x1="5" y1="50" x2="95" y2="50" />
        <line x1="18" y1="18" x2="82" y2="82" />
        <line x1="82" y1="18" x2="18" y2="82" />
      </g>
      <text x="50" y="12" textAnchor="middle" fontSize="6" fill="#fef3c7">
        ✧ ᚠᚨᚾᚷᚨ ✧
      </text>
      <text x="50" y="96" textAnchor="middle" fontSize="6" fill="#fef3c7">
        ✧ ᚾᛟᛞᛖ ✧
      </text>
    </svg>
  );
}
