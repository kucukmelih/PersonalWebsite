/** Marka işareti: ışıklı bir perdenin önünde duran "M" gölgesi. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="mark-light" cx="62%" cy="30%" r="85%">
          <stop offset="0" stopColor="#f6efff" />
          <stop offset="0.42" stopColor="#a869ff" />
          <stop offset="1" stopColor="#4a17b8" />
        </radialGradient>
      </defs>
      <path fill="url(#mark-light)" d="M0 2h32v28H0z" />
      <path fill="#0a0313" d="M5 30V9.4L16 19.6 27 9.4V30h-6.2v-8.6L16 25.8l-4.8-4.4V30z" />
    </svg>
  );
}
