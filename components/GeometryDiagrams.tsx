import React from 'react';
import { SolidType } from '../types';

interface DiagramProps {
  type:
    | SolidType
    | 'triangle-sas'
    | 'triangle-sss'
    | 'trapezoid-congruent'
    | 'kongruen-intro'
    | 'kongruen-syarat'
    | 'similarity-triangle'
    | 'shadow-similarity'
    | 'spldv-graph'
    | 'linear-inequality'
    | 'system-inequality';
  className?: string;
}

export const GeometryDiagram: React.FC<DiagramProps> = ({ type, className = 'w-full h-44' }) => {
  switch (type) {
    case 'similarity-triangle':
      return (
        <svg viewBox="0 0 300 170" className={className} role="img" aria-label="Dua segitiga sebangun dengan sisi sebanding">
          <rect width="300" height="170" rx="14" fill="#F8FAFC" />
          <polygon points="35,140 105,140 70,70" fill="#BAE6FD" fillOpacity="0.7" stroke="#0284C7" strokeWidth="2.5" />
          <polygon points="155,140 275,140 215,20" fill="#DDD6FE" fillOpacity="0.7" stroke="#7C3AED" strokeWidth="2.5" />
          <text x="55" y="158" fontSize="11" fill="#0F2547">4</text><text x="80" y="104" fontSize="11" fill="#0F2547">3</text>
          <text x="205" y="158" fontSize="11" fill="#0F2547">8</text><text x="240" y="91" fontSize="11" fill="#0F2547">6</text>
          <text x="115" y="88" fontSize="14" fontWeight="700" fill="#6347F5">k = 2</text>
          <text x="22" y="25" fontSize="11" fontWeight="600" fill="#0284C7">Bangun awal</text>
          <text x="220" y="25" fontSize="11" fontWeight="600" fill="#7C3AED">Hasil skala</text>
        </svg>
      );
    case 'shadow-similarity':
      return (
        <svg viewBox="0 0 300 170" className={className} role="img" aria-label="Perbandingan tinggi benda dengan panjang bayangannya">
          <rect width="300" height="170" rx="14" fill="#F8FAFC" />
          <path d="M18 140H282" stroke="#64748B" strokeWidth="2" />
          <circle cx="244" cy="34" r="15" fill="#FDE68A" />
          <path d="M31 140V68M17 84L31 66L45 84M21 76H41" stroke="#0F2547" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M31 140L105 140" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
          <path d="M194 140V31M174 70L194 31L214 70M181 57H207" stroke="#7C3AED" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M194 140L270 140" stroke="#7C3AED" strokeWidth="4" strokeLinecap="round" />
          <path d="M31 68L105 140M194 31L270 140" stroke="#06B6D4" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="23" y="60" fontSize="10" fill="#0F2547">1,5 m</text><text x="48" y="157" fontSize="10" fill="#0284C7">2 m</text>
          <text x="181" y="23" fontSize="11" fontWeight="700" fill="#7C3AED">h</text><text x="220" y="157" fontSize="10" fill="#7C3AED">12 m</text>
          <text x="107" y="27" fontSize="10" fontWeight="600" fill="#475569">Sinar matahari</text>
        </svg>
      );
    case 'spldv-graph':
      return (
        <svg viewBox="0 0 300 180" className={className} role="img" aria-label="Grafik dua garis SPLDV dengan titik potong sebagai solusi">
          <rect width="300" height="180" rx="14" fill="#F8FAFC" />
          <path d="M42 145H280M52 158V20" stroke="#475569" strokeWidth="1.5" />
          <path d="M42 128L270 36" stroke="#0284C7" strokeWidth="3" />
          <path d="M42 35L270 127" stroke="#7C3AED" strokeWidth="3" />
          <path d="M155 82V145M52 82H155" stroke="#94A3B8" strokeDasharray="4 4" />
          <circle cx="155" cy="82" r="5" fill="#F43F5E" stroke="white" strokeWidth="2" />
          <text x="161" y="75" fontSize="11" fontWeight="700" fill="#BE123C">(2, 5)</text>
          <text x="229" y="34" fontSize="10" fontWeight="600" fill="#0284C7">y = 2x + 1</text>
          <text x="199" y="123" fontSize="10" fontWeight="600" fill="#7C3AED">y = −x + 7</text>
          <text x="277" y="149" fontSize="10" fill="#475569">x</text><text x="46" y="18" fontSize="10" fill="#475569">y</text>
        </svg>
      );
    case 'linear-inequality':
      return (
        <svg viewBox="0 0 300 180" className={className} role="img" aria-label="Daerah penyelesaian pertidaksamaan linear dua variabel">
          <rect width="300" height="180" rx="14" fill="#F8FAFC" />
          <path d="M48 145H278M54 157V20" stroke="#475569" strokeWidth="1.5" />
          <path d="M54 49L239 145H54Z" fill="#A7F3D0" fillOpacity="0.55" />
          <path d="M54 49L239 145" stroke="#0284C7" strokeWidth="3" />
          <circle cx="100" cy="97" r="5" fill="#7C3AED" stroke="white" strokeWidth="2" />
          <text x="107" y="92" fontSize="10" fontWeight="700" fill="#6D28D9">(2, 2)</text>
          <text x="190" y="137" fontSize="10" fontWeight="600" fill="#0369A1">x + 2y = 8</text>
          <text x="57" y="43" fontSize="9" fill="#475569">(0, 4)</text><text x="237" y="158" fontSize="9" fill="#475569">(8, 0)</text>
          <text x="274" y="150" fontSize="10" fill="#475569">x</text><text x="48" y="18" fontSize="10" fill="#475569">y</text>
          <text x="67" y="91" fontSize="10" fontWeight="600" fill="#047857">Daerah solusi</text>
        </svg>
      );
    case 'system-inequality':
      return (
        <svg viewBox="0 0 300 180" className={className} role="img" aria-label="Daerah irisan solusi sistem pertidaksamaan linear dua variabel">
          <rect width="300" height="180" rx="14" fill="#F8FAFC" />
          <path d="M45 145H280M54 157V20" stroke="#475569" strokeWidth="1.5" />
          <path d="M54 55L232 145H54Z" fill="#BFDBFE" fillOpacity="0.45" />
          <path d="M54 55L232 145" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M89 145L232 79" stroke="#7C3AED" strokeWidth="2.5" />
          <path d="M54 145L89 145L141 112L54 55Z" fill="#A7F3D0" fillOpacity="0.72" />
          <circle cx="124" cy="99" r="4" fill="#059669" stroke="white" strokeWidth="1.5" />
          <text x="130" y="94" fontSize="9" fontWeight="700" fill="#047857">Irisan</text>
          <text x="188" y="50" fontSize="9" fill="#0369A1">x + y = 4</text><text x="186" y="126" fontSize="9" fill="#6D28D9">x − y = 1</text>
          <text x="276" y="150" fontSize="10" fill="#475569">x</text><text x="48" y="18" fontSize="10" fill="#475569">y</text>
        </svg>
      );
    case 'kubus':
      return (
        <svg viewBox="0 0 240 160" className={className} role="img" aria-label="Ilustrasi Kubus">
          <rect x="0" y="0" width="240" height="160" rx="14" fill="#F8FAFC" />
          <g stroke="#0F2547" strokeWidth="2" fill="none" strokeLinejoin="round">
            <polygon points="75,45 145,45 145,115 75,115" fill="#E0F2FE" fillOpacity="0.55" />
            <polygon points="105,25 175,25 175,95 105,95" strokeDasharray="4 4" stroke="#64748B" />
            <polygon points="75,45 105,25 175,25 145,45" fill="#BAE6FD" fillOpacity="0.6" />
            <polygon points="145,45 175,25 175,95 145,115" fill="#7DD3FC" fillOpacity="0.45" />
            <line x1="75" y1="115" x2="105" y2="95" strokeDasharray="4 4" stroke="#64748B" />
          </g>
          <text x="108" y="133" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#0F2547" fontWeight="600">s</text>
          <text x="58" y="84" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#0F2547" fontWeight="600">s</text>
          <text x="163" y="42" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#7C3AED" fontWeight="600">s</text>
        </svg>
      );

    case 'balok':
      return (
        <svg viewBox="0 0 240 160" className={className} role="img" aria-label="Ilustrasi Balok">
          <rect x="0" y="0" width="240" height="160" rx="14" fill="#F8FAFC" />
          <g stroke="#0F2547" strokeWidth="2" fill="none" strokeLinejoin="round">
            <polygon points="48,58 158,58 158,120 48,120" fill="#E0F2FE" fillOpacity="0.6" />
            <polygon points="48,58 84,34 194,34 158,58" fill="#BAE6FD" fillOpacity="0.65" />
            <polygon points="158,58 194,34 194,96 158,120" fill="#DDD6FE" fillOpacity="0.55" />
            <line x1="84" y1="34" x2="84" y2="96" strokeDasharray="4 4" stroke="#64748B" />
            <line x1="48" y1="120" x2="84" y2="96" strokeDasharray="4 4" stroke="#64748B" />
            <line x1="84" y1="96" x2="194" y2="96" strokeDasharray="4 4" stroke="#64748B" />
          </g>
          <text x="100" y="138" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#0F2547" fontWeight="600">p</text>
          <text x="180" y="114" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#7C3AED" fontWeight="600">l</text>
          <text x="33" y="92" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#0284C7" fontWeight="600">t</text>
        </svg>
      );

    case 'prisma':
      return (
        <svg viewBox="0 0 240 160" className={className} role="img" aria-label="Ilustrasi Prisma Segitiga">
          <rect x="0" y="0" width="240" height="160" rx="14" fill="#F8FAFC" />
          <g stroke="#0F2547" strokeWidth="2" fill="none" strokeLinejoin="round">
            <polygon points="65,120 115,45 145,120" fill="#E0F2FE" fillOpacity="0.6" />
            <polygon points="115,45 175,30 195,105 145,120" fill="#BAE6FD" fillOpacity="0.55" />
            <line x1="65" y1="120" x2="125" y2="105" strokeDasharray="4 4" stroke="#64748B" />
            <line x1="125" y1="105" x2="175" y2="30" strokeDasharray="4 4" stroke="#64748B" />
            <line x1="125" y1="105" x2="195" y2="105" strokeDasharray="4 4" stroke="#64748B" />
          </g>
          <text x="158" y="75" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#7C3AED" fontWeight="600">t_prisma</text>
        </svg>
      );

    case 'limas':
      return (
        <svg viewBox="0 0 240 160" className={className} role="img" aria-label="Ilustrasi Limas Segiempat">
          <rect x="0" y="0" width="240" height="160" rx="14" fill="#F8FAFC" />
          <g stroke="#0F2547" strokeWidth="2" fill="none" strokeLinejoin="round">
            <polygon points="58,120 152,120 182,95 88,95" fill="#E0F2FE" fillOpacity="0.4" />
            <polygon points="120,25 58,120 152,120" fill="#BAE6FD" fillOpacity="0.55" />
            <polygon points="120,25 152,120 182,95" fill="#DDD6FE" fillOpacity="0.55" />
            <line x1="120" y1="25" x2="88" y2="95" strokeDasharray="4 4" stroke="#64748B" />
            <line x1="120" y1="25" x2="120" y2="108" stroke="#06B6D4" strokeWidth="2" strokeDasharray="3 3" />
          </g>
          <circle cx="120" cy="25" r="3.5" fill="#7C3AED" />
          <text x="126" y="76" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#0284C7" fontWeight="600">t</text>
          <text x="102" y="137" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#0F2547" fontWeight="600">s</text>
        </svg>
      );

    case 'tabung':
      return (
        <svg viewBox="0 0 240 160" className={className} role="img" aria-label="Ilustrasi Tabung">
          <rect x="0" y="0" width="240" height="160" rx="14" fill="#F8FAFC" />
          <path d="M75,42 L75,118 A45,14 0 0,0 165,118 L165,42" fill="#E0F2FE" fillOpacity="0.6" stroke="#0F2547" strokeWidth="2" />
          <ellipse cx="120" cy="42" rx="45" ry="14" fill="#BAE6FD" stroke="#0F2547" strokeWidth="2" />
          <path d="M75,118 A45,14 0 0,1 165,118" fill="none" stroke="#64748B" strokeDasharray="4 4" strokeWidth="1.5" />
          <line x1="120" y1="42" x2="165" y2="42" stroke="#7C3AED" strokeWidth="2" />
          <circle cx="120" cy="42" r="3" fill="#7C3AED" />
          <text x="138" y="37" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#7C3AED" fontWeight="600">r</text>
          <text x="174" y="84" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#0284C7" fontWeight="600">t</text>
        </svg>
      );

    case 'kerucut':
      return (
        <svg viewBox="0 0 240 160" className={className} role="img" aria-label="Ilustrasi Kerucut">
          <rect x="0" y="0" width="240" height="160" rx="14" fill="#F8FAFC" />
          <path d="M120,26 L70,118 A50,15 0 0,0 170,118 Z" fill="#E0F2FE" fillOpacity="0.65" stroke="#0F2547" strokeWidth="2" strokeLinejoin="round" />
          <path d="M70,118 A50,15 0 0,1 170,118" fill="none" stroke="#64748B" strokeDasharray="4 4" strokeWidth="1.5" />
          <line x1="120" y1="26" x2="120" y2="118" stroke="#06B6D4" strokeWidth="2" strokeDasharray="3 3" />
          <line x1="120" y1="118" x2="170" y2="118" stroke="#7C3AED" strokeWidth="2" />
          <text x="110" y="80" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#0284C7" fontWeight="600">t</text>
          <text x="142" y="133" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#7C3AED" fontWeight="600">r</text>
          <text x="152" y="70" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#0F2547" fontWeight="600">s</text>
        </svg>
      );

    case 'bola':
      return (
        <svg viewBox="0 0 240 160" className={className} role="img" aria-label="Ilustrasi Bola">
          <rect x="0" y="0" width="240" height="160" rx="14" fill="#F8FAFC" />
          <defs>
            <radialGradient id="sphereGrad" cx="38%" cy="34%" r="65%">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="65%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#0F2547" stopOpacity="0.85" />
            </radialGradient>
          </defs>
          <circle cx="120" cy="80" r="52" fill="url(#sphereGrad)" stroke="#0F2547" strokeWidth="2" />
          <ellipse cx="120" cy="80" rx="52" ry="15" fill="none" stroke="#0F2547" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="120" y1="80" x2="172" y2="80" stroke="#7C3AED" strokeWidth="2.5" />
          <circle cx="120" cy="80" r="3.5" fill="#7C3AED" />
          <text x="144" y="74" fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#0F2547" fontWeight="700">r</text>
        </svg>
      );

    case 'triangle-sas':
    case 'kongruen-syarat':
      return (
        <svg viewBox="0 0 260 150" className={className} role="img" aria-label="Ilustrasi Kekongruenan SAS">
          <rect x="0" y="0" width="260" height="150" rx="14" fill="#F8FAFC" />
          <polygon points="30,115 95,35 120,115" fill="#E0F2FE" stroke="#0F2547" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="150,115 215,35 240,115" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2" strokeLinejoin="round" />
          <path d="M84,48 A16,16 0 0,0 100,51" fill="none" stroke="#06B6D4" strokeWidth="2.5" />
          <path d="M204,48 A16,16 0 0,0 220,51" fill="none" stroke="#06B6D4" strokeWidth="2.5" />
          <line x1="58" y1="70" x2="66" y2="78" stroke="#0F2547" strokeWidth="2" />
          <line x1="178" y1="70" x2="186" y2="78" stroke="#7C3AED" strokeWidth="2" />
          <line x1="104" y1="72" x2="112" y2="70" stroke="#0F2547" strokeWidth="2" />
          <line x1="106" y1="78" x2="114" y2="76" stroke="#0F2547" strokeWidth="2" />
          <line x1="224" y1="72" x2="232" y2="70" stroke="#7C3AED" strokeWidth="2" />
          <line x1="226" y1="78" x2="234" y2="76" stroke="#7C3AED" strokeWidth="2" />
          <text x="20" y="130" fontSize="11" fontWeight="600" fill="#0F2547">A</text>
          <text x="92" y="27" fontSize="11" fontWeight="600" fill="#0F2547">B</text>
          <text x="122" y="130" fontSize="11" fontWeight="600" fill="#0F2547">C</text>
          <text x="142" y="130" fontSize="11" fontWeight="600" fill="#7C3AED">P</text>
          <text x="212" y="27" fontSize="11" fontWeight="600" fill="#7C3AED">Q</text>
          <text x="242" y="130" fontSize="11" fontWeight="600" fill="#7C3AED">R</text>
        </svg>
      );

    case 'trapezoid-congruent':
      return (
        <svg viewBox="0 0 300 170" className={className} role="img" aria-label="Dua trapesium siku-siku kongruen dengan ukuran sisi bersesuaian sama">
          <rect width="300" height="170" rx="14" fill="#F8FAFC" />
          <polygon points="25,130 25,53 100,53 145,130" fill="#E0F2FE" stroke="#0F2547" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="175,130 220,53 275,53 275,130" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M25 119H36V130M264 130V119H275" fill="none" stroke="#06B6D4" strokeWidth="2" />
          <text x="58" y="48" fontSize="10" fontWeight="600" fill="#0F2547">8 cm</text><text x="76" y="147" fontSize="10" fontWeight="600" fill="#0F2547">14 cm</text>
          <text x="27" y="96" fontSize="10" fontWeight="600" fill="#0F2547">6 cm</text><text x="139" y="91" fontSize="16" fontWeight="700" fill="#06B6D4">≅</text>
          <text x="215" y="147" fontSize="10" fontWeight="600" fill="#7C3AED">Ukuran sama</text>
        </svg>
      );
    case 'triangle-sss':
    case 'kongruen-intro':
    default:
      return (
        <svg viewBox="0 0 260 150" className={className} role="img" aria-label="Ilustrasi Bangun Datar Kongruen">
          <rect x="0" y="0" width="260" height="150" rx="14" fill="#F8FAFC" />
          <polygon points="32,115 50,42 102,42 118,115" fill="#E0F2FE" stroke="#0F2547" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="150,42 236,42 218,115 166,115" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2" strokeLinejoin="round" />
          <text x="126" y="84" fontSize="18" fontWeight="700" fill="#06B6D4">≅</text>
          <text x="48" y="134" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#0F2547">Bangun 1</text>
          <text x="166" y="134" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#7C3AED">Diputar 180°</text>
        </svg>
      );
  }
};
