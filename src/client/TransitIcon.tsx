interface Props {
  name: 'bus' | 'pin' | 'route' | 'search';
  className?: string;
}

export function TransitIcon({ name, className }: Props) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {name === 'bus' && (
        <>
          <rect x="4" y="3" width="16" height="17" rx="4" />
          <path d="M4 12h16M8 7h8M7 20v1M17 20v1" />
          <circle cx="8" cy="16" r=".8" fill="currentColor" />
          <circle cx="16" cy="16" r=".8" fill="currentColor" />
        </>
      )}
      {name === 'pin' && (
        <>
          <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
          <circle cx="12" cy="10" r="2.3" />
        </>
      )}
      {name === 'route' && (
        <>
          <circle cx="6" cy="5" r="2" />
          <circle cx="18" cy="19" r="2" />
          <path d="M8 5h5a4 4 0 0 1 0 8h-2a3 3 0 0 0 0 6h5" />
        </>
      )}
      {name === 'search' && (
        <>
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 4 4" />
        </>
      )}
    </svg>
  );
}
