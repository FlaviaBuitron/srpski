// Iconos SVG mínimos (solo los que tienen función).
const S = ({ children, size = 20, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
);
export const SpeakerIcon = (p) => (
  <S {...p}>
    <path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" stroke="none" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    <path d="M18.5 5.5a9 9 0 0 1 0 13" />
  </S>
);
export const TurtleIcon = (p) => (
  <S {...p}>
    <path d="M4 15c0-4 3.5-7 8-7s7 3 7 6v1H4z" />
    <path d="M19 13h2a1.5 1.5 0 0 1 0 3h-2" />
    <path d="M7 15v3M15 15v3" />
  </S>
);
export const CloseIcon = (p) => (
  <S {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </S>
);
export const CheckIcon = (p) => (
  <S {...p}>
    <path d="m5 12 5 5 9-10" />
  </S>
);
export const XIcon = CloseIcon;
export const ArrowRight = (p) => (
  <S {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </S>
);
export const ChevronLeft = (p) => (
  <S {...p}>
    <path d="m15 6-6 6 6 6" />
  </S>
);
export const LockIcon = (p) => (
  <S {...p}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </S>
);
