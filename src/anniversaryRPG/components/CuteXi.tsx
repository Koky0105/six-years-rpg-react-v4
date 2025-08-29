export default function CuteXi({ walking }: { walking: boolean }) {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 40 40"
      className={walking ? "animate-bounce" : ""}
    >
      <defs>
        <linearGradient id="hair" x1="0" x2="1">
          <stop offset="0%" stopColor="#065f46" />
          <stop offset="100%" stopColor="#b08d57" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="18" fill="url(#hair)" opacity="0.25" />
      <circle cx="20" cy="20" r="12" fill="#ffe4e6" />
      <circle cx="16" cy="18" r="2.3" fill="#111827" />
      <circle cx="24" cy="18" r="2.3" fill="#111827" />
      <path
        d="M14 24 Q20 28 26 24"
        stroke="#111827"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M8 16 Q20 6 32 16"
        stroke="url(#hair)"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="12" cy="28" r="2" fill="#b08d57" opacity="0.7" />
      <circle cx="28" cy="28" r="2" fill="#b08d57" opacity="0.7" />
    </svg>
  );
}
