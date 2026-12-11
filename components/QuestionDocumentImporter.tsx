import React, { useState } from 'react';
import { TOPICS } from '../data/curriculum';
import { QuizQuestion, TopicId } from '../types';
import { parseQuestionDocument, readQuestionDocument } from '../utils/questionDocumentImport';
import { BookOpenCheck, FileText, LoaderCircle, Upload } from 'lucide-react';

interface QuestionDocumentImporterProps {
  onImport: (questions: QuizQuestion[]) => Promise<void>;
}

export const QuestionDocumentImporter: React.FC<QuestionDocumentImporterProps> = ({ onImport }) => {
  const [file, setFile] = useState<File | null>(null);
  const [topic, setTopic] = useState<TopicId>('kekongruenan');
  const [subtopic, setSubtopic] = useState(TOPICS.find((item) => item.id === 'kekongruenan')?.subtopics[0] ?? 'Materi');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);

  const readFile = async () => {
    if (!file) return;
    setReading(true);
    setNotice(null);
    setQuestions([]);
    setWarnings([]);
    try {
      const text = await readQuestionDocument(file);
      if (!text.trim()) {
        throw new Error('Teks tidak ditemukan. PDF hasil scan/foto perlu diubah menjadi PDF yang memiliki teks terlebih dahulu.');
      }
      const parsed = parseQuestionDocument(text, topic, subtopic);
      setQuestions(parsed.questions);
      setWarnings(parsed.warnings);
      setNotice(`${parsed.questions.length} soal berhasil dibaca. Periksa kunci dan pembahasannya sebelum diimpor.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Dokumen belum berhasil dibaca.');
    } finally {
      setReading(false);
    }
  };

  const importQuestions = async () => {
    if (!questions.length) return;
    setSaving(true);
    setNotice(null);
    try {
      await onImport(questions);
      setNotice(`${questions.length} soal berhasil disimpan ke Bank Soal dan tersedia untuk siswa.`);
      setFile(null);
      setQuestions([]);
      setWarnings([]);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Soal belum berhasil disimpan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="ms-card space-y-4 p-5 lg:col-span-12">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-700"><FileText className="h-5 w-5" /></span>
        <div>
          <h2 className="font-display text-base font-bold text-[#141B38]">Impor Soal dari PDF atau Word</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">Pilih dokumen .pdf atau .docx. Aplikasi membaca pertanyaan, pilihan A–D, kunci, dan pembahasan; tinjau hasilnya sebelum disimpan.</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
        <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
          Topik bawaan jika tidak tertulis di dokumen
          <select value={topic} onChange={(event) => { const next = event.target.value as TopicId; setTopic(next); setSubtopic(TOPICS.find((item) => item.id === next)?.subtopics[0] ?? 'Materi'); }} className="ms-form-input">
            {TOPICS.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
          Subtopik bawaan
          <select value={subtopic} onChange={(event) => setSubtopic(event.target.value)} className="ms-form-input">
            {(TOPICS.find((item) => item.id === topic)?.subtopics ?? []).map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          <input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setQuestions([]); setWarnings([]); setNotice(null); }} className="block min-w-0 flex-1 text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-violet-100 file:px-3 file:py-2 file:text-xs file:font-bold file:text-violet-800" />
          <button type="button" onClick={() => void readFile()} disabled={!file || reading} className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-violet-800 disabled:opacity-50">
            {reading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <BookOpenCheck className="h-4 w-4" />}
            Baca Dokumen
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
        <strong>Format dokumen:</strong> tulis <code>Topik: SPLDV</code> dan <code>Subtopik: Metode grafik</code>, lalu setiap soal dengan nomor seperti <code>1. Pertanyaan</code>, empat baris <code>A. ...</code> sampai <code>D. ...</code>, <code>Kunci: B</code>, dan <code>Pembahasan: ...</code>. PDF harus berisi teks, bukan hanya foto/scan. Maksimal 15 MB. <a href="/templates/template-impor-bank-soal.txt" download className="ml-1 font-bold text-violet-700 underline">Unduh contoh format</a>.
      </div>

      {notice && <p role="status" className={`rounded-xl p-3 text-xs ${questions.length ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>{notice}</p>}
      {warnings.length > 0 && <div className="max-h-24 space-y-1 overflow-auto rounded-xl bg-amber-50 p-3 text-xs text-amber-900">{warnings.map((warning) => <p key={warning}>{warning}</p>)}</div>}

      {questions.length > 0 && (
        <div className="space-y-3">
          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {questions.map((question, index) => (
              <article key={question.id} className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
                <p className="font-bold text-[#141B38]">{index + 1}. {question.question}</p>
                <div className="mt-2 grid gap-1 sm:grid-cols-2">{question.options.map((option, optionIndex) => <p key={`${question.id}-${optionIndex}`} className={optionIndex === question.correctIndex ? 'font-semibold text-emerald-700' : 'text-slate-600'}>{String.fromCharCode(65 + optionIndex)}. {option}{optionIndex === question.correctIndex ? ' · Kunci' : ''}</p>)}</div>
                <p className="mt-2 text-slate-600"><strong>Pembahasan:</strong> {question.wrongConceptExplanation}</p>
              </article>
            ))}
          </div>
          <button type="button" onClick={() => void importQuestions()} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#6347F5] px-5 py-3 text-xs font-bold text-white hover:bg-[#5235E4] disabled:opacity-50">
            {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Impor {questions.length} Soal ke Bank Soal
          </button>
        </div>
      )}
    </section>
  );
};
