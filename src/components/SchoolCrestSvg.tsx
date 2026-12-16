export function SchoolCrestSvg({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="14"
        fill="var(--pjssm-primary)"
      />
      <rect
        x="7.5"
        y="7.5"
        width="49"
        height="49"
        rx="10.5"
        stroke="var(--pjssm-accent)"
        strokeWidth="1.25"
        strokeOpacity="0.65"
      />
      {/* Open Book */}
      <path
        d="M16 40.5C20.5 38.5 26.5 38.8 32 42C37.5 38.8 43.5 38.5 48 40.5V25.5C43.5 23.5 37.5 23.8 32 27C26.5 23.8 20.5 23.5 16 25.5V40.5Z"
        stroke="#FFFBF2"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M32 27V42" stroke="#FFFBF2" strokeWidth="1.75" strokeLinecap="round" />
      {/* Diya / Flame of Vidya */}
      <path
        d="M32 12.5C33.8 15.2 35 17.2 35 19C35 20.7 33.7 22 32 22C30.3 22 29 20.7 29 19C29 17.2 30.2 15.2 32 12.5Z"
        fill="var(--pjssm-accent)"
      />
      {/* Subtle bottom saffron arc */}
      <path
        d="M21 48.5C24.5 50.2 28.2 51 32 51C35.8 51 39.5 50.2 43 48.5"
        stroke="var(--pjssm-accent)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
