import React, { useEffect, useState } from 'react';
import { LessonSlideStep, SolidType } from '../types';
import { GeometryDiagram } from './GeometryDiagrams';
import { Box, CheckCircle2, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';

interface InteractiveVideoPlayerProps {
  steps: LessonSlideStep[];
}

export const InteractiveVideoPlayer: React.FC<InteractiveVideoPlayerProps> = ({ steps }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setPlaying(false);
  }, [steps]);

  useEffect(() => {
    if (!playing || steps.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        if (prev + 1 >= steps.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 3600);
    return () => clearInterval(timer);
  }, [playing, steps.length]);

  const current = steps[activeIndex] || steps[0];
  if (!current) return null;

  return (
    <div className="bg-[#0F2547] text-white rounded-2xl overflow-hidden border border-[#1E3A6E] shadow-sm">
      <div className="px-4 py-2.5 bg-[#0A1931] flex items-center justify-between text-xs">
        <span className="font-semibold text-[#38BDF8]">Video Simulasi Konsep</span>
        <span className="font-mono text-slate-300 tabular-nums">
          Segmen {activeIndex + 1} / {steps.length}
        </span>
      </div>

      <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 bg-white rounded-xl p-2 flex items-center justify-center">
          <GeometryDiagram type={current.visualType} className="w-full h-36" />
        </div>
        <div className="md:col-span-7 space-y-2">
          <h4 className="font-display font-bold text-base text-white">{current.title}</h4>
          <p className="text-sm text-sky-100 leading-relaxed">{current.caption}</p>
          {current.formula && (
            <div className="inline-block bg-[#0A1931] border border-sky-400/30 rounded-lg px-3 py-1.5 font-mono text-xs text-[#38BDF8]">
              {current.formula}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Player Controls */}
      <div className="px-4 py-3 bg-[#0A1931]/70 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#06B6D4] text-[#0A1931] text-xs font-bold hover:bg-[#22D3EE] transition-colors cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? 'Jeda' : 'Putar'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setActiveIndex((prev) => (prev + 1) % steps.length);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" />
            <span>Berikutnya</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setPlaying(false);
                setActiveIndex(idx);
              }}
              aria-label={`Segmen ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIndex ? 'w-7 bg-[#06B6D4]' : 'w-2 bg-white/30 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

interface SolidCalculatorSandboxProps {
  solidType: SolidType;
  onOpen3D: (solid: SolidType) => void;
}

export const SolidCalculatorSandbox: React.FC<SolidCalculatorSandboxProps> = ({
  solidType,
  onOpen3D,
}) => {
  const [sizeA, setSizeA] = useState(8);
  const [sizeB, setSizeB] = useState(10);

  const labelA = solidType === 'tabung' || solidType === 'kerucut' || solidType === 'bola' ? 'Jari-jari (r)' : 'Panjang Sisi / Rusuk (s)';
  const labelB = solidType === 'kubus' || solidType === 'bola' ? null : 'Tinggi (t)';

  const pi = 3.14;
  let volume = 0;
  let surface = 0;

  if (solidType === 'kubus') {
    volume = sizeA * sizeA * sizeA;
    surface = 6 * sizeA * sizeA;
  } else if (solidType === 'balok') {
    const l = Math.max(4, Math.round(sizeA * 0.75));
    volume = sizeA * l * sizeB;
    surface = 2 * (sizeA * l + sizeA * sizeB + l * sizeB);
  } else if (solidType === 'prisma') {
    const baseArea = (Math.sqrt(3) / 4) * sizeA * sizeA;
    volume = baseArea * sizeB;
    surface = 2 * baseArea + 3 * sizeA * sizeB;
  } else if (solidType === 'limas') {
    const half = sizeA / 2;
    const slant = Math.sqrt(sizeB * sizeB + half * half);
    volume = (1 / 3) * sizeA * sizeA * sizeB;
    surface = sizeA * sizeA + 2 * sizeA * slant;
  } else if (solidType === 'tabung') {
    volume = pi * sizeA * sizeA * sizeB;
    surface = 2 * pi * sizeA * (sizeA + sizeB);
  } else if (solidType === 'kerucut') {
    const s = Math.sqrt(sizeA * sizeA + sizeB * sizeB);
    volume = (1 / 3) * pi * sizeA * sizeA * sizeB;
    surface = pi * sizeA * (sizeA + s);
  } else {
    volume = (4 / 3) * pi * sizeA * sizeA * sizeA;
    surface = 4 * pi * sizeA * sizeA;
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-display font-bold text-base text-[#0F2547]">
            Eksperimen Ukuran Interaktif
          </h4>
          <p className="text-xs text-slate-600">
            Geser ukuran untuk melihat perubahan volume dan luas permukaan secara langsung.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpen3D(solidType)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#7C3AED] text-white text-xs font-semibold hover:bg-[#6D28D9] transition-colors cursor-pointer"
        >
          <Box className="w-3.5 h-3.5" />
          <span>Buka di Lab 3D</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-[#0F2547]">{labelA}</span>
              <span className="font-mono font-semibold text-[#0284C7] tabular-nums">{sizeA} cm</span>
            </div>
            <input
              type="range"
              min={3}
              max={16}
              step={1}
              value={sizeA}
              onChange={(e) => setSizeA(Number(e.target.value))}
              className="w-full accent-[#06B6D4] cursor-pointer"
            />
          </div>

          {labelB && (
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-[#0F2547]">{labelB}</span>
                <span className="font-mono font-semibold text-[#7C3AED] tabular-nums">{sizeB} cm</span>
              </div>
              <input
                type="range"
                min={4}
                max={20}
                step={1}
                value={sizeB}
                onChange={(e) => setSizeB(Number(e.target.value))}
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-sky-50/70 border border-sky-200/80 rounded-xl p-3">
            <div className="text-[11px] font-medium text-slate-600">Volume</div>
            <div className="font-mono font-bold text-lg text-[#0F2547] tabular-nums mt-1">
              {volume.toFixed(1).replace('.', ',')}
            </div>
            <div className="text-[11px] font-mono text-slate-500">cm³</div>
          </div>
          <div className="bg-purple-50/70 border border-purple-200/80 rounded-xl p-3">
            <div className="text-[11px] font-medium text-slate-600">Luas Permukaan</div>
            <div className="font-mono font-bold text-lg text-[#0F2547] tabular-nums mt-1">
              {surface.toFixed(1).replace('.', ',')}
            </div>
            <div className="text-[11px] font-mono text-slate-500">cm²</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CongruenceSandbox: React.FC = () => {
  const [shiftX, setShiftX] = useState(145);
  const [angleDeg, setAngleDeg] = useState(180);
  const [ruleTest, setRuleTest] = useState<'SAS' | 'SSS' | 'AAA'>('SAS');

  const isAligned = Math.abs(shiftX) <= 8 && Math.abs(angleDeg % 360) <= 10;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-display font-bold text-base text-[#0F2547]">
            Simulator Uji Tumpuk Kekongruenan
          </h4>
          <p className="text-xs text-slate-600">
            Putar dan geser ΔPQR (ungu) hingga menumpuk tepat di atas ΔABC (biru).
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(['SAS', 'SSS', 'AAA'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setRuleTest(mode)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                ruleTest === mode ? 'bg-white text-[#0F2547] shadow-xs' : 'text-slate-600 hover:text-[#0F2547]'
              }`}
            >
              Uji {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#FAF9F5] border border-slate-200 rounded-xl p-3">
        <svg viewBox="0 0 360 155" className="w-full h-44" role="img" aria-label="Simulator transformasi kekongruenan">
          {/* Grid lines */}
          <defs>
            <pattern id="smallGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="360" height="155" fill="url(#smallGrid)" rx="8" />

          {/* Reference Triangle ABC centered around (95, 85) */}
          <g>
            <polygon
              points="55,120 95,40 135,120"
              fill="#0EA5E9"
              fillOpacity={0.22}
              stroke="#0F2547"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <text x="45" y="132" fontSize="11" fontWeight="700" fill="#0F2547">A</text>
            <text x="91" y="33" fontSize="11" fontWeight="700" fill="#0F2547">B</text>
            <text x="137" y="132" fontSize="11" fontWeight="700" fill="#0F2547">C</text>
          </g>

          {/* Movable / Scalable Triangle PQR */}
          <g
            transform={`translate(${95 + shiftX}, 85) rotate(${angleDeg}) scale(${ruleTest === 'AAA' ? 0.68 : 1}) translate(-95, -85)`}
          >
            <polygon
              points="55,120 95,40 135,120"
              fill="#7C3AED"
              fillOpacity={0.25}
              stroke="#7C3AED"
              strokeWidth="2.5"
              strokeDasharray={ruleTest === 'AAA' ? '5 3' : undefined}
              strokeLinejoin="round"
            />
            <text x="45" y="132" fontSize="11" fontWeight="700" fill="#7C3AED">P</text>
            <text x="91" y="33" fontSize="11" fontWeight="700" fill="#7C3AED">Q</text>
            <text x="137" y="132" fontSize="11" fontWeight="700" fill="#7C3AED">R</text>
          </g>
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          {ruleTest === 'AAA' ? (
            <span className="text-amber-700 font-semibold">
              Perhatikan: Pada AAA sudutnya sama besar, namun ukurannya berbeda (hanya sebangun, BUKAN kongruen).
            </span>
          ) : isAligned ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              Tepat Menumpuk! ΔABC ≅ ΔPQR terbukti kongruen ({ruleTest}).
            </span>
          ) : (
            <span className="text-slate-600">
              Putar ke 0° dan geser jarak ke 0 px untuk membuktikan kedua segitiga saling menutupi.
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-[#0F2547]">Geser Horizontal (Translasi)</span>
            <span className="font-mono tabular-nums text-[#0284C7]">{shiftX} px</span>
          </div>
          <input
            type="range"
            min={-20}
            max={170}
            value={shiftX}
            onChange={(e) => setShiftX(Number(e.target.value))}
            className="w-full accent-[#06B6D4] cursor-pointer"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-[#0F2547]">Putar Sudut (Rotasi)</span>
            <span className="font-mono tabular-nums text-[#7C3AED]">{angleDeg}°</span>
          </div>
          <input
            type="range"
            min={0}
            max={180}
            step={5}
            value={angleDeg}
            onChange={(e) => setAngleDeg(Number(e.target.value))}
            className="w-full accent-[#7C3AED] cursor-pointer"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setShiftX(0);
            setAngleDeg(0);
          }}
          className="px-3 py-1.5 rounded-lg bg-[#0F2547] text-white text-xs font-semibold hover:bg-[#1E3A6E] cursor-pointer"
        >
          Tumpuk Tepat (0 px, 0°)
        </button>
        <button
          type="button"
          onClick={() => {
            setShiftX(145);
            setAngleDeg(180);
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Posisi</span>
        </button>
      </div>
    </div>
  );
};
