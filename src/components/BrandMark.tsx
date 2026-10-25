export default function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span className={`inzly-brand-mark ${className}`} aria-hidden="true">
      <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10.5" cy="9" r="2.1" fill="currentColor" />
        <path d="M10.5 15v14" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M19 16h11l-11 12h11" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
