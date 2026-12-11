import type { QuizQuestion, TopicId } from '../types';

export interface ParsedQuestionDocument {
  questions: QuizQuestion[];
  warnings: string[];
}

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const MAX_PDF_PAGES = 60;
const MAX_QUESTIONS = 100;

export async function readQuestionDocument(file: File): Promise<string> {
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    throw new Error('Ukuran dokumen harus lebih dari 0 dan maksimal 15 MB.');
  }

  const extension = file.name.toLowerCase().split('.').pop();
  if (extension === 'pdf') return extractPdfText(file);
  if (extension === 'docx') return extractDocxText(file);
  throw new Error('Format yang didukung adalah PDF atau Word .docx. Simpan Word lama (.doc) sebagai .docx terlebih dahulu.');
}

async function extractPdfText(file: File): Promise<string> {
  const [pdfjs, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;
  const loadingTask = pdfjs.getDocument({ data: await file.arrayBuffer() });
  const pdf = await loadingTask.promise;
  if (pdf.numPages > MAX_PDF_PAGES) {
    await loadingTask.destroy();
    throw new Error(`PDF maksimal ${MAX_PDF_PAGES} halaman agar proses impor tetap ringan.`);
  }

  const pageLines: string[] = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const rows: { y: number; items: { x: number; text: string }[] }[] = [];
    for (const item of content.items) {
      if (!('str' in item) || !item.str.trim()) continue;
      const transform = item.transform;
      const y = transform[5];
      let row = rows.find((candidate) => Math.abs(candidate.y - y) < 3);
      if (!row) {
        row = { y, items: [] };
        rows.push(row);
      }
      row.items.push({ x: transform[4], text: item.str.trim() });
    }
    pageLines.push(
      ...rows
        .sort((a, b) => b.y - a.y)
        .map((row) => row.items.sort((a, b) => a.x - b.x).map((item) => item.text).join(' '))
    );
  }
  await loadingTask.destroy();
  return pageLines.join('\n');
}

async function extractDocxText(file: File): Promise<string> {
  const mammoth = await import('mammoth');
  const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  return result.value;
}

function topicFromLabel(label: string, fallback: TopicId): TopicId {
  const value = label.toLowerCase();
  if (value.includes('kongru')) return 'kekongruenan';
  if (value.includes('sebangun') || value.includes('kesebangunan')) return 'kesebangunan';
  if (value.includes('spldv') || value.includes('pldv') || value.includes('pertidaksamaan') || value.includes('linear')) return 'spldv';
  return fallback;
}

function cleanLabel(line: string): string {
  return line.replace(/^\s*(?:topik|materi|subtopik)\s*[:\-]\s*/i, '').trim();
}

export function parseQuestionDocument(
  text: string,
  fallbackTopic: TopicId,
  fallbackSubtopic: string
): ParsedQuestionDocument {
  const normalized = text
    .replace(/\r/g, '\n')
    .replace(/[\u00a0\t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const starts = [...normalized.matchAll(/^\s*(?:(?:soal)\s*)?\d{1,3}\s*[.)]\s*/gim)].map((match) => match.index ?? 0);
  if (!starts.length) {
    throw new Error('Soal bernomor belum ditemukan. Gunakan format 1. Pertanyaan, 2. Pertanyaan, dan seterusnya.');
  }
  if (starts.length > MAX_QUESTIONS) {
    throw new Error(`Satu dokumen maksimal ${MAX_QUESTIONS} soal.`);
  }

  const header = normalized.slice(0, starts[0]);
  const defaultTopicLabel = header.match(/^\s*(?:topik|materi)\s*[:\-]\s*(.+)$/im)?.[1] ?? '';
  const defaultSubtopic = header.match(/^\s*subtopik\s*[:\-]\s*(.+)$/im)?.[1]?.trim() ?? fallbackSubtopic;
  const chunks = starts.map((start, index) => normalized.slice(start, starts[index + 1] ?? normalized.length));
  const questions: QuizQuestion[] = [];
  const warnings: string[] = [];

  chunks.forEach((chunk, index) => {
    const lines = chunk.split('\n').map((line) => line.trim()).filter(Boolean);
    const firstLine = lines.shift() ?? '';
    const questionParts = [firstLine.replace(/^\s*(?:(?:soal)\s*)?\d{1,3}\s*[.)]\s*/i, '').trim()];
    const optionValues: string[] = [];
    let answerLabel = '';
    let explanation = '';
    let section: 'question' | 'options' | 'explanation' = 'question';

    for (const line of lines) {
      if (/^(?:topik|materi|subtopik)\s*[:\-]/i.test(line)) continue;
      const answerMatch = line.match(/^(?:kunci(?:\s+jawaban)?|jawaban(?:\s+benar)?)\s*[:\-]\s*(.+)$/i);
      if (answerMatch) {
        answerLabel = answerMatch[1].trim();
        section = 'options';
        continue;
      }
      const explanationMatch = line.match(/^(?:pembahasan|penjelasan|feedback)\s*[:\-]?\s*(.*)$/i);
      if (explanationMatch) {
        section = 'explanation';
        if (explanationMatch[1]) explanation = explanationMatch[1].trim();
        continue;
      }
      const optionMatch = line.match(/^([A-D])\s*[.)]\s*(.+)$/i);
      if (optionMatch) {
        section = 'options';
        optionValues[optionMatch[1].toUpperCase().charCodeAt(0) - 65] = optionMatch[2].trim();
        continue;
      }
      if (section === 'explanation') explanation = `${explanation} ${line}`.trim();
      else if (section === 'options' && optionValues.length > 0) {
        let lastIndex = optionValues.length - 1;
        while (lastIndex >= 0 && !optionValues[lastIndex]) lastIndex -= 1;
        if (lastIndex >= 0 && !/^(?:catatan|sumber)\s*:/i.test(line)) optionValues[lastIndex] += ` ${line}`;
      } else questionParts.push(line);
    }

    const question = questionParts.join(' ').replace(/\s+/g, ' ').trim();
    const options = [0, 1, 2, 3].map((optionIndex) => optionValues[optionIndex]?.trim() ?? '');
    const answerLetter = answerLabel.match(/^\s*([A-D])(?:\s*[.)\-:]|\s|$)/i)?.[1]?.toUpperCase();
    let correctIndex = answerLetter ? answerLetter.charCodeAt(0) - 65 : -1;
    if (correctIndex < 0 && answerLabel) {
      correctIndex = options.findIndex((option) => option.toLowerCase() === answerLabel.toLowerCase());
    }

    const topicLabel = chunk.match(/^\s*(?:topik|materi)\s*[:\-]\s*(.+)$/im)?.[1] ?? defaultTopicLabel;
    const subtopic = chunk.match(/^\s*subtopik\s*[:\-]\s*(.+)$/im)?.[1]?.trim() ?? defaultSubtopic;
    const invalid: string[] = [];
    if (question.length < 8) invalid.push('teks pertanyaan tidak terbaca');
    if (options.some((option) => !option)) invalid.push('pilihan A sampai D belum lengkap');
    if (correctIndex < 0 || correctIndex > 3) invalid.push('kunci jawaban A/B/C/D belum terbaca');
    if (!explanation) invalid.push('pembahasan belum dicantumkan');
    if (invalid.length) {
      warnings.push(`Soal ${index + 1} dilewati: ${invalid.join(', ')}.`);
      return;
    }

    const feedback = explanation.trim();
    questions.push({
      id: `custom-q-${crypto.randomUUID()}`,
      topicId: topicFromLabel(topicLabel, fallbackTopic),
      subtopic: subtopic || fallbackSubtopic,
      question,
      options,
      correctIndex,
      correctFeedback: `Benar! ${feedback}`,
      wrongConceptExplanation: feedback,
      hint: `Baca kembali pembahasan dan materi ${subtopic || fallbackSubtopic}, lalu periksa langkahmu.`,
    });
  });

  if (!questions.length) {
    throw new Error(warnings[0] || 'Belum ada soal yang bisa diimpor dari dokumen ini.');
  }
  return { questions, warnings };
}

