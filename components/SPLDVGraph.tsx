import React, { useMemo, useState } from 'react';
import { Calculator, LineChart } from 'lucide-react';

type Line = { a: number; b: number; c: number };
function parseLinearEquation(input: string): Line | null {
  const [left, right, ...extra] = input.toLowerCase().replace(/\s/g, '').split('=');
  if (!left || right === undefined || extra.length) return null;
  const side = (part: string, sign: number) => {
    let x = 0, y = 0, constant = 0;
    const normalized = part.startsWith('-') || part.startsWith('+') ? part : `+${part}`;
    const terms = normalized.match(/[+-][^+-]+/g);
    if (!terms) throw new Error();
    for (const term of terms) {
      const s = term[0] === '-' ? -sign : sign;
      const body = term.slice(1);
      if (body.includes('x')) x += s * Number(body.replace('x', '') || 1);
      else if (body.includes('y')) y += s * Number(body.replace('y', '') || 1);
      else constant += s * Number(body);
    }
    return { x, y, constant };
  };
  try {
    const l = side(left, 1), r = side(right, -1);
    const line = { a: l.x + r.x, b: l.y + r.y, c: r.constant - l.constant };
    return Object.values(line).every(Number.isFinite) && Math.hypot(line.a, line.b) > 1e-8 ? line : null;
  } catch { return null; }
}

const W = 560, H = 360, PAD = 38, MIN = -10, MAX = 10;
const sx = (x: number) => PAD + (x - MIN) / (MAX - MIN) * (W - PAD * 2);
const sy = (y: number) => H - PAD - (y - MIN) / (MAX - MIN) * (H - PAD * 2);
function pathFor(line: Line) {
  if (Math.abs(line.b) < 1e-8) {
    const x = line.c / line.a;
    return `M ${sx(x)} ${sy(MIN)} L ${sx(x)} ${sy(MAX)}`;
  }
  const y1 = (line.c - line.a * MIN) / line.b;
  const y2 = (line.c - line.a * MAX) / line.b;
  return `M ${sx(MIN)} ${sy(y1)} L ${sx(MAX)} ${sy(y2)}`;
}

export const SPLDVGraph: React.FC = () => {
  const [first, setFirst] = useState('2x + y = 7');
  const [second, setSecond] = useState('x - y = 2');
  const one = useMemo(() => parseLinearEquation(first), [first]);
  const two = useMemo(() => parseLinearEquation(second), [second]);
  const determinant = one && two ? one.a * two.b - two.a * one.b : 0;
  const solution = one && two && Math.abs(determinant) > 1e-8
    ? { x: (one.c * two.b - two.c * one.b) / determinant, y: (one.a * two.c - two.a * one.c) / determinant }
    : null;
  const sameLine = one && two && Math.abs(one.a * two.c - two.a * one.c) < 1e-8 && Math.abs(one.b * two.c - two.b * one.c) < 1e-8;
  const invalid = !one || !two;
  return <section className="ms-card p-5 sm:p-6 space-y-5">
    <div className="flex gap-3 items-center"><div className="w-11 h-11 rounded-2xl bg-indigo-50 text-[#6347F5] grid place-items-center"><LineChart /></div><div><h2 className="font-display font-bold text-lg">Grafik Interaktif SPLDV</h2><p className="text-sm text-slate-500">Masukkan persamaan linear, misalnya <code>2x + y = 7</code>.</p></div></div>
    <div className="grid sm:grid-cols-2 gap-3">
      {[first, second].map((value, index) => <label key={index} className="text-sm font-semibold">Persamaan {index + 1}<input value={value} onChange={e => index === 0 ? setFirst(e.target.value) : setSecond(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono" /></label>)}
    </div>
    {invalid && <p role="alert" className="text-sm text-rose-600">Format belum terbaca. Gunakan bentuk seperti <code>2x + y = 7</code> atau <code>x - y = 2</code>.</p>}
    <div className="w-full overflow-x-auto"><svg viewBox={`0 0 ${W} ${H}`} className="min-w-[440px] w-full rounded-2xl bg-slate-50" role="img" aria-label="Grafik dua garis persamaan linear">
      {Array.from({length: 21}, (_, i) => i - 10).map(n => <g key={n}><path d={`M ${sx(n)} ${PAD} V ${H-PAD} M ${PAD} ${sy(n)} H ${W-PAD}`} stroke={n === 0 ? '#475569' : '#e2e8f0'} strokeWidth={n === 0 ? 1.5 : 1}/>{n % 2 === 0 && <><text x={sx(n)} y={sy(0)+17} textAnchor="middle" fontSize="10" fill="#64748b">{n}</text><text x={sx(0)-9} y={sy(n)+3} textAnchor="end" fontSize="10" fill="#64748b">{n}</text></>}</g>)}
      {one && <path d={pathFor(one)} fill="none" stroke="#6347F5" strokeWidth="3"/>}{two && <path d={pathFor(two)} fill="none" stroke="#06B6D4" strokeWidth="3"/>}
      {solution && solution.x >= MIN && solution.x <= MAX && solution.y >= MIN && solution.y <= MAX && <g><circle cx={sx(solution.x)} cy={sy(solution.y)} r="7" fill="#f97316" stroke="white" strokeWidth="2"/><text x={sx(solution.x)+10} y={sy(solution.y)-10} fontSize="13" fontWeight="700" fill="#9a3412">({solution.x.toFixed(2).replace(/\.00$/, '')}, {solution.y.toFixed(2).replace(/\.00$/, '')})</text></g>}
    </svg></div>
    <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-950 flex items-start gap-2"><Calculator className="w-5 h-5 shrink-0 text-[#6347F5]"/>{invalid ? 'Periksa kembali bentuk persamaan.' : solution ? <>Titik potong sekaligus solusi SPLDV: <strong>({solution.x.toFixed(2).replace(/\.00$/, '')}, {solution.y.toFixed(2).replace(/\.00$/, '')})</strong>.</> : sameLine ? 'Kedua persamaan membentuk garis yang sama, sehingga ada banyak solusi.' : 'Kedua garis sejajar; SPLDV ini tidak memiliki solusi tunggal.'}</div>
    <p className="text-xs text-slate-500">Grafik menampilkan rentang koordinat −10 sampai 10. Persamaan linear satu variabel x dan y didukung.</p>
  </section>;
};
