import React, { useState } from 'react';
import { TOPICS, WORKED_EXAMPLES } from '../data/curriculum';
import { PageId, SolidType, TopicId } from '../types';
import { GeometryDiagram } from './GeometryDiagrams';
import { SakuMascot } from './SakuMascot';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  Eye,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';

interface ExamplesPageProps {
  initialExampleId?: string;
  onStepRevealed?: () => void;
  onNavigate: (page: PageId, opts?: { solid?: SolidType; topicId?: TopicId }) => void;
}

export const ExamplesPage: React.FC<ExamplesPageProps> = ({
  initialExampleId,
  onStepRevealed,
  onNavigate,
}) => {
  const [topicFilter, setTopicFilter] = useState<'all' | TopicId>('all');
  const [selectedId, setSelectedId] = useState<string>(
    initialExampleId || WORKED_EXAMPLES[0].id
  );
  const [revealedCount, setRevealedCount] = useState<number>(1);

  const filteredExamples = WORKED_EXAMPLES.filter(
    (ex) => topicFilter === 'all' || ex.topicId === topicFilter
  );

  const activeExample =
    filteredExamples.find((ex) => ex.id === selectedId) ||
    filteredExamples[0] ||
    WORKED_EXAMPLES[0];

  const handleSelectExample = (id: string) => {
    setSelectedId(id);
    setRevealedCount(1);
  };

  const allRevealed = revealedCount >= activeExample.steps.length;

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Curved Header */}
      <div className="ms-hero-gradient text-white rounded-3xl p-5 sm:p-6 shadow-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
            aria-label="Kembali ke Beranda"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-xl sm:text-2xl">
              Contoh Soal Bertahap
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100">
              Pahami alur berpikir dan alasan pemilihan rumus selangkah demi selangkah.
            </p>
          </div>
        </div>

        {/* Filter Segmented Control */}
        <div className="flex items-center gap-1 p-1 bg-white/15 rounded-xl">
          {(
            [{ id: 'all' as const, label: 'Semua' }, ...TOPICS.map((topic) => ({ id: topic.id, label: topic.title }))]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setTopicFilter(tab.id);
                setRevealedCount(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                topicFilter === tab.id
                  ? 'bg-white text-[#6347F5] shadow-xs'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Example Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filteredExamples.map((ex) => {
          const isActive = ex.id === activeExample.id;
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => handleSelectExample(ex.id)}
              className={`px-3.5 py-2.5 rounded-xl border text-left transition-all shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#0F2547] text-white border-[#0F2547] shadow-xs'
                  : 'bg-white text-[#0F2547] border-slate-200 hover:border-sky-300'
              }`}
            >
              <div className="text-[11px] opacity-80">
                {ex.subtopic} · {ex.difficulty}
              </div>
              <div className="text-xs font-semibold mt-0.5 whitespace-nowrap">
                {ex.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Question Card + Visual */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{activeExample.subtopic}</span>
              <span>Tingkat {activeExample.difficulty}</span>
            </div>

            <h2 className="font-display font-bold text-lg text-[#0F2547] leading-snug">
              {activeExample.question}
            </h2>

            {(activeExample.visualSolid || activeExample.diagramType) && (
              <GeometryDiagram
                type={activeExample.visualSolid || activeExample.diagramType!}
                className="w-full h-44"
              />
            )}

            {activeExample.visualSolid && (
              <button
                type="button"
                onClick={() =>
                  onNavigate('visual', { solid: activeExample.visualSolid })
                }
                className="w-full py-2.5 px-4 rounded-xl bg-sky-50 border border-sky-200 text-[#0284C7] text-xs font-semibold hover:bg-sky-100 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Box className="w-4 h-4" />
                <span>Lihat Model 3D Bangun Ini</span>
              </button>
            )}
          </div>

          <SakuMascot
            expression={allRevealed ? 'celebrating' : 'explaining'}
            message={
              allRevealed
                ? 'Mantap! Sekarang coba uji pemahamanmu dengan mengerjakan Latihan Soal.'
                : 'Jangan terburu-buru melihat jawaban akhir. Buka langkah satu per satu untuk memahami mengapa rumus itu dipakai!'
            }
            onActionClick={() => onNavigate('quiz', { topicId: activeExample.topicId })}
            actionLabel="Kerjakan Latihan Soal"
          />
        </div>

        {/* Step-by-step Reveal Column */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-display font-bold text-base text-[#0F2547]">
                Penyelesaian Bertahap
              </h3>
              <p className="text-xs text-slate-500 font-mono tabular-nums">
                Langkah terbuka: {revealedCount} dari {activeExample.steps.length}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRevealedCount(1)}
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                title="Ulangi langkah"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setRevealedCount(activeExample.steps.length);
                  onStepRevealed?.();
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#0F2547] hover:bg-slate-50 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Buka Semua</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {activeExample.steps.slice(0, revealedCount).map((step, idx) => {
              const isLast = idx === activeExample.steps.length - 1;
              return (
                <div
                  key={step.label}
                  className={`rounded-xl p-4 border animate-fade-slide ${
                    isLast
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : 'bg-[#FAF9F5] border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-[#7C3AED]">
                      {step.label}
                    </span>
                    {isLast && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </div>
                  <h4 className="font-display font-bold text-sm text-[#0F2547]">
                    {step.title}
                  </h4>
                  <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                    {step.content}
                  </p>
                  {step.math && (
                    <div className="mt-2.5 bg-white border border-slate-200 rounded-lg px-3 py-2 font-mono text-sm font-semibold text-[#0F2547]">
                      {step.math}
                    </div>
                  )}
                  {step.reason && (
                    <div className="mt-2.5 flex items-start gap-2 bg-purple-50/70 border border-purple-200/70 rounded-lg px-3 py-2 text-xs text-[#4C1D95] leading-relaxed">
                      <Lightbulb className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                      <span>{step.reason}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            {!allRevealed ? (
              <button
                type="button"
                onClick={() => {
                  setRevealedCount((c) => Math.min(c + 1, activeExample.steps.length));
                  onStepRevealed?.();
                }}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#7C3AED] text-white text-sm font-semibold hover:bg-[#6D28D9] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Lihat Langkah Berikutnya</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('quiz', { topicId: activeExample.topicId })}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#0F2547] text-white text-sm font-semibold hover:bg-[#173566] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Uji Kemampuan di Latihan Soal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

