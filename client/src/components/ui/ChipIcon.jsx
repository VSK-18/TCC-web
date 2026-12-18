import Icon from './Icon';

// A lucide icon mounted on a little IC chip. The pins light gold when the
// surrounding card (a `.group`) is hovered or focused.
export default function ChipIcon({ name, tone = 'blue', size = 'md' }) {
  const box = size === 'sm' ? 'h-11 w-11' : 'h-14 w-14';
  const icon = size === 'sm' ? 'h-5 w-5' : 'h-6 w-6';
  const colors =
    tone === 'gold'
      ? 'bg-brand-gold/15 text-brand-gold-deep ring-brand-gold/30'
      : 'bg-brand-primary/[0.07] text-brand-primary ring-brand-primary/15';
  return (
    <span className={`chip-frame mx-[6px] inline-flex ${box} shrink-0 items-center justify-center rounded-xl ring-1 ${colors} transition-colors duration-300 group-hover:bg-brand-navy group-hover:text-brand-gold group-hover:ring-brand-navy`}>
      <Icon name={name} className={icon} strokeWidth={1.75} />
      <span className="absolute left-1 top-1 h-1 w-1 rounded-full bg-current opacity-50" />
    </span>
  );
}
