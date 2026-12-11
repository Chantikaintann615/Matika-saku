import React, { useState } from 'react';
import { QuizAttempt } from '../types';

interface ScoreProgressChartProps {
  attempts: QuizAttempt[];
}

export const ScoreProgressChart: React.FC<ScoreProgressChartProps> = ({ attempts }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(
    attempts.length > 0 ? attempts.length - 1 : null
  );

  if (attempts.length === 0) {
    return (
      <div className="bg-[#FAF9F5] border border-slate-200 rounded-2xl p-6 text-center">
        <p className="font-display font-semibold text-sm text-[#0F2547]">
          Belum Ada Grafik Nilai
        </p>
        <p className="text-xs text-slate-600 mt-1">
          Kerjakan latihan pertamamu untuk melihat grafik perkembangan nilai di sini.
        </p>
      </div>
    );
  }

  const width = 520;
  const height = 210;
  const padLeft = 36;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const points = attempts.map((att, idx) => {
    const x =
      attempts.length === 1
        ? padLeft + innerW / 2
        : padLeft + (idx / (attempts.length - 1)) * innerW;
    const y = padTop + ((100 - att.score) / 100) * innerH;
    return { x, y, att, idx };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${padTop + innerH} L ${points[0].x.toFixed(1)} ${padTop + innerH} Z`
      : '';

  const activePoint =
    hoveredIdx !== null && points[hoveredIdx]
      ? points[hoveredIdx]
      : points[points.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-slate-600">
          Riwayat {attempts.length} sesi latihan terakhir
        </div>
        {activePoint && (
          <div className="text-xs font-mono tabular-nums text-[#0F2547] bg-sky-50 border border-sky-200 rounded-lg px-2.5 py-1">
            Sesi #{activePoint.idx + 1}: <strong>{activePoint.att.score}</strong> ({activePoint.att.correctCount}/{activePoint.att.totalQuestions} benar)
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-52 overflow-visible"
        role="img"
        aria-label="Grafik perkembangan nilai latihan"
      >
        <defs>
          <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal Y grid lines */}
        {[0, 25, 50, 75, 100].map((val) => {
          const y = padTop + ((100 - val) / 100) * innerH;
          return (
            <g key={val}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray={val === 0 ? undefined : '4 4'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
                fill="#64748B"
              >
                {val}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#scoreAreaGrad)" />}
        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="#0F2547"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((p) => {
          const isActive = activePoint?.idx === p.idx;
          return (
            <g
              key={p.att.id}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(p.idx)}
              onClick={() => setHoveredIdx(p.idx)}
            >
              <circle
                cx={p.x}
                cy={p.y}
                r={isActive ? 7 : 5}
                fill={isActive ? '#7C3AED' : '#06B6D4'}
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              <text
                x={p.x}
                y={height - 10}
                textAnchor="middle"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
                fill="#475569"
              >
                #{p.idx + 1}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
