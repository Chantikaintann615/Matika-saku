import React, { useState } from 'react';
import { ASSET_PATHS } from '../data/curriculum';
import { SakuExpression } from '../types';
import { Sparkles, Lightbulb, HeartHandshake, Trophy, Brain } from 'lucide-react';

interface SakuMascotProps {
  expression?: SakuExpression;
  message?: string;
  compact?: boolean;
  onActionClick?: () => void;
  actionLabel?: string;
}

const EXPRESSION_META: Record<
  SakuExpression,
  { label: string; ringClass: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  happy: {
    label: 'Siap Belajar',
    ringClass: 'ring-[#06B6D4]/40',
    Icon: Sparkles,
  },
  thinking: {
    label: 'Sedang Berpikir',
    ringClass: 'ring-[#7C3AED]/40',
    Icon: Brain,
  },
  explaining: {
    label: 'Menjelaskan Konsep',
    ringClass: 'ring-[#0F2547]/30',
    Icon: Lightbulb,
  },
  encouraging: {
    label: 'Tetap Semangat',
    ringClass: 'ring-amber-400/50',
    Icon: HeartHandshake,
  },
  celebrating: {
    label: 'Luar Biasa!',
    ringClass: 'ring-emerald-500/40',
    Icon: Trophy,
  },
  correct: {
    label: 'Jawaban Benar',
    ringClass: 'ring-emerald-500/40',
    Icon: Trophy,
  },
  wrong: {
    label: 'Perlu Dipelajari Lagi',
    ringClass: 'ring-rose-400/50',
    Icon: HeartHandshake,
  },
  lovely: {
    label: 'Selesai Membaca',
    ringClass: 'ring-pink-400/50',
    Icon: HeartHandshake,
  },
};

const EXPRESSION_IMAGES: Record<SakuExpression, string> = {
  happy: ASSET_PATHS.sakuHappy,
  thinking: ASSET_PATHS.sakuThinking,
  explaining: ASSET_PATHS.sakuHappy,
  encouraging: ASSET_PATHS.sakuWrong,
  celebrating: ASSET_PATHS.sakuCorrect,
  correct: ASSET_PATHS.sakuCorrect,
  wrong: ASSET_PATHS.sakuWrong,
  lovely: ASSET_PATHS.sakuLovely,
};

export const SakuMascot: React.FC<SakuMascotProps> = ({
  expression = 'happy',
  message,
  compact = false,
  onActionClick,
  actionLabel,
}) => {
  const [imgError, setImgError] = useState(false);
  const meta = EXPRESSION_META[expression];
  const ExpIcon = meta.Icon;

  return (
    <div className={`flex items-start gap-3.5 ${compact ? '' : 'w-full'}`}>
      <div className="relative shrink-0">
        <div
          className={`${
            compact ? 'w-11 h-11 rounded-xl' : 'w-14 h-14 sm:w-16 sm:h-16 rounded-2xl'
          } overflow-hidden bg-white border border-slate-200 ring-2 ${meta.ringClass} shadow-sm flex items-center justify-center`}
        >
          {!imgError ? (
            <img
              src={EXPRESSION_IMAGES[expression]}
              alt={`AISaku — ${meta.label}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#0F2547] to-[#7C3AED] flex items-center justify-center text-white">
              <ExpIcon className="w-6 h-6" />
            </div>
          )}
        </div>
        <div
          className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-[#0F2547] text-white flex items-center justify-center shadow-sm border border-white"
          title={meta.label}
        >
          <ExpIcon className="w-3.5 h-3.5 text-[#38BDF8]" />
        </div>
      </div>

      {message && (
        <div className="flex-1 min-w-0 bg-white border border-slate-200/90 rounded-2xl rounded-tl-sm px-4 py-3 shadow-xs">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span className="font-semibold text-[#7C3AED]">Saku AI</span>
            <span aria-hidden="true">·</span>
            <span>{meta.label}</span>
          </div>
          <p className="text-sm text-[#0F2547] leading-relaxed">{message}</p>
          {onActionClick && actionLabel && (
            <button
              type="button"
              onClick={onActionClick}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED] hover:text-[#5B21B6] transition-colors cursor-pointer"
            >
              <span>{actionLabel}</span>
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
