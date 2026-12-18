import Spark from './Spark';

// A band of words that drifts sideways forever; it pauses on hover and stands still for reduced motion.
export default function Marquee({ items, label, className = '', reverse = false }) {
  const row = (hidden) => (
    <ul className="marquee__row" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className="flex items-center gap-6 whitespace-nowrap pr-6">
          {item}
          <Spark className="h-3 w-3 shrink-0 text-brand-gold" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`marquee ${reverse ? 'marquee--reverse' : ''} ${className}`} aria-label={label} role="region">
      <div className="marquee__track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
