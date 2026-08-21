import type { CSSProperties, ReactElement } from "react";
import type { TextesGenreId } from "./genresRecognitionQuiz.types";

type Props = {
  genreId: TextesGenreId;
  alt: string;
  className?: string;
  style?: CSSProperties;
};

/** Illustrations SVG inline (couverture / journal) — fiables avec `base: "./"`. */
export function GenreIllustration({ genreId, alt, className, style }: Props) {
  return (
    <figure className={className} style={style} aria-label={alt}>
      {ILLUSTRATIONS[genreId]}
    </figure>
  );
}

const svgProps = {
  xmlns: "http://www.w3.org/2000/svg",
  role: "img" as const,
  focusable: false as const,
};

const ILLUSTRATIONS: Record<TextesGenreId, ReactElement> = {
  poetique: (
    <svg {...svgProps} viewBox="0 0 200 280" width="140" height="196">
      <title>Couverture de recueil de poemes</title>
      <rect width="200" height="280" rx="4" fill="#2c3e50" />
      <rect x="10" y="10" width="180" height="260" rx="2" fill="#1a252f" stroke="#c9a227" strokeWidth="2" />
      <rect x="22" y="28" width="156" height="120" rx="2" fill="#34495e" />
      <path
        d="M100 48c-18 22-28 48-28 72 0 8 4 14 12 14s12-6 12-14c0-10 4-22 16-36 12 14 16 26 16 36 0 8 4 14 12 14s12-6 12-14c0-24-10-50-28-72z"
        fill="#c9a227"
        opacity="0.9"
      />
      <circle cx="100" cy="150" r="6" fill="#e8d48b" />
      <text x="100" y="198" textAnchor="middle" fill="#e8d48b" fontFamily="Georgia, serif" fontSize="15" fontStyle="italic">
        Poemes
      </text>
      <text x="100" y="222" textAnchor="middle" fill="#f5f0e6" fontFamily="Georgia, serif" fontSize="11">
        saturniens
      </text>
      <line x1="60" y1="238" x2="140" y2="238" stroke="#c9a227" strokeWidth="1" />
      <text x="100" y="258" textAnchor="middle" fill="#a0aab4" fontFamily="Georgia, serif" fontSize="10">
        P. Verlaine
      </text>
    </svg>
  ),
  narratif: (
    <svg {...svgProps} viewBox="0 0 200 280" width="140" height="196">
      <title>Couverture de conte</title>
      <rect width="200" height="280" rx="4" fill="#8b2942" />
      <rect x="10" y="10" width="180" height="260" rx="2" fill="#f7efe3" stroke="#5c1a2a" strokeWidth="2" />
      <rect x="22" y="24" width="156" height="130" rx="2" fill="#e8d5b5" />
      <path d="M40 140 Q100 90 160 140 L160 154 L40 154 Z" fill="#6b8f71" opacity="0.7" />
      <circle cx="118" cy="78" r="18" fill="#c0392b" />
      <path d="M100 96 Q118 88 136 96 L132 140 Q118 148 104 140 Z" fill="#2c3e50" />
      <circle cx="118" cy="72" r="10" fill="#f1c27d" />
      <text x="100" y="188" textAnchor="middle" fill="#5c1a2a" fontFamily="Georgia, serif" fontSize="13" fontWeight="700">
        Contes
      </text>
      <text x="100" y="210" textAnchor="middle" fill="#5c1a2a" fontFamily="Georgia, serif" fontSize="11">
        du temps passe
      </text>
      <line x1="55" y1="224" x2="145" y2="224" stroke="#8b2942" strokeWidth="1" />
      <text x="100" y="248" textAnchor="middle" fill="#7a5c4a" fontFamily="Georgia, serif" fontSize="10">
        Ch. Perrault
      </text>
    </svg>
  ),
  injonctif: (
    <svg {...svgProps} viewBox="0 0 200 280" width="140" height="196">
      <title>Couverture de livre de cuisine</title>
      <rect width="200" height="280" rx="4" fill="#5d4037" />
      <rect x="10" y="10" width="180" height="260" rx="2" fill="#fff8e7" stroke="#3e2723" strokeWidth="2" />
      <rect x="24" y="28" width="152" height="100" rx="2" fill="#ffe0b2" />
      <ellipse cx="100" cy="95" rx="42" ry="10" fill="#8d6e63" />
      <rect x="62" y="70" width="76" height="28" rx="4" fill="#a1887f" />
      <path d="M58 78 h-14" stroke="#5d4037" strokeWidth="4" strokeLinecap="round" />
      <path d="M80 58 q8-14 16 0" fill="none" stroke="#90a4ae" strokeWidth="2" />
      <path d="M100 52 q8-14 16 0" fill="none" stroke="#90a4ae" strokeWidth="2" />
      <path d="M120 58 q8-12 14 0" fill="none" stroke="#90a4ae" strokeWidth="2" />
      <text x="36" y="158" fill="#5d4037" fontFamily="Georgia, serif" fontSize="12">
        1. Prenez…
      </text>
      <text x="36" y="178" fill="#5d4037" fontFamily="Georgia, serif" fontSize="12">
        2. Melangez…
      </text>
      <text x="36" y="198" fill="#5d4037" fontFamily="Georgia, serif" fontSize="12">
        3. Faites cuire…
      </text>
      <line x1="36" y1="214" x2="164" y2="214" stroke="#d7ccc8" strokeWidth="1" />
      <text x="100" y="242" textAnchor="middle" fill="#5d4037" fontFamily="Georgia, serif" fontSize="13" fontWeight="700">
        La Cuisiniere
      </text>
      <text x="100" y="260" textAnchor="middle" fill="#8d6e63" fontFamily="Georgia, serif" fontSize="11">
        bourgeoise
      </text>
    </svg>
  ),
  descriptif: (
    <svg {...svgProps} viewBox="0 0 200 280" width="140" height="196">
      <title>Couverture Notre-Dame de Paris</title>
      <rect width="200" height="280" rx="4" fill="#1b2a41" />
      <rect x="10" y="10" width="180" height="260" rx="2" fill="#eef2f7" stroke="#0d1b2a" strokeWidth="2" />
      <rect x="22" y="24" width="156" height="128" rx="2" fill="#c5d4e8" />
      <rect x="70" y="70" width="60" height="70" fill="#4a5568" />
      <polygon points="70,70 100,42 130,70" fill="#2d3748" />
      <rect x="78" y="88" width="12" height="22" fill="#e2e8f0" />
      <rect x="110" y="88" width="12" height="22" fill="#e2e8f0" />
      <rect x="94" y="108" width="12" height="32" fill="#1a202c" />
      <rect x="55" y="100" width="14" height="40" fill="#4a5568" />
      <rect x="131" y="100" width="14" height="40" fill="#4a5568" />
      <polygon points="55,100 62,82 69,100" fill="#2d3748" />
      <polygon points="131,100 138,82 145,100" fill="#2d3748" />
      <text x="100" y="186" textAnchor="middle" fill="#1b2a41" fontFamily="Georgia, serif" fontSize="14" fontWeight="700">
        Notre-Dame
      </text>
      <text x="100" y="208" textAnchor="middle" fill="#1b2a41" fontFamily="Georgia, serif" fontSize="14" fontWeight="700">
        de Paris
      </text>
      <line x1="55" y1="222" x2="145" y2="222" stroke="#718096" strokeWidth="1" />
      <text x="100" y="248" textAnchor="middle" fill="#4a5568" fontFamily="Georgia, serif" fontSize="10">
        Victor Hugo
      </text>
    </svg>
  ),
  dialogue: (
    <svg {...svgProps} viewBox="0 0 200 280" width="140" height="196">
      <title>Affiche Tartuffe</title>
      <rect width="200" height="280" rx="4" fill="#3d1c29" />
      <rect x="10" y="10" width="180" height="260" rx="2" fill="#1a0f14" stroke="#d4af37" strokeWidth="2" />
      <text x="100" y="48" textAnchor="middle" fill="#d4af37" fontFamily="Georgia, serif" fontSize="11" letterSpacing="2">
        THEATRE
      </text>
      <circle cx="72" cy="100" r="28" fill="#f5e6c8" />
      <circle cx="128" cy="100" r="28" fill="#f5e6c8" />
      <path d="M58 92 q14 8 28 0" fill="none" stroke="#3d1c29" strokeWidth="2" />
      <path d="M58 108 q14 12 28 0" fill="none" stroke="#3d1c29" strokeWidth="2" />
      <circle cx="64" cy="88" r="2.5" fill="#3d1c29" />
      <circle cx="80" cy="88" r="2.5" fill="#3d1c29" />
      <path d="M114 92 q14 8 28 0" fill="none" stroke="#3d1c29" strokeWidth="2" />
      <path d="M114 116 q14 -10 28 0" fill="none" stroke="#3d1c29" strokeWidth="2" />
      <circle cx="120" cy="88" r="2.5" fill="#3d1c29" />
      <circle cx="136" cy="88" r="2.5" fill="#3d1c29" />
      <text x="100" y="168" textAnchor="middle" fill="#f5e6c8" fontFamily="Georgia, serif" fontSize="22" fontWeight="700">
        Tartuffe
      </text>
      <text x="100" y="192" textAnchor="middle" fill="#d4af37" fontFamily="Georgia, serif" fontSize="12">
        ou l'Imposteur
      </text>
      <line x1="50" y1="210" x2="150" y2="210" stroke="#d4af37" strokeWidth="1" />
      <text x="100" y="236" textAnchor="middle" fill="#c4b5a0" fontFamily="Georgia, serif" fontSize="11">
        Comedie de Moliere
      </text>
      <text x="100" y="256" textAnchor="middle" fill="#8a7a6a" fontFamily="Georgia, serif" fontSize="9">
        Acte I · Scene IV
      </text>
    </svg>
  ),
  informatif: (
    <svg {...svgProps} viewBox="0 0 220 280" width="140" height="178">
      <title>Page d encyclopedie</title>
      <rect width="220" height="280" fill="#f4f1ea" />
      <rect x="8" y="8" width="204" height="264" fill="#fffef8" stroke="#cfc8b8" strokeWidth="1" />
      <text x="18" y="32" fill="#5c5346" fontFamily="Georgia, serif" fontSize="9" letterSpacing="1">
        HISTOIRE NATURELLE
      </text>
      <line x1="18" y1="40" x2="202" y2="40" stroke="#b0a898" strokeWidth="1" />
      <text x="18" y="62" fill="#2c2a26" fontFamily="Georgia, serif" fontSize="16" fontWeight="700">
        Abeille
      </text>
      <rect x="18" y="76" width="90" height="6" rx="1" fill="#d9d2c5" />
      <rect x="18" y="88" width="84" height="6" rx="1" fill="#d9d2c5" />
      <rect x="18" y="100" width="88" height="6" rx="1" fill="#d9d2c5" />
      <rect x="18" y="112" width="78" height="6" rx="1" fill="#d9d2c5" />
      <rect x="18" y="124" width="86" height="6" rx="1" fill="#d9d2c5" />
      <rect x="18" y="136" width="70" height="6" rx="1" fill="#d9d2c5" />
      <ellipse cx="160" cy="130" rx="28" ry="18" fill="#f0c14e" />
      <path d="M140 130 h40" stroke="#5d4037" strokeWidth="2" />
      <path d="M148 122 h24 M148 138 h24" stroke="#5d4037" strokeWidth="2" />
      <ellipse cx="138" cy="118" rx="10" ry="8" fill="#90caf9" opacity="0.8" />
      <ellipse cx="182" cy="118" rx="10" ry="8" fill="#90caf9" opacity="0.8" />
      <circle cx="152" cy="128" r="3" fill="#3e2723" />
      <rect x="18" y="160" width="184" height="1" fill="#cfc8b8" />
      <text x="18" y="184" fill="#5c5346" fontFamily="Georgia, serif" fontSize="10">
        Insecte social · Ruche · Miel
      </text>
      <rect x="18" y="198" width="184" height="5" rx="1" fill="#e5dfd2" />
      <rect x="18" y="210" width="170" height="5" rx="1" fill="#e5dfd2" />
      <rect x="18" y="222" width="178" height="5" rx="1" fill="#e5dfd2" />
      <rect x="18" y="234" width="150" height="5" rx="1" fill="#e5dfd2" />
      <text x="110" y="262" textAnchor="middle" fill="#8a8274" fontFamily="Georgia, serif" fontSize="9">
        Buffon · Planche XVIII
      </text>
    </svg>
  ),
  argumentatif: (
    <svg {...svgProps} viewBox="0 0 220 280" width="140" height="178">
      <title>Page de journal d opinion</title>
      <rect width="220" height="280" fill="#ece7dc" />
      <rect x="6" y="6" width="208" height="268" fill="#faf7f0" stroke="#b8b0a0" strokeWidth="1" />
      <text x="110" y="28" textAnchor="middle" fill="#1a1a1a" fontFamily="Georgia, serif" fontSize="13" fontWeight="700" letterSpacing="1">
        LA GAZETTE
      </text>
      <line x1="16" y1="36" x2="204" y2="36" stroke="#1a1a1a" strokeWidth="2" />
      <text x="16" y="54" fill="#666" fontFamily="Georgia, serif" fontSize="8">
        Opinion · Pamphlet
      </text>
      <text x="16" y="78" fill="#111" fontFamily="Georgia, serif" fontSize="15" fontWeight="700">
        De la tolerance
      </text>
      <line x1="16" y1="86" x2="120" y2="86" stroke="#111" strokeWidth="1" />
      <rect x="16" y="98" width="88" height="5" rx="1" fill="#d0c9ba" />
      <rect x="16" y="110" width="84" height="5" rx="1" fill="#d0c9ba" />
      <rect x="16" y="122" width="88" height="5" rx="1" fill="#d0c9ba" />
      <rect x="16" y="134" width="76" height="5" rx="1" fill="#d0c9ba" />
      <rect x="16" y="146" width="86" height="5" rx="1" fill="#d0c9ba" />
      <rect x="16" y="158" width="80" height="5" rx="1" fill="#d0c9ba" />
      <rect x="16" y="170" width="88" height="5" rx="1" fill="#d0c9ba" />
      <rect x="16" y="182" width="70" height="5" rx="1" fill="#d0c9ba" />
      <rect x="114" y="98" width="88" height="5" rx="1" fill="#d0c9ba" />
      <rect x="114" y="110" width="82" height="5" rx="1" fill="#d0c9ba" />
      <rect x="114" y="122" width="88" height="5" rx="1" fill="#d0c9ba" />
      <rect x="114" y="134" width="74" height="5" rx="1" fill="#d0c9ba" />
      <rect x="114" y="146" width="86" height="5" rx="1" fill="#d0c9ba" />
      <rect x="114" y="158" width="80" height="5" rx="1" fill="#d0c9ba" />
      <rect x="114" y="170" width="88" height="5" rx="1" fill="#d0c9ba" />
      <rect x="114" y="182" width="68" height="5" rx="1" fill="#d0c9ba" />
      <rect x="16" y="200" width="186" height="48" fill="#f0ebe0" stroke="#c4bba8" strokeWidth="1" />
      <text x="110" y="222" textAnchor="middle" fill="#333" fontFamily="Georgia, serif" fontSize="10" fontStyle="italic">
        « La tolerance n'a jamais
      </text>
      <text x="110" y="236" textAnchor="middle" fill="#333" fontFamily="Georgia, serif" fontSize="10" fontStyle="italic">
        excite de guerre civile… »
      </text>
      <text x="110" y="262" textAnchor="middle" fill="#777" fontFamily="Georgia, serif" fontSize="9">
        Voltaire · 1763
      </text>
    </svg>
  ),
};
