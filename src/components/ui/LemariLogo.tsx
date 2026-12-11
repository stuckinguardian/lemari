interface LemariLogoProps {
  className?: string;
  iconClassName?: string;
}

/**
 * Logo mark Lemari: siluet lemari kayu klasik dua pintu (outline putih di atas #16171A).
 */
export function LemariLogo({
  className = 'w-8 h-8 rounded-lg bg-lemari-text text-white flex items-center justify-center shrink-0',
  iconClassName = 'w-[18px] h-[18px]',
}: LemariLogoProps) {
  return (
    <span className={className} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={iconClassName}
      >
        {/* Cornice atas sedikit menjorok */}
        <path d="M3.5 4.5h17" />
        {/* Bodi utama lemari */}
        <rect x="5" y="4.5" width="14" height="15" rx="1" />
        {/* Garis pembagi dua pintu */}
        <line x1="12" y1="4.5" x2="12" y2="19.5" />
        {/* Panel lengkung halus pada tiap pintu */}
        <path d="M6.75 17V9a1.5 1.5 0 0 1 3 0v8" />
        <path d="M14.25 17V9a1.5 1.5 0 0 1 3 0v8" />
        {/* Dua kenop bulat kecil dekat garis tengah */}
        <circle cx="10.75" cy="12.5" r="0.45" />
        <circle cx="13.25" cy="12.5" r="0.45" />
        {/* Dua kaki pendek di bawah */}
        <line x1="6.75" y1="19.5" x2="6.75" y2="21.5" />
        <line x1="17.25" y1="19.5" x2="17.25" y2="21.5" />
      </svg>
    </span>
  );
}
