import { LessonModule, QuizQuestion, WorkedExample } from '../types';

export const NEW_LESSONS: LessonModule[] = [
  {
    id: 'ks-konsep', topicId: 'kesebangunan', order: 1, title: 'Mengenal Kesebangunan',
    videoUrl: '', videoTitle: 'Video pembelajaran Kesebangunan',
    subtitle: 'Membandingkan sisi pada bangun yang sebentuk', durationMinutes: 12,
    objectives: ['Menjelaskan arti bangun sebangun.', 'Menentukan faktor skala dari sisi bersesuaian.'],
    conceptSummary: [{ heading: 'Bentuk sama, ukuran boleh berbeda', body: 'Bangun sebangun memiliki sudut bersesuaian yang sama besar dan panjang sisi bersesuaian yang sebanding.', formula: 'AB/DE = BC/EF = AC/DF = k', keyTakeaway: 'Faktor skala k mengalikan setiap sisi.' }],
    videoSteps: [], interactiveType: 'similarity-sandbox', linkedExampleId: 'ks-sisi',
  },
  {
    id: 'ks-aplikasi', topicId: 'kesebangunan', order: 2, title: 'Kesebangunan dalam Kehidupan',
    videoUrl: '', videoTitle: 'Video pembelajaran Kesebangunan',
    subtitle: 'Mengukur tinggi dengan perbandingan bayangan', durationMinutes: 13,
    objectives: ['Membuat perbandingan sisi bersesuaian.', 'Menyelesaikan masalah skala sederhana.'],
    conceptSummary: [{ heading: 'Gunakan perbandingan', body: 'Objek dan bayangannya membentuk segitiga sebangun ketika terkena sinar dengan sudut yang sama.', formula: 'tinggi objek / panjang bayangan = tinggi pembanding / bayangannya', keyTakeaway: 'Pastikan pasangan sisi yang dibandingkan bersesuaian.' }],
    videoSteps: [], interactiveType: 'similarity-sandbox', linkedExampleId: 'ks-bayangan',
  },
  {
    id: 'spldv-pldv', topicId: 'spldv', order: 1, title: 'Persamaan Linear Dua Variabel (PLDV)',
    videoUrl: 'https://www.youtube-nocookie.com/embed/1WvOjDVgQyM', videoTitle: 'Memahami konsep Persamaan Linear Dua Variabel (PLDV)',
    subtitle: 'Mengenali variabel, koefisien, konstanta, dan pasangan penyelesaian', durationMinutes: 12,
    objectives: ['Mengidentifikasi bentuk umum PLDV.', 'Memeriksa apakah pasangan (x, y) memenuhi sebuah PLDV.'],
    conceptSummary: [
      { heading: 'Dua variabel berpangkat satu', body: 'PLDV memuat dua variabel, biasanya x dan y. Pangkat masing-masing variabel adalah satu; nilai x dan y yang memenuhi persamaan disebut pasangan penyelesaian.', formula: 'ax + by = c', keyTakeaway: 'Koefisien a dan b serta konstanta c berupa bilangan real; a dan b tidak keduanya nol.' },
      { heading: 'Satu persamaan dapat punya banyak pasangan', body: 'Untuk 2x + 3y = 6, pasangan (0, 2) dan (3, 0) sama-sama memenuhi persamaan. PLDV belum menentukan satu pasangan tunggal.', keyTakeaway: 'Uji pasangan dengan memasukkan nilai x dan y ke persamaan.' },
    ],
    videoSteps: [], interactiveType: 'spldv-graph', linkedExampleId: 'spldv-pldv-example',
  },
  {
    id: 'spldv-konsep', topicId: 'spldv', order: 2, title: 'Sistem Persamaan Linear Dua Variabel (SPLDV)',
    videoUrl: '', videoTitle: 'Video pembelajaran SPLDV',
    subtitle: 'Mencari satu pasangan yang memenuhi dua persamaan sekaligus', durationMinutes: 15,
    objectives: ['Menjelaskan pengertian SPLDV.', 'Menentukan pasangan penyelesaian yang memenuhi kedua persamaan.'],
    conceptSummary: [
      { heading: 'Dua petunjuk, satu pasangan jawaban', body: 'SPLDV terdiri dari dua PLDV. Penyelesaiannya adalah pasangan (x, y) yang membuat kedua persamaan benar pada saat yang sama.', formula: 'a₁x + b₁y = c₁  dan  a₂x + b₂y = c₂', keyTakeaway: 'Periksa jawaban pada kedua persamaan, bukan hanya salah satunya.' },
      { heading: 'Metode penyelesaian', body: 'Pilih eliminasi untuk menghilangkan variabel, substitusi untuk mengganti variabel dengan bentuk setara, atau grafik untuk mencari titik potong dua garis.', formula: 'Himpunan penyelesaian = {(x, y)}', keyTakeaway: 'Ketiga metode menghasilkan pasangan solusi yang sama.' },
    ],
    videoSteps: [], interactiveType: 'spldv-graph', linkedExampleId: 'spldv-grafik-example',
  },
  {
    id: 'spldv-ptldv', topicId: 'spldv', order: 3, title: 'Pertidaksamaan Linear Dua Variabel (PtLDV)',
    videoUrl: 'https://www.youtube-nocookie.com/embed/mxcS2mhWKA8', videoTitle: 'Pertidaksamaan Linear Dua Variabel (PtLDV)',
    subtitle: 'Membaca garis batas dan daerah penyelesaian', durationMinutes: 14,
    objectives: ['Mengenali bentuk PtLDV.', 'Menggambar garis batas dan menentukan daerah penyelesaian.'],
    conceptSummary: [
      { heading: 'Tanda pertidaksamaan menentukan daerah', body: 'PtLDV memakai tanda <, >, ≤, atau ≥. Garis batas digambar putus-putus untuk < atau >, dan garis penuh untuk ≤ atau ≥.', formula: 'ax + by < c,  ax + by > c,  ax + by ≤ c,  atau  ax + by ≥ c', keyTakeaway: 'Uji sebuah titik, misalnya (0, 0), untuk mengetahui sisi garis yang memenuhi.' },
      { heading: 'Contoh daerah penyelesaian', body: 'Untuk x + 2y ≤ 8, garis batas melalui (8, 0) dan (0, 4). Titik (0, 0) memenuhi pertidaksamaan, jadi daerah yang memuat titik asal diarsir.', formula: 'x + 2y ≤ 8', keyTakeaway: 'Karena tanda ≤, garis batas ikut menjadi bagian daerah penyelesaian.' },
    ],
    videoSteps: [], interactiveType: 'spldv-graph', linkedExampleId: 'spldv-ptldv-example',
  },
  {
    id: 'spldv-sptldv', topicId: 'spldv', order: 4, title: 'Sistem Pertidaksamaan Linear Dua Variabel (SPtLDV)',
    videoUrl: '', videoTitle: 'Video pembelajaran SPtLDV',
    subtitle: 'Menemukan irisan daerah dari beberapa pertidaksamaan', durationMinutes: 15,
    objectives: ['Menentukan daerah yang memenuhi semua pertidaksamaan.', 'Menjelaskan arti irisan daerah penyelesaian.'],
    conceptSummary: [
      { heading: 'Daerah solusi adalah irisan', body: 'SPtLDV terdiri dari dua atau lebih pertidaksamaan. Gambar setiap garis batas, tentukan daerah masing-masing, lalu ambil bagian yang memenuhi semuanya.', formula: 'ax + by ≤ c  dan  dx + ey ≥ f', keyTakeaway: 'Titik solusi harus memenuhi setiap pertidaksamaan dalam sistem.' },
      { heading: 'Uji titik pada daerah', body: 'Coba sebuah titik pada daerah irisan ke semua pertidaksamaan. Jika semuanya benar, titik itu termasuk solusi sistem.', formula: 'x + y ≤ 4  dan  x − y ≤ 1', keyTakeaway: 'Daerah solusi bisa berupa wilayah, bukan hanya satu titik.' },
    ],
    videoSteps: [], interactiveType: 'spldv-graph', linkedExampleId: 'spldv-sptldv-example',
  },
];

export const NEW_WORKED_EXAMPLES: WorkedExample[] = [
  { id: 'ks-sisi', topicId: 'kesebangunan', subtopic: 'Perbandingan sisi', title: 'Menentukan sisi bersesuaian', question: 'Segitiga kecil memiliki sisi 3 cm dan sisi bersesuaian segitiga besar 5 cm. Jika sisi lain segitiga kecil 6 cm, berapa sisi bersesuaian pada segitiga besar?', difficulty: 'Dasar', diagramType: 'similarity-triangle', steps: [
    { label: '1', title: 'Tentukan faktor skala', content: 'Faktor skala dari kecil ke besar adalah 5/3.', math: 'k = 5 ÷ 3' },
    { label: '2', title: 'Kalikan sisi', content: 'Sisi yang dicari = 6 × 5/3 = 10 cm.', math: '10 cm' },
  ] },
  { id: 'ks-bayangan', topicId: 'kesebangunan', subtopic: 'Aplikasi', title: 'Mengukur tinggi pohon', question: 'Siswa setinggi 1,5 m memiliki bayangan 2 m. Pohon memiliki bayangan 12 m. Berapa tinggi pohon?', difficulty: 'Menengah', diagramType: 'shadow-similarity', steps: [
    { label: '1', title: 'Susun perbandingan', content: 'Tinggi dibanding bayangan bernilai sama.', math: '1,5/2 = h/12' },
    { label: '2', title: 'Hitung tinggi', content: 'h = 12 × 1,5 ÷ 2 = 9 m.', math: 'h = 9 m' },
  ] },
  { id: 'spldv-titik', topicId: 'spldv', subtopic: 'Solusi SPLDV', title: 'Memeriksa pasangan solusi', question: 'Apakah (3, 1) solusi dari 2x + y = 7 dan x − y = 2?', difficulty: 'Dasar', steps: [
    { label: '1', title: 'Periksa persamaan pertama', content: '2(3) + 1 = 7, benar.', math: '7 = 7' },
    { label: '2', title: 'Periksa persamaan kedua', content: '3 − 1 = 2, benar. Jadi pasangan itu solusi SPLDV.', math: '(x,y) = (3,1)' },
  ] },
  { id: 'spldv-grafik-example', topicId: 'spldv', subtopic: 'Metode grafik', title: 'Membaca titik potong', question: 'Garis y = 2x + 1 dan y = −x + 7 berpotongan di titik berapa?', difficulty: 'Menengah', diagramType: 'spldv-graph', steps: [
    { label: '1', title: 'Samakan kedua persamaan', content: '2x + 1 = −x + 7, sehingga 3x = 6 dan x = 2.', math: 'x = 2' },
    { label: '2', title: 'Cari nilai y', content: 'Substitusi x = 2 menghasilkan y = 5.', math: '(2,5)' },
  ] },
  { id: 'spldv-pldv-example', topicId: 'spldv', subtopic: 'PLDV', title: 'Memeriksa pasangan penyelesaian', question: 'Apakah pasangan (0, 2) memenuhi 2x + 3y = 6?', difficulty: 'Dasar', steps: [
    { label: '1', title: 'Substitusikan x dan y', content: 'Ganti x dengan 0 dan y dengan 2.', math: '2(0) + 3(2)' },
    { label: '2', title: 'Bandingkan kedua ruas', content: 'Hasil ruas kiri 6, sama dengan ruas kanan. Jadi (0, 2) merupakan penyelesaian.', math: '6 = 6 ✓' },
  ] },
  { id: 'spldv-ptldv-example', topicId: 'spldv', subtopic: 'PtLDV', title: 'Menentukan daerah x + 2y ≤ 8', question: 'Apakah titik (2, 2) termasuk daerah penyelesaian x + 2y ≤ 8?', difficulty: 'Dasar', diagramType: 'linear-inequality', steps: [
    { label: '1', title: 'Substitusikan titik', content: 'Masukkan x = 2 dan y = 2 ke pertidaksamaan.', math: '2 + 2(2) ≤ 8' },
    { label: '2', title: 'Uji kebenarannya', content: 'Nilai 6 ≤ 8 benar, sehingga titik (2, 2) termasuk daerah solusi.', math: '6 ≤ 8 ✓' },
  ] },
  { id: 'spldv-sptldv-example', topicId: 'spldv', subtopic: 'SPtLDV', title: 'Menguji titik pada sistem pertidaksamaan', question: 'Apakah (1, 1) memenuhi x + y ≤ 4 dan x − y ≤ 1?', difficulty: 'Menengah', diagramType: 'system-inequality', steps: [
    { label: '1', title: 'Uji pertidaksamaan pertama', content: '1 + 1 = 2, dan 2 ≤ 4 benar.', math: '2 ≤ 4 ✓' },
    { label: '2', title: 'Uji pertidaksamaan kedua', content: '1 − 1 = 0, dan 0 ≤ 1 benar. Titik (1, 1) memenuhi sistem.', math: '0 ≤ 1 ✓' },
  ] },
];

export const NEW_QUIZ_QUESTIONS: QuizQuestion[] = [
  { id: 'ks-q1', topicId: 'kesebangunan', subtopic: 'Perbandingan sisi', question: 'Dua segitiga sebangun memiliki sisi bersesuaian 4 cm dan 10 cm. Faktor skala kecil ke besar adalah…', options: ['2', '2,5', '4', '6'], correctIndex: 1, correctFeedback: 'Benar, 10 ÷ 4 = 2,5.', wrongConceptExplanation: 'Faktor skala didapat dari sisi besar dibagi sisi kecil.', hint: 'Hitung 10 dibagi 4.' },
  { id: 'ks-q2', topicId: 'kesebangunan', subtopic: 'Sudut', question: 'Pada dua bangun sebangun, sudut-sudut bersesuaian…', options: ['Sama besar', 'Selalu siku-siku', 'Berbeda semua', 'Jumlahnya 180°'], correctIndex: 0, correctFeedback: 'Betul, sudut bersesuaian sama besar.', wrongConceptExplanation: 'Kesebangunan mempertahankan bentuk sehingga sudut bersesuaian sama besar.', hint: 'Bentuknya sama walau ukurannya berbeda.' },
  { id: 'spldv-q1', topicId: 'spldv', subtopic: 'Solusi SPLDV', question: 'Solusi dari x + y = 5 dan x − y = 1 adalah…', options: ['(2, 3)', '(3, 2)', '(1, 4)', '(4, 1)'], correctIndex: 1, correctFeedback: 'Benar, (3,2) memenuhi kedua persamaan.', wrongConceptExplanation: 'Pasangan solusi harus memenuhi kedua persamaan sekaligus.', hint: 'Jumlahnya 5 dan selisihnya 1.' },
  { id: 'spldv-q2', topicId: 'spldv', subtopic: 'Grafik', question: 'Pada grafik SPLDV, titik potong dua garis menunjukkan…', options: ['Gradien terbesar', 'Solusi kedua persamaan', 'Titik asal', 'Panjang garis'], correctIndex: 1, correctFeedback: 'Tepat, titik potong adalah pasangan solusi SPLDV.', wrongConceptExplanation: 'Koordinat titik potong memenuhi kedua persamaan.', hint: 'Cari pasangan (x,y) yang sama-sama berada pada kedua garis.' },
];
