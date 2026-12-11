import React, { useState } from 'react';
import { Move3D } from 'lucide-react';
import { GeometryDiagram } from './GeometryDiagrams';

export const SimilaritySandbox: React.FC = () => {
  const [scale, setScale] = useState(1.5);
  return <section className="ms-card p-5 space-y-4">
    <div className="flex items-center gap-3"><Move3D className="text-[#6347F5]"/><div><h3 className="font-bold">Eksperimen Kesebangunan 3D</h3><p className="text-xs text-slate-500">Geser faktor skala dan amati perubahan ukuran bangun.</p></div></div>
    <GeometryDiagram type="similarity-triangle" className="w-full h-48" />
    <div className="min-h-48 rounded-2xl bg-gradient-to-br from-sky-50 to-indigo-100 flex items-center justify-center gap-14" style={{perspective:'650px'}}>{[1,scale].map((v,i)=><div key={i} className={`rounded-lg border-2 ${i?'border-violet-700 bg-violet-400/70':'border-cyan-700 bg-cyan-400/70'} transition-all duration-300`} style={{width:72*v,height:56*v,transform:'rotateX(-24deg) rotateY(-32deg)',boxShadow:'16px 10px 0 rgba(99,71,245,.15)'}}><span className="block translate-y-full pt-2 text-center text-xs font-semibold">{i?'Skala k':'Awal'}</span></div>)}</div>
    <label className="block text-sm font-semibold">Faktor skala: {scale.toFixed(1)}×<input type="range" min="1.1" max="2.4" step="0.1" value={scale} onChange={e=>setScale(Number(e.target.value))} className="mt-2 w-full accent-violet-600"/></label>
    <div className="grid grid-cols-3 gap-2 text-center text-sm">{[['Panjang',scale],['Luas',scale**2],['Volume',scale**3]].map(([label,value])=><div key={String(label)} className="rounded-xl bg-slate-50 p-2"><span className="block text-xs text-slate-500">{label}</span><strong>{Number(value).toFixed(2)}×</strong></div>)}</div>
  </section>;
};
