// A flat drawing of Curio, used where WebGL isn't available and on the 404 page.
export default function CurioIllustration({ className = '', lost = false }) {
  return (
    <svg viewBox="0 0 320 360" className={className} aria-hidden="true">
      <ellipse cx="160" cy="338" rx="110" ry="14" fill="#012974" opacity="0.1" />
      {/* antenna */}
      <line x1="160" y1="58" x2="160" y2="96" stroke="#012974" strokeWidth="5" strokeLinecap="round" />
      <circle cx="160" cy="44" r="26" fill="#FFC94D" opacity="0.25" />
      <circle cx="160" cy="44" r="13" fill="#DFA421" />
      {/* head */}
      <rect x="84" y="96" width="152" height="104" rx="34" fill="#F4F1EA" stroke="#012974" strokeOpacity="0.12" strokeWidth="2" />
      <rect x="72" y="128" width="14" height="38" rx="7" fill="#1A5BC4" />
      <rect x="234" y="128" width="14" height="38" rx="7" fill="#1A5BC4" />
      <rect x="100" y="114" width="120" height="66" rx="24" fill="#0B1B3F" />
      {lost ? (
        <g stroke="#6AA8F0" strokeWidth="5" strokeLinecap="round">
          <path d="M126 136l14 14M140 136l-14 14M180 136l14 14M194 136l-14 14" />
        </g>
      ) : (
        <g fill="#6AA8F0">
          <ellipse cx="133" cy="143" rx="9" ry="12" />
          <ellipse cx="187" cy="143" rx="9" ry="12" />
        </g>
      )}
      <path d={lost ? 'M146 168q14-8 28 0' : 'M148 162q12 9 24 0'} stroke="#6AA8F0" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* neck + torso */}
      <rect x="146" y="198" width="28" height="16" rx="5" fill="#012974" />
      <rect x="76" y="212" width="168" height="110" rx="30" fill="#F4F1EA" stroke="#012974" strokeOpacity="0.12" strokeWidth="2" />
      <rect x="110" y="226" width="100" height="76" rx="16" fill="#012974" />
      <path d="M176 245a24 24 0 1 0 0 38" stroke="#2A7BDB" strokeWidth="9" fill="none" strokeLinecap="round" />
      <circle cx="166" cy="264" r="8" fill="#DFA421" />
      <path d="M192 236c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9Z" fill="#DFA421" />
      {/* arms */}
      <circle cx="68" cy="234" r="14" fill="#1A5BC4" />
      <rect x="60" y="244" width="16" height="52" rx="8" fill="#012974" />
      <path d="M56 302a12 12 0 0 0 24 0" stroke="#DFA421" strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="252" cy="234" r="14" fill="#1A5BC4" />
      <rect x="244" y={lost ? 244 : 186} width="16" height="52" rx="8" fill="#012974" transform={lost ? undefined : 'rotate(-20 252 234)'} />
      <path d={lost ? 'M240 302a12 12 0 0 0 24 0' : 'M262 176a12 12 0 0 0 24 0'} stroke="#DFA421" strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* wheels */}
      <circle cx="96" cy="318" r="22" fill="#1C2333" />
      <circle cx="96" cy="318" r="10" fill="#DFA421" />
      <circle cx="224" cy="318" r="22" fill="#1C2333" />
      <circle cx="224" cy="318" r="10" fill="#DFA421" />
    </svg>
  );
}
