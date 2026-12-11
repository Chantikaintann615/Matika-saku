import {
  BadgeDef,
  LessonModule,
  QuizQuestion,
  SolidType,
  TopicId,
  WorkedExample,
} from '../types';
import { NEW_LESSONS, NEW_QUIZ_QUESTIONS, NEW_WORKED_EXAMPLES } from './newCurriculum';
export const ASSET_PATHS = {
  logo: '/assets/images/saku-states/logo.png',
  sakuAvatar: '/assets/images/saku-states/happy.png',
  sakuHappy: '/assets/images/saku-states/happy.png',
  sakuThinking: '/assets/images/saku-states/thinking.png',
  sakuCorrect: '/assets/images/saku-states/correct-answer.png',
  sakuWrong: '/assets/images/saku-states/wrong-answer.png',
  sakuLovely: '/assets/images/saku-states/lovely.png',
  heroBangunRuang: '/src/assets/images/hero_bangun_ruang_1794987365936.jpg',
  heroKekongruenan: '/src/assets/images/hero_kekongruenan_1794987366789.jpg',
  heroSimilarity: '/assets/images/material-covers/kesebangunan.svg',
  heroSpldv: '/assets/images/material-covers/spldv.svg',
} as const;

export interface TopicInfo {
  id: TopicId;
  title: string;
  subtitle: string;
  description: string;
  estimatedTime: string;
  heroImage: string;
  subtopics: string[];
  videoUrl?: string;
  videoTitle?: string;
}

const LEGACY_TOPICS: TopicInfo[] = [
  {
    id: 'bangun-ruang',
    title: 'Bangun Ruang',
    subtitle: 'Geometri Tiga Dimensi · Sisi Datar & Sisi Lengkung',
    description:
      'Pelajari unsur rusuk, titik sudut, jaring-jaring, luas permukaan, dan volume kubus, balok, prisma, limas, tabung, kerucut, hingga bola.',
    estimatedTime: '45 menit',
    heroImage: ASSET_PATHS.heroBangunRuang,
    subtopics: ['Kubus & Balok', 'Prisma & Limas', 'Tabung, Kerucut & Bola'],
  },
  {
    id: 'kekongruenan',
    title: 'Kekongruenan',
    subtitle: 'Geometri Bidang · Transformasi & Pembuktian Segitiga',
    description:
      'Pahami konsep kesamaan bentuk dan ukuran bangun datar, korespondensi sisi dan sudut bersesuaian, serta syarat kekongruenan segitiga.',
    estimatedTime: '35 menit',
    heroImage: ASSET_PATHS.heroKekongruenan,
    subtopics: ['Bangun Datar Kongruen', 'Syarat Segitiga (SSS, SAS, ASA, AAS)'],
  },
];

export const TOPICS: TopicInfo[] = [
  {
    id: 'kekongruenan', title: 'Kekongruenan', subtitle: 'Bentuk sama, ukuran sama',
    description: 'Kenali bangun kongruen dan syarat kekongruenan segitiga melalui contoh visual.', estimatedTime: '25 menit',
    heroImage: ASSET_PATHS.heroKekongruenan, subtopics: ['Bangun kongruen', 'Segitiga kongruen'],
  },
  {
    id: 'kesebangunan', title: 'Kesebangunan', subtitle: 'Bentuk sama, ukuran sebanding',
    description: 'Pelajari perbandingan sisi bersesuaian dan penerapannya dalam kehidupan sehari-hari.', estimatedTime: '25 menit',
    heroImage: ASSET_PATHS.heroSimilarity, subtopics: ['Segitiga sebangun', 'Skala dan perbandingan'],
  },
  {
    id: 'spldv', title: 'SPLDV', subtitle: 'Sistem Persamaan Linear Dua Variabel',
    description: 'Pelajari empat materi: PLDV, SPLDV, PtLDV, dan SPtLDV melalui contoh serta visual interaktif.', estimatedTime: '60 menit',
    heroImage: ASSET_PATHS.heroSpldv, subtopics: ['PLDV', 'SPLDV', 'PtLDV', 'SPtLDV'],
  },
];

export interface SolidMeta {
  id: SolidType;
  name: string;
  category: 'Sisi Datar' | 'Sisi Lengkung';
  faces: number;
  edges: number;
  vertices: number;
  volumeFormula: string;
  surfaceFormula: string;
  netDescription: string;
  hasNetAnimation: boolean;
  defaultDims: {
    s?: number;
    p?: number;
    l?: number;
    t?: number;
    r?: number;
  };
}

export const SOLIDS_META: Record<SolidType, SolidMeta> = {
  kubus: {
    id: 'kubus',
    name: 'Kubus',
    category: 'Sisi Datar',
    faces: 6,
    edges: 12,
    vertices: 8,
    volumeFormula: 'V = s³',
    surfaceFormula: 'L = 6 × s²',
    netDescription: '6 bidang persegi kongruen yang terhubung membentuk salib simetris.',
    hasNetAnimation: true,
    defaultDims: { s: 8 },
  },
  balok: {
    id: 'balok',
    name: 'Balok',
    category: 'Sisi Datar',
    faces: 6,
    edges: 12,
    vertices: 8,
    volumeFormula: 'V = p × l × t',
    surfaceFormula: 'L = 2(pl + pt + lt)',
    netDescription: '3 pasang persegi panjang kongruen yang saling berhadapan.',
    hasNetAnimation: true,
    defaultDims: { p: 10, l: 6, t: 5 },
  },
  prisma: {
    id: 'prisma',
    name: 'Prisma Segitiga',
    category: 'Sisi Datar',
    faces: 5,
    edges: 9,
    vertices: 6,
    volumeFormula: 'V = L_alas × t',
    surfaceFormula: 'L = 2 × L_alas + K_alas × t',
    netDescription: '2 segitiga kongruen (alas & tutup) dan 3 sisi tegak persegi panjang.',
    hasNetAnimation: true,
    defaultDims: { s: 6, t: 9 },
  },
  limas: {
    id: 'limas',
    name: 'Limas Segiempat',
    category: 'Sisi Datar',
    faces: 5,
    edges: 8,
    vertices: 5,
    volumeFormula: 'V = ⅓ × L_alas × t',
    surfaceFormula: 'L = L_alas + 4 × L_segitiga',
    netDescription: '1 alas persegi yang dikelilingi 4 sisi tegak berbentuk segitiga.',
    hasNetAnimation: true,
    defaultDims: { s: 8, t: 9 },
  },
  tabung: {
    id: 'tabung',
    name: 'Tabung',
    category: 'Sisi Lengkung',
    faces: 3,
    edges: 2,
    vertices: 0,
    volumeFormula: 'V = π × r² × t',
    surfaceFormula: 'L = 2πr(r + t)',
    netDescription: '2 lingkaran kongruen dan 1 selimut persegi panjang berlebar 2πr.',
    hasNetAnimation: true,
    defaultDims: { r: 7, t: 10 },
  },
  kerucut: {
    id: 'kerucut',
    name: 'Kerucut',
    category: 'Sisi Lengkung',
    faces: 2,
    edges: 1,
    vertices: 1,
    volumeFormula: 'V = ⅓ × π × r² × t',
    surfaceFormula: 'L = πr(r + s)',
    netDescription: '1 alas lingkaran dan 1 selimut berbentuk juring lingkaran berjari-jari s.',
    hasNetAnimation: true,
    defaultDims: { r: 6, t: 8 },
  },
  bola: {
    id: 'bola',
    name: 'Bola',
    category: 'Sisi Lengkung',
    faces: 1,
    edges: 0,
    vertices: 0,
    volumeFormula: 'V = ⁴⁄₃ × π × r³',
    surfaceFormula: 'L = 4 × π × r²',
    netDescription: 'Bola tidak memiliki jaring-jaring datar sempurna; diaproksimasi dengan irisan meridian (lune).',
    hasNetAnimation: true,
    defaultDims: { r: 7 },
  },
};

const LEGACY_LESSONS: LessonModule[] = [
  {
    id: 'br-kubus-balok',
    topicId: 'bangun-ruang',
    order: 1,
    title: 'Kubus dan Balok',
    subtitle: 'Memahami rusuk, diagonal ruang, luas permukaan, dan volume',
    durationMinutes: 15,
    solidType: 'kubus',
    objectives: [
      'Mengidentifikasi unsur sisi, rusuk, dan titik sudut pada kubus serta balok.',
      'Menghitung luas permukaan dan volume kubus serta balok dalam masalah kontekstual.',
      'Menentukan hubungan antar-rusuk dan jaring-jaring bangun ruang.',
    ],
    conceptSummary: [
      {
        heading: 'Kubus: Semua Sisi Persegi Kongruen',
        body: 'Kubus dibatasi oleh 6 bidang persegi yang sama persis. Karena panjang, lebar, dan tingginya bernilai sama (s), ruang di dalamnya diisi oleh s × s tumpukan persegi setinggi s.',
        formula: 'V = s³   ·   L = 6s²   ·   d_ruang = s√3',
        keyTakeaway: 'Semua 12 rusuk kubus memiliki panjang identik.',
      },
      {
        heading: 'Balok: Tiga Pasang Sisi Berhadapan',
        body: 'Berbeda dari kubus, balok memiliki panjang (p), lebar (l), dan tinggi (t) yang dapat berbeda. Setiap sisi berhadapan tetap kongruen sehingga luas totalnya merupakan dua kali jumlah tiga pasangan luas sisi.',
        formula: 'V = p × l × t   ·   L = 2(pl + pt + lt)',
        keyTakeaway: 'Volume selalu berasal dari luas alas dikali tinggi tegak lurus.',
      },
    ],
    videoSteps: [
      {
        id: 'v1',
        title: 'Mengenal Unsur 3D Kubus',
        caption: 'Kubus memiliki 6 sisi persegi, 12 rusuk sama panjang, dan 8 titik sudut siku-siku.',
        formula: 'Sisi = 6 · Rusuk = 12 · Titik Sudut = 8',
        visualType: 'kubus',
      },
      {
        id: 'v2',
        title: 'Membangun Volume dari Lapisan',
        caption: 'Alas persegi seluas s × s ditumpuk setinggi s menghasilkan volume s × s × s = s³.',
        formula: 'V = Luas Alas × Tinggi = s² × s = s³',
        visualType: 'kubus',
      },
      {
        id: 'v3',
        title: 'Transisi ke Balok (p, l, t)',
        caption: 'Ketika rusuk direnggangkan berbeda, alas menjadi p × l dan luas permukaan menjadi 2(pl + pt + lt).',
        formula: 'V = p × l × t',
        visualType: 'balok',
      },
    ],
    interactiveType: 'solid-calculator',
    linkedExampleId: 'ex-kubus-8',
  },
  {
    id: 'br-prisma-limas',
    topicId: 'bangun-ruang',
    order: 2,
    title: 'Prisma dan Limas',
    subtitle: 'Perbedaan bangun beratap sejajar dan bangun berpuncak lancip',
    durationMinutes: 15,
    solidType: 'limas',
    objectives: [
      'Membedakan struktur prisma (alas dan tutup kongruen) dengan limas (memiliki titik puncak).',
      'Memahami asal faktor ⅓ pada rumus volume limas terhadap prisma.',
      'Menghitung luas permukaan menggunakan jaring-jaring segitiga dan persegi panjang.',
    ],
    conceptSummary: [
      {
        heading: 'Prisma: Alas dan Tutup Sejajar Kongruen',
        body: 'Nama prisma mengikuti bentuk alasnya (prisma segitiga, segilima, dst). Seluruh sisi tegaknya berbentuk persegi panjang yang menghubungkan rusuk alas ke tutup.',
        formula: 'V = L_alas × t   ·   L = 2·L_alas + K_alas·t',
        keyTakeaway: 'Penampang melintang prisma selalu identik dari bawah sampai atas.',
      },
      {
        heading: 'Limas: Mengapa Ada Faktor ⅓?',
        body: 'Limas memiliki satu alas poligon dan sisi tegak segitiga yang bertemu di satu titik puncak. Tiga buah limas kongruen dengan alas dan tinggi sama tepat menyusun satu prisma penuh.',
        formula: 'V = ⅓ × L_alas × t   ·   L = L_alas + Σ L_sisi_tegak',
        keyTakeaway: 'Volume limas tepat sepertiga dari volume prisma dengan alas dan tinggi yang sama.',
      },
    ],
    videoSteps: [
      {
        id: 'p1',
        title: 'Prisma Segitiga Berdiri',
        caption: 'Alas dan tutup prisma berupa dua segitiga kongruen yang sejajar.',
        formula: 'V_prisma = L_segitiga × t_prisma',
        visualType: 'prisma',
      },
      {
        id: 'p2',
        title: 'Struktur Limas Segiempat',
        caption: 'Empat segitiga sisi tegak bertemu di satu titik puncak (apex) di atas pusat alas.',
        formula: 'V_limas = ⅓ × L_alas × t',
        visualType: 'limas',
      },
    ],
    interactiveType: 'solid-calculator',
    linkedExampleId: 'ex-limas-alas',
  },
  {
    id: 'br-lengkung',
    topicId: 'bangun-ruang',
    order: 3,
    title: 'Tabung, Kerucut, dan Bola',
    subtitle: 'Eksplorasi bangun ruang sisi lengkung dengan π dan garis pelukis',
    durationMinutes: 15,
    solidType: 'tabung',
    objectives: [
      'Menghitung luas selimut dan volume tabung sebagai prisma berpenampang lingkaran.',
      'Menggunakan teorema Pythagoras (s² = r² + t²) untuk garis pelukis kerucut.',
      'Menentukan luas kulit dan volume bola dari jari-jari r.',
    ],
    conceptSummary: [
      {
        heading: 'Tabung & Kerucut: Pola Prisma vs Limas Melingkar',
        body: 'Tabung bekerja persis seperti prisma beralas lingkaran (πr² × t). Ketika selimut tabung dibuka, bentuknya adalah persegi panjang dengan panjang keliling lingkaran (2πr). Kerucut adalah padanan limasnya dengan faktor ⅓.',
        formula: 'V_tabung = πr²t   ·   V_kerucut = ⅓πr²t   ·   s = √(r² + t²)',
        keyTakeaway: 'Garis pelukis s kerucut selalu menjadi sisi miring segitiga siku-siku r dan t.',
      },
      {
        heading: 'Bola: Simetri Sempurna di Segala Arah',
        body: 'Setiap titik pada permukaan bola berjarak sama (r) dari titik pusat. Luas permukaan bola tepat sama dengan luas 4 buah lingkaran berjari-jari sama.',
        formula: 'V_bola = ⁴⁄₃πr³   ·   L_bola = 4πr²',
        keyTakeaway: 'Volume bola berbanding volume tabung melingkupinya adalah 2 : 3 (temuan Archimedes).',
      },
    ],
    videoSteps: [
      {
        id: 'l1',
        title: 'Selimut Tabung Terbuka',
        caption: 'Selimut tabung terbuka menjadi persegi panjang selebar keliling lingkaran 2πr.',
        formula: 'L_selimut = 2 × π × r × t',
        visualType: 'tabung',
      },
      {
        id: 'l2',
        title: 'Garis Pelukis Kerucut',
        caption: 'Tinggi tegak (t), jari-jari (r), dan garis pelukis (s) membentuk segitiga siku-siku.',
        formula: 's = √(r² + t²)',
        visualType: 'kerucut',
      },
      {
        id: 'l3',
        title: 'Luas Kulit Bola',
        caption: 'Permukaan bola berjari-jari r setara dengan luas 4 lingkaran berjari-jari r.',
        formula: 'L_bola = 4πr²',
        visualType: 'bola',
      },
    ],
    interactiveType: 'solid-calculator',
    linkedExampleId: 'ex-tabung-air',
  },
  {
    id: 'kk-konsep',
    topicId: 'kekongruenan',
    order: 1,
    title: 'Konsep Kekongruenan Bangun Datar',
    videoTitle: 'Kekongruenan: pengertian dan syarat bangun datar',
    videoUrl: 'https://www.youtube-nocookie.com/embed/TrNRVs5XXC8',
    subtitle: 'Bentuk identik, ukuran sama, dan korespondensi sisi-sudut',
    durationMinutes: 15,
    objectives: [
      'Membedakan bangun yang kongruen (≅) dengan bangun yang hanya sebangun (~).',
      'Menentukan pasangan sisi dan sudut yang bersesuaian meski bangun diputar atau dicerminkan.',
      'Menghitung panjang sisi atau besar sudut yang belum diketahui dari dua bangun kongruen.',
    ],
    conceptSummary: [
      {
        heading: 'Apa Arti Kongruen (≅)?',
        body: 'Dua bangun datar disebut kongruen jika keduanya memiliki bentuk dan ukuran yang sama persis. Jika bangun pertama digeser (translasi), diputar (rotasi), atau dicerminkan (refleksi), bangun itu dapat menumpuk tepat menutupi bangun kedua.',
        formula: 'ABCD ≅ PQRS  ⟺  sisi bersesuaian sama panjang & sudut bersesuaian sama besar',
        keyTakeaway: 'Orientasi putaran atau pencerminan tidak mengubah kekongruenan.',
      },
      {
        heading: 'Menulis Urutan Huruf Korespondensi',
        body: 'Penulisan ΔABC ≅ ΔPQR bukan sembarang urutan. Titik A berkorespondensi dengan P, B dengan Q, dan C dengan R sehingga otomatis AB = PQ, BC = QR, serta ∠A = ∠P.',
        formula: '∠A = ∠P,  ∠B = ∠Q,  ∠C = ∠R',
        keyTakeaway: 'Selalu cocokan sudut berpasangan terlebih dahulu sebelum menyimpulkan panjang sisi.',
      },
    ],
    videoSteps: [
      {
        id: 'k1',
        title: 'Uji Tumpuk Rigid (Translasi & Rotasi)',
        caption: 'Dua bangun tetap kongruen meski salah satunya diputar 90° atau dicerminkan.',
        formula: 'Bentuk Sama + Ukuran Sama = Kongruen (≅)',
        visualType: 'kongruen-intro',
      },
    ],
    interactiveType: 'congruence-sandbox',
    linkedExampleId: 'ex-kongruen-trapesium',
  },
  {
    id: 'kk-segitiga',
    topicId: 'kekongruenan',
    order: 2,
    title: 'Syarat Kekongruenan Dua Segitiga',
    videoTitle: 'Kekongruenan pada segitiga',
    videoUrl: 'https://www.youtube-nocookie.com/embed/av-AM1ZxRv0',
    subtitle: 'Membuktikan kongruensi cukup dengan SSS, SAS, ASA, atau AAS',
    durationMinutes: 20,
    objectives: [
      'Menerapkan empat teorema uji kekongruenan segitiga (SSS, SAS, ASA, AAS).',
      'Memahami mengapa AAA (sudut-sudut-sudut) dan SSA tidak cukup menjamin kekongruenan.',
      'Menyusun pembuktian geometri sederhana secara deduktif.',
    ],
    conceptSummary: [
      {
        heading: 'Empat Kriteria Pembuktian Segitiga Kongruen',
        body: 'Kita tidak perlu mengukur keenam unsur segitiga (3 sisi + 3 sudut) untuk membuktikan kekongruenan. Cukup tunjukkan salah satu kombinasi minimal berikut:',
        formula: 'SSS (Sisi-Sisi-Sisi) · SAS (Sisi-Sudut-Sisi) · ASA (Sudut-Sisi-Sudut) · AAS',
        keyTakeaway: 'Pada SAS, sudut harus benar-benar diapit oleh kedua sisi yang diketahui.',
      },
      {
        heading: 'Waspada Jebakan AAA!',
        body: 'Dua segitiga yang memiliki ketiga sudut sama besar (AAA) hanya dijamin sebangun, bukan kongruen, karena salah satunya bisa merupakan perbesaran dari segitiga lainnya.',
        formula: 'AAA ⟹ Sebangun (~), belum tentu Kongruen (≅)',
        keyTakeaway: 'Minimal harus ada satu pasangan sisi yang diketahui sama panjang.',
      },
    ],
    videoSteps: [
      {
        id: 'k2',
        title: 'Kriteria Sisi-Sudut-Sisi (SAS)',
        caption: 'Jika dua sisi dan satu sudut apit sama besar, sisi ketiga otomatis terkunci panjangnya.',
        formula: 'AB = DE,  ∠B = ∠E,  BC = EF  ⇒  ΔABC ≅ ΔDEF',
        visualType: 'kongruen-syarat',
      },
    ],
    interactiveType: 'congruence-sandbox',
    linkedExampleId: 'ex-kongruen-segitiga',
  },
];

const LEGACY_WORKED_EXAMPLES: WorkedExample[] = [
  {
    id: 'ex-kubus-8',
    topicId: 'bangun-ruang',
    subtopic: 'Kubus',
    title: 'Volume Kubus Rusuk 8 cm',
    question: 'Hitung volume kubus dengan panjang rusuk 8 cm.',
    difficulty: 'Dasar',
    visualSolid: 'kubus',
    steps: [
      {
        label: 'Langkah 1 · Diketahui',
        title: 'Identifikasi Informasi yang Diketahui',
        content: 'Bangun berbentuk kubus dengan panjang setiap rusuknya sama.',
        math: 's = 8 cm',
        reason: 'Semua rusuk pada kubus memiliki ukuran panjang yang identik.',
      },
      {
        label: 'Langkah 2 · Ditanyakan',
        title: 'Tentukan Hal yang Ditanyakan',
        content: 'Menentukan isi atau kapasitas ruang tiga dimensi di dalam kubus.',
        math: 'V = ... cm³',
      },
      {
        label: 'Langkah 3 · Rumus & Alasan',
        title: 'Pilih Rumus yang Tepat',
        content: 'Gunakan rumus volume kubus V = s × s × s = s³.',
        math: 'V = s³',
        reason:
          'Alasan penggunaan rumus: Volume prisma/kubus berasal dari Luas Alas × Tinggi. Karena alas kubus berbentuk persegi (s × s) dan tingginya juga s, maka V = (s × s) × s = s³.',
      },
      {
        label: 'Langkah 4 · Substitusi',
        title: 'Masukkan Angka ke dalam Rumus',
        content: 'Ganti variabel s dengan nilai panjang rusuk 8 cm.',
        math: 'V = 8 × 8 × 8',
      },
      {
        label: 'Langkah 5 · Perhitungan',
        title: 'Hitung Hasil Perkalian Berulang',
        content: 'Hitung bertahap dari luas alas terlebih dahulu lalu kalikan tinggi.',
        math: 'V = 64 × 8 = 512',
      },
      {
        label: 'Langkah 6 · Jawaban Akhir',
        title: 'Kesimpulan Lengkap dengan Satuan',
        content: 'Jadi, volume kubus dengan panjang rusuk 8 cm adalah 512 cm³.',
        math: 'V = 512 cm³',
      },
    ],
  },
  {
    id: 'ex-tabung-air',
    topicId: 'bangun-ruang',
    subtopic: 'Tabung',
    title: 'Luas Permukaan & Volume Tabung',
    question: 'Sebuah tangki silinder berjari-jari 7 cm dan tinggi 10 cm. Hitung volumenya! (π = 22/7)',
    difficulty: 'Menengah',
    visualSolid: 'tabung',
    steps: [
      {
        label: 'Langkah 1 · Diketahui',
        title: 'Catat Ukuran Jari-Jari & Tinggi',
        content: 'Tabung memiliki alas lingkaran dengan r = 7 cm dan tinggi t = 10 cm.',
        math: 'r = 7 cm,  t = 10 cm,  π = 22/7',
        reason: 'Karena r = 7 merupakan kelipatan 7, pemilihan π = 22/7 membuat perhitungan jauh lebih bersih.',
      },
      {
        label: 'Langkah 2 · Ditanyakan',
        title: 'Tentukan Besaran yang Dicari',
        content: 'Mencari volume total tabung.',
        math: 'V = ... cm³',
      },
      {
        label: 'Langkah 3 · Rumus & Alasan',
        title: 'Rumus Volume Tabung',
        content: 'Gunakan rumus V = π × r² × t.',
        math: 'V = π × r² × t',
        reason:
          'Alasan penggunaan rumus: Tabung memiliki penampang alas lingkaran yang seragam hingga ke tutup atas, sehingga volumenya mengikuti prinsip Luas Alas (πr²) × Tinggi (t).',
      },
      {
        label: 'Langkah 4 · Substitusi',
        title: 'Substitusi Nilai ke Rumus',
        content: 'Masukkan π = 22/7, r = 7, dan t = 10.',
        math: 'V = (22/7) × 7² × 10',
      },
      {
        label: 'Langkah 5 · Perhitungan',
        title: 'Sederhanakan Faktor 7',
        content: 'Coret satu faktor 7 dengan penyebut 7: (22/7) × 49 = 22 × 7 = 154, lalu kalikan 10.',
        math: 'V = 154 × 10 = 1.540',
      },
      {
        label: 'Langkah 6 · Jawaban Akhir',
        title: 'Kesimpulan Akhir',
        content: 'Volume tangki silinder tersebut adalah 1.540 cm³.',
        math: 'V = 1.540 cm³',
      },
    ],
  },
  {
    id: 'ex-limas-alas',
    topicId: 'bangun-ruang',
    subtopic: 'Limas',
    title: 'Volume Limas Segiempat Beraturan',
    question: 'Diketahui limas segiempat beralas persegi dengan sisi 9 cm dan tinggi tegak 12 cm. Tentukan volumenya!',
    difficulty: 'Menengah',
    visualSolid: 'limas',
    steps: [
      {
        label: 'Langkah 1 · Diketahui',
        title: 'Identifikasi Alas & Tinggi Limas',
        content: 'Alas berbentuk persegi bersisi s = 9 cm dan tinggi tegak lurus dari pusat alas ke puncak t = 12 cm.',
        math: 's = 9 cm,  t = 12 cm',
      },
      {
        label: 'Langkah 2 · Ditanyakan',
        title: 'Hal yang Ditanyakan',
        content: 'Volume limas segiempat tersebut.',
        math: 'V = ... cm³',
      },
      {
        label: 'Langkah 3 · Rumus & Alasan',
        title: 'Rumus Volume Limas',
        content: 'Gunakan rumus V = ⅓ × L_alas × t.',
        math: 'V = ⅓ × s² × t',
        reason:
          'Alasan penggunaan rumus: Karena sisi tegak limas mengerucut ke satu titik puncak, kapasitas ruangnya hanya ⅓ dari prisma beralas dan bertinggi sama.',
      },
      {
        label: 'Langkah 4 · Substitusi',
        title: 'Masukkan Luas Alas & Tinggi',
        content: 'Hitung luas alas persegi 9 × 9 lalu kalikan 12 dan bagi 3.',
        math: 'V = ⅓ × (9 × 9) × 12',
      },
      {
        label: 'Langkah 5 · Perhitungan',
        title: 'Hitung Secara Efisien',
        content: 'Bagi 12 dengan 3 menjadi 4, lalu kalikan 81 × 4.',
        math: 'V = 81 × 4 = 324',
      },
      {
        label: 'Langkah 6 · Jawaban Akhir',
        title: 'Hasil Akhir',
        content: 'Volume limas segiempat tersebut adalah 324 cm³.',
        math: 'V = 324 cm³',
      },
    ],
  },
  {
    id: 'ex-kongruen-segitiga',
    topicId: 'kekongruenan',
    subtopic: 'Syarat Kekongruenan Segitiga',
    title: 'Menentukan Panjang Sisi dari Segitiga Kongruen',
    question:
      'Diketahui ΔABC ≅ ΔDEF dengan ∠A = 55°, ∠B = 75°, panjang AB = 10 cm, dan BC = 8 cm. Jika ∠D = 55° dan ∠F = 50°, tentukan besar ∠E dan panjang sisi DE!',
    difficulty: 'Menengah',
    diagramType: 'triangle-sas',
    steps: [
      {
        label: 'Langkah 1 · Diketahui',
        title: 'Catat Unsur Kedua Segitiga',
        content: 'ΔABC kongruen dengan ΔDEF. Sudut pada ΔABC: ∠A = 55°, ∠B = 75°. Sudut pada ΔDEF: ∠D = 55°, ∠F = 50°.',
        math: 'AB = 10 cm, BC = 8 cm, ∠A = ∠D = 55°',
      },
      {
        label: 'Langkah 2 · Ditanyakan',
        title: 'Tentukan Sudut & Sisi yang Dicari',
        content: 'Mencari besar sudut ∠E dan panjang sisi DE.',
        math: '∠E = ?   dan   DE = ?',
      },
      {
        label: 'Langkah 3 · Rumus & Alasan',
        title: 'Sifat Korespondensi Kekongruenan',
        content: 'Pada dua segitiga kongruen, sudut yang bersesuaian sama besar dan jumlah sudut segitiga adalah 180°.',
        math: '∠D + ∠E + ∠F = 180°   ·   ΔABC ≅ ΔDEF ⇒ AB = DE',
        reason:
          'Alasan penggunaan aturan: Notasi urutan ΔABC ≅ ΔDEF menyatakan pasangan titik A↔D, B↔E, dan C↔F. Maka sisi di antara A-B pasti sama panjang dengan sisi di antara D-E.',
      },
      {
        label: 'Langkah 4 · Substitusi',
        title: 'Hitung ∠E dan Cocokkan Sisi DE',
        content: 'Gunakan sifat jumlah sudut dalam ΔDEF untuk memverifikasi ∠E.',
        math: '∠E = 180° - (55° + 50°)',
      },
      {
        label: 'Langkah 5 · Perhitungan',
        title: 'Selesaikan Pengurangan Sudut',
        content: '∠E = 180° - 105° = 75° (cocok dengan ∠B = 75°!). Karena A↔D dan B↔E, maka DE = AB.',
        math: '∠E = 75°   ·   DE = AB = 10 cm',
      },
      {
        label: 'Langkah 6 · Jawaban Akhir',
        title: 'Kesimpulan Lengkap',
        content: 'Jadi, besar ∠E adalah 75° dan panjang sisi DE adalah 10 cm.',
        math: '∠E = 75°,  DE = 10 cm',
      },
    ],
  },
  {
    id: 'ex-kongruen-trapesium',
    topicId: 'kekongruenan',
    subtopic: 'Bangun Datar Kongruen',
    title: 'Kekongruenan Trapesium Siku-Siku',
    question:
      'Trapesium ABCD kongruen dengan trapesium PQRS (diputar 180°). Jika sisi sejajar AB = 14 cm, DC = 8 cm, dan tinggi AD = 6 cm, berapakah keliling trapesium PQRS?',
    difficulty: 'HOTS',
    diagramType: 'trapezoid-congruent',
    steps: [
      {
        label: 'Langkah 1 · Diketahui',
        title: 'Identifikasi Ukuran Sisi Trapesium',
        content: 'Trapesium siku-siku ABCD dengan alas bawah AB = 14 cm, atas DC = 8 cm, dan tinggi tegak AD = 6 cm.',
        math: 'AB = 14, DC = 8, AD = 6 cm, ABCD ≅ PQRS',
      },
      {
        label: 'Langkah 2 · Ditanyakan',
        title: 'Mencari Keliling Trapesium PQRS',
        content: 'Karena PQRS ≅ ABCD, keliling PQRS sama persis dengan keliling ABCD.',
        math: 'K_PQRS = K_ABCD = AB + BC + CD + DA',
      },
      {
        label: 'Langkah 3 · Rumus & Alasan',
        title: 'Pythagoras untuk Sisi Miring BC',
        content: 'Proyeksikan titik C tegak lurus ke sisi AB di titik E sehingga terbentuk segitiga siku-siku CEB.',
        math: 'BC = √(EB² + CE²),  dengan EB = AB - DC',
        reason:
          'Alasan penggunaan rumus: Sisi miring BC belum diketahui. Memotong selisih panjang alas (14 - 8 = 6 cm) dan tinggi (6 cm)... tunggu, mari hitung tepat: EB = 14 - 8 = 6 cm dan CE = AD = 6 cm.',
      },
      {
        label: 'Langkah 4 · Substitusi',
        title: 'Hitung Sisi Miring BC',
        content: 'Masukkan EB = 6 cm dan CE = 6 cm ke rumus Pythagoras.',
        math: 'BC = √(6² + 6²) = √(36 + 36) = √72 = 6√2 cm',
      },
      {
        label: 'Langkah 5 · Perhitungan',
        title: 'Jumlahkan Keempat Sisi',
        content: 'Keliling = 14 + 6√2 + 8 + 6.',
        math: 'K = 28 + 6√2 cm',
      },
      {
        label: 'Langkah 6 · Jawaban Akhir',
        title: 'Kesimpulan Akhir',
        content: 'Rotasi 180° tidak mengubah ukuran sisi, sehingga keliling PQRS adalah (28 + 6√2) cm (≈ 36,49 cm).',
        math: 'K_PQRS = (28 + 6√2) cm',
      },
    ],
  },
];

const LEGACY_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topicId: 'bangun-ruang',
    subtopic: 'Kubus & Balok',
    diagramType: 'kubus',
    question: 'Sebuah kubus memiliki panjang rusuk 8 cm. Berapakah volume kubus tersebut?',
    options: ['64 cm³', '384 cm³', '512 cm³', '256 cm³'],
    correctIndex: 2,
    correctFeedback: 'Tepat sekali! Volume kubus adalah s³ = 8 × 8 × 8 = 512 cm³.',
    wrongConceptExplanation:
      'Sepertinya terjadi kekeliruan antara luas satu sisi (8² = 64), luas permukaan (6 × 64 = 384), dan volume.',
    hint: 'Ingat bahwa volume adalah ruang 3D: Luas alas persegi (8 × 8) lalu dikalikan dengan tinggi (8) lagi.',
  },
  {
    id: 'q2',
    topicId: 'bangun-ruang',
    subtopic: 'Kubus & Balok',
    diagramType: 'balok',
    question: 'Sebuah balok berukuran panjang 10 cm, lebar 6 cm, dan tinggi 5 cm. Berapakah luas permukaannya?',
    options: ['300 cm²', '280 cm²', '140 cm²', '220 cm²'],
    correctIndex: 1,
    correctFeedback: 'Benar! L = 2 × (10·6 + 10·5 + 6·5) = 2 × (60 + 50 + 30) = 2 × 140 = 280 cm².',
    wrongConceptExplanation:
      'Jangan lupa bahwa balok memiliki 6 sisi (3 pasang sisi berhadapan). Angka 300 adalah volume, sedangkan 140 baru setengah permukaan.',
    hint: 'Hitung jumlah luas 3 sisi berbeda (pl + pt + lt), lalu kalikan 2 karena masing-masing punya pasangan.',
  },
  {
    id: 'q3',
    topicId: 'bangun-ruang',
    subtopic: 'Prisma & Limas',
    diagramType: 'limas',
    question:
      'Sebuah prisma dan sebuah limas memiliki luas alas dan tinggi yang sama persis. Jika volume prisma 360 cm³, berapakah volume limasnya?',
    options: ['180 cm³', '120 cm³', '90 cm³', '240 cm³'],
    correctIndex: 1,
    correctFeedback: 'Hebat! Volume limas selalu ⅓ dari volume prisma yang beralas dan bertinggi sama: ⅓ × 360 = 120 cm³.',
    wrongConceptExplanation:
      'Banyak siswa mengira bangun lancip bernilai ½ dari prisma, padahal secara geometri 3 dimensi nilainya tepat ⅓.',
    hint: 'Gunakan perbandingan V_limas = ⅓ × V_prisma untuk alas dan tinggi yang identik.',
  },
  {
    id: 'q4',
    topicId: 'bangun-ruang',
    subtopic: 'Prisma & Limas',
    diagramType: 'prisma',
    question: 'Berapakah banyaknya rusuk dan titik sudut pada bangun prisma segitiga?',
    options: ['9 rusuk dan 6 titik sudut', '6 rusuk dan 5 titik sudut', '12 rusuk dan 8 titik sudut', '8 rusuk dan 5 titik sudut'],
    correctIndex: 0,
    correctFeedback: 'Cermat! Prisma segi-n memiliki 3n rusuk (3×3 = 9) dan 2n titik sudut (2×3 = 6).',
    wrongConceptExplanation:
      'Hitung rusuk secara sistematis: 3 rusuk pada alas segitiga, 3 rusuk pada tutup segitiga, dan 3 rusuk tegak penghubung.',
    hint: 'Jumlahkan rusuk alas (3) + rusuk tutup (3) + rusuk tegak (3). Titik sudutnya ada di alas dan tutup saja.',
  },
  {
    id: 'q5',
    topicId: 'bangun-ruang',
    subtopic: 'Tabung, Kerucut & Bola',
    diagramType: 'kerucut',
    question:
      'Sebuah kerucut memiliki jari-jari alas 6 cm dan tinggi tegak 8 cm. Berapakah panjang garis pelukis (s) kerucut tersebut?',
    options: ['14 cm', '10 cm', '12 cm', '48 cm'],
    correctIndex: 1,
    correctFeedback: 'Mantap! Menggunakan Pythagoras, s = √(6² + 8²) = √(36 + 64) = √100 = 10 cm.',
    wrongConceptExplanation:
      'Garis pelukis bukanlah penjumlahan langsung r + t (6 + 8), melainkan sisi miring segitiga siku-siku yang dibentuk r dan t.',
    hint: 'Bayangkan segitiga siku-siku dengan alas 6 cm dan tinggi 8 cm. Gunakan rumus Pythagoras √(r² + t²).',
  },
  {
    id: 'q6',
    topicId: 'bangun-ruang',
    subtopic: 'Tabung, Kerucut & Bola',
    diagramType: 'tabung',
    question: 'Jika jaring-jaring selimut sebuah tabung dibuka mendatar, bangun datar apakah yang terbentuk?',
    options: ['Segitiga sama kaki', 'Trapesium', 'Persegi panjang', 'Jajar genjang'],
    correctIndex: 2,
    correctFeedback: 'Benar! Selimut tabung terbuka membentuk persegi panjang dengan panjang 2πr dan lebar setinggi tabung.',
    wrongConceptExplanation:
      'Pada tabung, keliling lingkaran atas dan bawah sama besar serta tegak lurus terhadap tinggi, sehingga bentangannya pasti bersiku-siku.',
    hint: 'Bayangkan label kaleng minuman dilepas dan diratakan di atas meja—bentuk apakah kertas label tersebut?',
  },
  {
    id: 'q7',
    topicId: 'bangun-ruang',
    subtopic: 'Tabung, Kerucut & Bola',
    diagramType: 'bola',
    question: 'Sebuah bola memiliki jari-jari r = 7 cm (π = 22/7). Berapakah luas permukaan bola tersebut?',
    options: ['154 cm²', '308 cm²', '616 cm²', '1.437 cm²'],
    correctIndex: 2,
    correctFeedback: 'Sempurna! Luas bola = 4 × π × r² = 4 × (22/7) × 49 = 4 × 154 = 616 cm².',
    wrongConceptExplanation:
      'Angka 154 cm² baru merupakan luas 1 lingkaran besar. Luas seluruh kulit bola setara dengan 4 buah lingkaran berjari-jari sama.',
    hint: 'Hitung luas satu lingkaran (22/7 × 7 × 7 = 154), lalu kalikan 4 sesuai rumus 4πr².',
  },
  {
    id: 'q8',
    topicId: 'kekongruenan',
    subtopic: 'Bangun Datar Kongruen',
    diagramType: 'trapezoid-congruent',
    question:
      'Dua bangun datar dikatakan kongruen apabila keduanya memenuhi syarat...',
    options: [
      'Bentuknya sama, meskipun ukurannya diperbesar 2 kali',
      'Luasnya sama, meskipun bentuknya berbeda (misal persegi dan segitiga)',
      'Bentuk sama dan ukuran sisi-sudut bersesuaian sama persis',
      'Sudut-sudutnya sama besar saja tanpa memperhatikan panjang sisi',
    ],
    correctIndex: 2,
    correctFeedback: 'Tepat! Kekongruenan menuntut bentuk DAN ukuran sama persis sehingga saling menutupi jika ditumpuk.',
    wrongConceptExplanation:
      'Bentuk sama tapi ukuran berbeda disebut sebangun (~), bukan kongruen (≅). Luas sama juga belum menjamin bentuknya sama.',
    hint: 'Pikirkan dua ubin keramik dari cetakan yang sama persis: apa yang harus sama antara keduanya?',
  },
  {
    id: 'q9',
    topicId: 'kekongruenan',
    subtopic: 'Syarat Segitiga (SSS, SAS, ASA, AAS)',
    diagramType: 'triangle-sas',
    question:
      'Pada ΔABC dan ΔPQR diketahui AB = PQ, ∠B = ∠Q, dan BC = QR. Kriteria apakah yang membuktikan ΔABC ≅ ΔPQR?',
    options: ['SSS (Sisi-Sisi-Sisi)', 'SAS (Sisi-Sudut-Sisi)', 'ASA (Sudut-Sisi-Sudut)', 'AAA (Sudut-Sudut-Sudut)'],
    correctIndex: 1,
    correctFeedback: 'Betul! Sudut B diapit oleh sisi AB dan BC, persis seperti sudut Q diapit sisi PQ dan QR (Sisi-Sudut-Sisi / SAS).',
    wrongConceptExplanation:
      'Perhatikan elemen yang diketahui: ada dua pasangan sisi (AB=PQ dan BC=QR) serta satu sudut yang berada tepat di antara kedua sisi tersebut.',
    hint: 'Urutkan unsur yang diketahui dari titik A → B → C: Sisi AB, Sudut B, lalu Sisi BC.',
  },
  {
    id: 'q10',
    topicId: 'kekongruenan',
    subtopic: 'Syarat Segitiga (SSS, SAS, ASA, AAS)',
    diagramType: 'triangle-sss',
    question:
      'Manakah kombinasi informasi berikut yang TIDAK cukup untuk membuktikan bahwa dua segitiga pasti kongruen?',
    options: [
      'Ketiga pasang sisi sama panjang (SSS)',
      'Dua pasang sudut dan sisi di antaranya sama (ASA)',
      'Ketiga pasang sudutnya sama besar (AAA)',
      'Dua pasang sisi dan sudut apitnya sama (SAS)',
    ],
    correctIndex: 2,
    correctFeedback: 'Analisis yang tajam! AAA hanya menjamin kedua segitiga sebangun (ukurannya bisa diperbesar atau diperkecil).',
    wrongConceptExplanation:
      'Contoh mudah: segitiga sama sisi bersisi 3 cm dan bersisi 10 cm sama-sama punya sudut 60°-60°-60°, tetapi ukurannya jelas tidak kongruen!',
    hint: 'Cari kriteria yang sama sekali tidak menyebutkan ukuran panjang sisi.',
  },
  {
    id: 'q11',
    topicId: 'kekongruenan',
    subtopic: 'Bangun Datar Kongruen',
    diagramType: 'triangle-sas',
    question:
      'Diketahui ΔKLM ≅ ΔXYZ. Jika ∠K = 40°, ∠L = 85°, dan panjang KM = 12 cm, berapakah besar ∠Z?',
    options: ['40°', '85°', '55°', '125°'],
    correctIndex: 2,
    correctFeedback: 'Cerdas! Titik M berkorespondensi dengan Z. Karena ∠M = 180° - (40° + 85°) = 55°, maka ∠Z = 55°.',
    wrongConceptExplanation:
      'Hati-hati pada korespondensi huruf! K↔X, L↔Y, dan M↔Z. Jadi ∠Z sama dengan ∠M, bukan ∠K ataupun ∠L.',
    hint: 'Hitung dulu sudut ketiga ∠M pada ΔKLM menggunakan jumlah sudut segitiga 180°, lalu samakan dengan ∠Z.',
  },
  {
    id: 'q12',
    topicId: 'bangun-ruang',
    subtopic: 'Kubus & Balok',
    diagramType: 'kubus',
    question:
      'Jika luas seluruh permukaan sebuah kubus adalah 150 cm², berapakah panjang rusuk kubus tersebut?',
    options: ['5 cm', '6 cm', '25 cm', '15 cm'],
    correctIndex: 0,
    correctFeedback: 'Brilian! 6 × s² = 150 ⇒ s² = 25 ⇒ s = 5 cm.',
    wrongConceptExplanation:
      'Ingat 25 masih merupakan luas satu sisi (s²), bukan panjang rusuk (s). Kamu perlu menarik akar kuadrat dari 25.',
    hint: 'Bagi luas permukaan (150) dengan 6 sisi terlebih dahulu untuk mendapat luas satu persegi, lalu akar kuadratkan.',
  },
];

const CURRENT_TOPIC_IDS = new Set(TOPICS.map((topic) => topic.id));
export const LESSONS: LessonModule[] = [
  ...LEGACY_LESSONS.filter((lesson) => CURRENT_TOPIC_IDS.has(lesson.topicId)),
  ...NEW_LESSONS,
];
export const WORKED_EXAMPLES: WorkedExample[] = [
  ...LEGACY_WORKED_EXAMPLES.filter((example) => CURRENT_TOPIC_IDS.has(example.topicId)),
  ...NEW_WORKED_EXAMPLES,
];
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  ...LEGACY_QUIZ_QUESTIONS.filter((question) => CURRENT_TOPIC_IDS.has(question.topicId)),
  ...NEW_QUIZ_QUESTIONS,
];

export const BADGES: BadgeDef[] = [
  {
    id: 'first-step',
    title: 'First Step',
    description: 'Menyelesaikan materi pembelajaran pertama di Matika Saku.',
    requirement: 'Selesaikan 1 modul materi',
    accent: 'cyan',
  },
  {
    id: 'math-explorer',
    title: 'Math Explorer',
    description: 'Mempelajari beberapa materi Matika Saku sampai tuntas.',
    requirement: 'Selesaikan materi di 2 topik berbeda',
    accent: 'purple',
  },
  {
    id: 'problem-solver',
    title: 'Problem Solver',
    description: 'Menjawab minimal 10 soal latihan interaktif secara keseluruhan.',
    requirement: 'Kerjakan total 10 soal latihan',
    accent: 'navy',
  },
  {
    id: 'perfect-score',
    title: 'Perfect Score',
    description: 'Meraih nilai sempurna 100 dalam satu sesi latihan soal.',
    requirement: 'Raih nilai 100 pada latihan',
    accent: 'amber',
  },
  {
    id: 'spatial-architect',
    title: 'Spatial Architect',
    description: 'Menggunakan fitur visual interaktif untuk mengeksplorasi konsep matematika.',
    requirement: 'Jelajahi fitur Visual',
    accent: 'cyan',
  },
];

export function computeLevel(xp: number): { level: number; currentLevelXp: number; nextLevelXp: number; title: string } {
  const level = Math.floor(xp / 150) + 1;
  const currentLevelXp = xp % 150;
  const nextLevelXp = 150;
  const titles = [
    'Penjelajah Dasar',
    'Analis Geometri',
    'Arsitek Ruang',
    'Master Kongruensi',
    'Cendekia Matika',
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  return { level, currentLevelXp, nextLevelXp, title };
}
