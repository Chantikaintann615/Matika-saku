import React, { Suspense, lazy, useState } from 'react';
import { ArrowLeft, LineChart, Move3D } from 'lucide-react';
import { SPLDVGraph } from './SPLDVGraph';
const Geometry3DLab = lazy(() => import('./Geometry3DLab').then((module) => ({ default: module.Geometry3DLab })));

export const VisualHubPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [mode, setMode] = useState<'3d' | 'graph'>('3d');
  return <div className="space-y-6 animate-fade-slide">
    <header className="ms-hero-gradient rounded-3xl p-5 sm:p-7 text-white shadow-md">
      <button onClick={onBack} className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-sm mb-4"><ArrowLeft className="w-4 h-4"/>Kembali</button>
      <h1 className="font-display font-extrabold text-2xl sm:text-3xl">Visual</h1>
      <p className="mt-1 text-sm text-indigo-100">Pilih visualisasi untuk mengeksplorasi konsep matematika.</p>
    </header>
    <div className="grid grid-cols-2 gap-3">
      <button onClick={() => setMode('3d')} className={`rounded-2xl border p-4 text-left ${mode === '3d' ? 'border-[#6347F5] bg-indigo-50' : 'ms-card'}`}><Move3D className="mb-2 text-[#6347F5]"/><strong>3D Kesebangunan</strong><span className="block text-xs text-slate-500 mt-1">Ubah faktor skala bangun</span></button>
      <button onClick={() => setMode('graph')} className={`rounded-2xl border p-4 text-left ${mode === 'graph' ? 'border-[#6347F5] bg-indigo-50' : 'ms-card'}`}><LineChart className="mb-2 text-cyan-600"/><strong>Grafik SPLDV</strong><span className="block text-xs text-slate-500 mt-1">Cari solusi dari titik potong</span></button>
    </div>
    {mode === 'graph' ? <SPLDVGraph/> : <Suspense fallback={<div className="ms-card p-8 text-center text-slate-500">Menyiapkan visualisasi 3D…</div>}><div className="space-y-4"><div className="ms-card p-4 text-sm text-slate-600">Putar dan amati bangun ruang. Gunakan panel ukuran di dalam visualisasi untuk melihat bagaimana perubahan dimensi memengaruhi bentuk dan ukurannya.</div><Geometry3DLab initialSolid="kubus"/></div></Suspense>}
  </div>;
};
