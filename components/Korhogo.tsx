/*
  Figures inspirées de la toile de Korhogo : coton écru peint à la main par les artisans sénoufo,
  animaux en aplats bruns, remplis de points et de hachures.
  Dessins originaux, volontairement un peu irréguliers, comme au pinceau.
*/

const BRUN = "var(--color-brun)";
const ECRU = "var(--color-ecru)";

type P = { className?: string; titre?: string };

function Cadre({ vb, className, titre, children }: P & { vb: string; children: React.ReactNode }) {
  return (
    <svg viewBox={vb} className={className} role={titre ? "img" : undefined} aria-hidden={titre ? undefined : true} aria-label={titre}>
      {children}
    </svg>
  );
}

/** Le calao, oiseau fondateur dans la tradition sénoufo. */
export function Calao(p: P) {
  return (
    <Cadre vb="0 0 120 90" {...p}>
      <path d="M30 52 C 30 34, 52 26, 68 32 C 80 36, 84 48, 78 58 C 70 70, 44 72, 30 52 Z" fill={BRUN} />
      <path d="M72 34 C 78 22, 92 20, 98 26 C 104 31, 102 36, 96 36 C 108 40, 116 50, 114 56 C 104 48, 92 42, 80 42 Z" fill={BRUN} />
      <path d="M88 22 C 92 14, 100 14, 102 20 C 98 20, 94 22, 90 25 Z" fill={BRUN} />
      <circle cx="86" cy="31" r="2.6" fill={ECRU} />
      <path d="M32 54 C 18 56, 8 64, 4 74 C 14 70, 24 66, 34 62 Z" fill={BRUN} />
      <g stroke={BRUN} strokeWidth="3" strokeLinecap="round">
        <path d="M50 68 L 46 84 M 46 84 L 40 86 M 46 84 L 50 87" fill="none" />
        <path d="M62 68 L 62 84 M 62 84 L 56 86 M 62 84 L 67 87" fill="none" />
      </g>
      <g fill={ECRU}>
        {[[40, 46], [48, 42], [56, 40], [64, 42], [44, 54], [52, 52], [60, 50], [68, 50], [50, 60], [58, 60], [66, 58]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />
        ))}
      </g>
    </Cadre>
  );
}

export function Poisson(p: P) {
  return (
    <Cadre vb="0 0 120 70" {...p}>
      <path d="M14 36 C 30 12, 70 10, 90 34 C 70 58, 30 58, 14 36 Z" fill={BRUN} />
      <path d="M88 34 L 112 16 C 108 28, 108 40, 112 54 Z" fill={BRUN} />
      <circle cx="30" cy="32" r="3" fill={ECRU} />
      <g stroke={ECRU} strokeWidth="1.6" strokeLinecap="round">
        <path d="M44 22 L 76 48 M 52 20 L 82 42 M 40 30 L 68 52 M 60 20 L 84 38" />
        <path d="M44 50 L 72 22 M 52 52 L 80 26 M 62 52 L 84 32" />
      </g>
    </Cadre>
  );
}

export function Tortue(p: P) {
  return (
    <Cadre vb="0 0 120 80" {...p}>
      <g fill={BRUN}>
        <path d="M24 50 C 24 26, 86 22, 92 48 C 76 56, 40 58, 24 50 Z" />
        <path d="M90 42 C 98 36, 110 38, 112 46 C 108 52, 98 52, 92 48 Z" />
        <path d="M32 52 L 24 66 L 34 66 L 40 54 Z" />
        <path d="M76 52 L 82 66 L 92 64 L 84 52 Z" />
        <path d="M26 46 L 10 44 L 14 50 Z" />
      </g>
      <circle cx="104" cy="43" r="2.2" fill={ECRU} />
      <g fill="none" stroke={ECRU} strokeWidth="1.8">
        <path d="M44 32 L 40 50 M 58 29 L 58 52 M 72 31 L 76 51" />
        <path d="M30 42 C 50 36, 70 36, 88 42" />
      </g>
    </Cadre>
  );
}

export function Cameleon(p: P) {
  return (
    <Cadre vb="0 0 130 80" {...p}>
      <path d="M40 40 C 46 24, 82 20, 96 32 C 104 38, 106 46, 100 50 C 86 56, 54 56, 40 40 Z" fill={BRUN} />
      <path d="M96 32 L 116 30 C 120 36, 116 42, 104 46 Z" fill={BRUN} />
      <circle cx="106" cy="36" r="3" fill={ECRU} />
      <circle cx="106" cy="36" r="1.2" fill={BRUN} />
      <path d="M42 42 C 26 46, 16 58, 22 66 C 28 74, 40 68, 34 60 C 30 56, 26 60, 28 63" fill="none" stroke={BRUN} strokeWidth="5" strokeLinecap="round" />
      <g stroke={BRUN} strokeWidth="3.4" strokeLinecap="round" fill="none">
        <path d="M58 52 L 54 66 L 60 68 M 86 52 L 90 66 L 84 68" />
      </g>
      <path d="M48 30 L 52 22 L 56 28 L 60 20 L 64 26 L 68 19 L 72 25 L 76 19 L 80 26 L 84 22 L 86 28" fill="none" stroke={BRUN} strokeWidth="2.6" strokeLinejoin="round" />
      <g fill={ECRU}>
        {[[54, 38], [62, 34], [70, 32], [78, 33], [86, 36], [58, 46], [66, 44], [74, 43], [82, 44], [90, 44]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" />
        ))}
      </g>
    </Cadre>
  );
}

/** Bande de toile écrue avec un défilé d'animaux peints, séparés par des rangées de points. */
export function Frise({ className = "" }: { className?: string }) {
  const Points = () => (
    <svg viewBox="0 0 40 60" aria-hidden className="h-8 w-5 shrink-0 md:h-10">
      {[10, 22, 34, 46].map((y) => (
        <circle key={y} cx="20" cy={y} r="2.4" fill={BRUN} />
      ))}
    </svg>
  );
  return (
    <div className={`bg-ecru ${className}`}>
      <div className="h-1.5 bg-[repeating-linear-gradient(90deg,var(--color-brun)_0_10px,transparent_10px_16px)] opacity-80" />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 overflow-hidden px-5 py-4">
        <Calao className="h-14 w-auto shrink-0 md:h-16" />
        <Points />
        <Poisson className="h-10 w-auto shrink-0 md:h-12" />
        <Points />
        <Tortue className="h-11 w-auto shrink-0 md:h-14" />
        <span className="hidden md:contents">
          <Points />
          <Cameleon className="h-14 w-auto shrink-0" />
          <Points />
          <Calao className="h-16 w-auto shrink-0 -scale-x-100" />
        </span>
      </div>
      <div className="h-1.5 bg-[repeating-linear-gradient(90deg,var(--color-brun)_0_10px,transparent_10px_16px)] opacity-80" />
    </div>
  );
}
