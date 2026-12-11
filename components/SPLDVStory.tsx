import React, { useState } from 'react';
import { ArrowRight, Lightbulb, Sparkles } from 'lucide-react';

const methods = [
  {
    id: 'eliminasi', label: 'Eliminasi', color: 'from-violet-500 to-indigo-500',
    heading: 'Hilangkan satu variabel',
    steps: ['x + y = 5', '2x − y = 1', 'Jumlahkan kedua persamaan: 3x = 6, jadi x = 2.', 'Masukkan x = 2 ke x + y = 5. Hasilnya y = 3.'],
  },
  {
    id: 'substitusi', label: 'Substitusi', color: 'from-cyan-500 to-blue-500',
    heading: 'Ganti variabel dengan bentuk setara',
    steps: ['Dari x + y = 5, tulis y = 5 − x.', 'Masukkan ke persamaan kedua: 2x − (5 − x) = 1.', 'Sederhanakan: 3x = 6, jadi x = 2.', 'Hitung y = 5 − 2 = 3.'],
  },
  {
    id: 'grafik', label: 'Grafik', color: 'from-emerald-500 to-teal-500',
    heading: 'Temukan tempat kedua garis bertemu',
    steps: ['Gambar garis x + y = 5.', 'Gambar garis 2x − y = 1.', 'Keduanya berpotongan di (2, 3).', 'Titik itu memenuhi kedua persamaan sekaligus.'],
  },
] as const;

export const SPLDVStory: React.FC = () => {
  const [activeMethod, setActiveMethod] = useState<(typeof methods)[number]['id']>('eliminasi');
  const method = methods.find((item) => item.id === activeMethod)!;
  return <section className="overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-sm">
    <div className="relative overflow-hidden bg-gradient-to-br from-[#18245B] via-[#5141C8] to-[#7C3AED] px-5 py-6 text-white sm:px-7 sm:py-8">
      <div className="absolute -right-6 -top-10 h-40 w-40 rounded-full border-[22px] border-white/10" />
      <div className="relative max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold"><Sparkles className="h-3.5 w-3.5"/>Misi SPLDV</span>
        <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">Dua petunjuk, satu pasangan jawaban</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-indigo-100 sm:text-base">Bayangkan x dan y adalah dua bilangan rahasia. Kita mendapat dua petunjuk, dan jawaban yang benar harus cocok dengan keduanya sekaligus. Itulah inti Sistem Persamaan Linear Dua Variabel.</p>
      </div>
    </div>

    <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[0.85fr_1.15fr]">
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#141B38]"><span className="grid h-7 w-7 place-items-center rounded-lg bg-amber-100 text-amber-700">?</span>Dua petunjuk kita</div>
        <div className="rounded-2xl border border-violet-100 bg-violet-50 p-4"><div className="text-[11px] font-semibold uppercase tracking-wider text-violet-600">Petunjuk pertama</div><div className="mt-1 font-mono text-xl font-bold text-violet-950">x + y = 5</div></div>
        <div className="rounded-2xl border border-cyan-100 bg-cyan-50 p-4"><div className="text-[11px] font-semibold uppercase tracking-wider text-cyan-700">Petunjuk kedua</div><div className="mt-1 font-mono text-xl font-bold text-cyan-950">2x − y = 1</div></div>
        <p className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">Bentuk umum persamaan linear dua variabel adalah <strong className="font-mono text-[#141B38]">ax + by = c</strong>. Pada SPLDV, kita mencari satu pasangan (x, y) yang memenuhi dua persamaan.</p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#141B38]"><Lightbulb className="h-4 w-4 text-amber-500"/>Pilih cara menyelesaikannya</div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Metode penyelesaian SPLDV">
          {methods.map((item) => <button key={item.id} type="button" role="tab" aria-selected={activeMethod === item.id} onClick={() => setActiveMethod(item.id)} className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${activeMethod === item.id ? `bg-gradient-to-r ${item.color} text-white shadow-sm` : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{item.label}</button>)}
        </div>
        <div className="min-h-[220px] rounded-2xl border border-slate-200 bg-white p-4 sm:p-5" role="tabpanel">
          <h3 className="font-display font-bold text-[#141B38]">{method.heading}</h3>
          <ol className="mt-3 space-y-2.5">{method.steps.map((step, index) => <li key={step} className="flex gap-2.5 text-sm leading-relaxed text-slate-600"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-indigo-50 text-xs font-bold text-[#6347F5]">{index + 1}</span><span>{step}</span></li>)}</ol>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 p-4">
          <div><div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">Misi selesai · solusi SPLDV</div><div className="mt-1 font-mono text-xl font-extrabold text-emerald-950">(x, y) = (2, 3)</div><div className="text-xs text-emerald-800">Himpunan penyelesaian: {'{(2, 3)}'}</div></div><ArrowRight className="h-5 w-5 shrink-0 text-emerald-600"/>
        </div>
      </div>
    </div>
  </section>;
};
