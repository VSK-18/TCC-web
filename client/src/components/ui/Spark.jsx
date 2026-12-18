// The four-point spark from the logo.
export default function Spark({ className = 'h-3 w-3', ...props }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...props}>
      <path
        d="M12 0c.7 6.2 2.8 9.6 12 12-9.2 2.4-11.3 5.8-12 12-.7-6.2-2.8-9.6-12-12C9.2 9.6 11.3 6.2 12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}
