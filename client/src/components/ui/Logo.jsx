import mark from '../../assets/brand/mark.png';
import wordmark from '../../assets/brand/wordmark.png';

// The logo's own mark and wordmark, cut from the official file and set side by
// side so the name stays legible at navigation size.
export default function Logo({ className = '' }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <img src={mark} alt="" width="274" height="237" className="h-10 w-auto sm:h-11" />
      <span className="flex flex-col gap-[5px]">
        <span className="font-mono text-[9px] font-semibold uppercase leading-none tracking-[0.35em] text-brand-gold-deep">The</span>
        <img src={wordmark} alt="The Curious Creators" width="578" height="40" className="h-[13px] w-auto sm:h-[15px]" />
      </span>
    </span>
  );
}
