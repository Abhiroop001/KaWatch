export default function KaWatchLogo({ className = "h-9 w-9" }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="KaWatch emblem"
    >
      <rect width="40" height="40" rx="10" fill="url(#kw-bg)" />
      <path
        d="M20 5L33 10.5V20.5C33 27.6 27.4 33.4 20 35.5C12.6 33.4 7 27.6 7 20.5V10.5L20 5Z"
        stroke="#60A5FA"
        strokeWidth="1.6"
        fill="#0B2347"
        fillOpacity="0.85"
      />
      <path
        d="M11 26L17.2 15.5L21.5 21.5L24.8 17.2L29 26H11Z"
        fill="url(#kw-peak)"
      />
      <circle cx="24.8" cy="14" r="2.2" fill="#F59E0B" />
      <defs>
        <linearGradient id="kw-bg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1D4ED8" />
          <stop offset="1" stopColor="#08172E" />
        </linearGradient>
        <linearGradient id="kw-peak" x1="20" y1="15" x2="20" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#93C5FD" />
          <stop offset="1" stopColor="#2563EB" />
        </linearGradient>
      </defs>
    </svg>
  );
}
