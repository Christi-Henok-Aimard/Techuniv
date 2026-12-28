export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      focusable="false"
      viewBox="0 0 40 40"
    >
      <rect width="40" height="40" rx="12" fill="#2563eb" />
      <path
        d="M8 10h24v5H21.5v17h-5V15H8v-5Z"
        fill="white"
      />
      <circle cx="29" cy="29" r="3" fill="#93c5fd" />
    </svg>
  );
}
