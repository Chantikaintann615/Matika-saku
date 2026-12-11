export function generateStructuredDemoReply(
  prompt: string,
  difficulty: 'dasar' | 'standar' | 'tantangan',
  studentName: string
): string {
  const lower = prompt.toLowerCase();

  const levelTone =
    difficulty === 'dasar'
      ? 'Penjelasan Sederhana'
      : difficulty === 'tantangan'
      ? 'Analisis Mendalam (HOTS)'
      : 'Standar SMA';

  if (difficulty === 'dasar') {
    if (lower.includes('kubus')) {
      return `[Mode Simulasi Demo · ${levelTone}]\nVolume kubus dihitung dengan **V = s³**. Jika rusuknya 8 cm, volumenya **8 × 8 × 8 = 512 cm³**.`;
    }
    if (lower.includes('prisma') || lower.includes('limas')) {
      return `[Mode Simulasi Demo · ${levelTone}]\n**Prisma** memiliki dua alas yang sama bentuk dan ukuran. **Limas** memiliki satu alas dan sisi-sisi yang bertemu di satu puncak.`;
    }
    if (lower.includes('kongruen') || lower.includes('kekongruenan')) {
      return `[Mode Simulasi Demo · ${levelTone}]\nDua bangun **kongruen** memiliki bentuk dan ukuran yang sama. Sisi dan sudut yang bersesuaian juga sama.`;
    }
    if (lower.includes('sebangun') || lower.includes('kesebangunan')) {
      return `[Mode Simulasi Demo · ${levelTone}]\nDua bangun **sebangun** memiliki bentuk yang sama. Sudut bersesuaian sama besar, sedangkan sisi bersesuaian memiliki perbandingan tetap.`;
    }
    if (lower.includes('spldv') || lower.includes('persamaan linear')) {
      return `[Mode Simulasi Demo · ${levelTone}]\n**SPLDV** adalah dua persamaan dengan dua variabel. Jawabannya berupa pasangan nilai yang memenuhi kedua persamaan.`;
    }
    if (lower.includes('pertidaksamaan') || lower.includes('ptldv')) {
      return `[Mode Simulasi Demo · ${levelTone}]\n**PtLDV** memakai tanda <, >, ≤, atau ≥. Grafiknya menunjukkan daerah yang memenuhi pertidaksamaan.`;
    }
    return `[Mode Simulasi Demo · ${levelTone}]\n${studentName}, tuliskan informasi yang diketahui, pilih konsep yang sesuai, lalu kerjakan satu langkah demi satu langkah. Jika kamu kirim soalnya, aku bantu jelaskan lebih tepat.`;
  }

  if (lower.includes('volume kubus') || lower.includes('kubus')) {
    return `[Mode Simulasi Demo · ${levelTone}]
Halo ${studentName}! Yuk kita pahami **Volume Kubus** bersama.

1. **Konsep Dasar**: Bayangkan kubus sebagai tumpukan kotak persegi. Alasnya berbentuk persegi berukuran s × s.
2. **Rumus**: V = s × s × s = s³.
3. **Contoh Singkat**: Jika rusuk s = 8 cm, maka luas alasnya 8 × 8 = 64 cm², lalu ditumpuk setinggi 8 cm sehingga V = 64 × 8 = **512 cm³**.
${
  difficulty === 'tantangan'
    ? '\n4. **Tantangan Ekstra**: Jika panjang rusuk diperbesar 2 kali lipat, volumenya menjadi 2³ = 8 kali lebih besar!'
    : ''
}`;
  }

  if (lower.includes('prisma') || lower.includes('limas')) {
    return `[Mode Simulasi Demo · ${levelTone}]
Pertanyaan bagus, ${studentName}! Ini perbedaan utama **Prisma** dan **Limas**:

1. **Atap vs Puncak**: Prisma punya alas dan tutup yang **sejajar dan kongruen**, sedangkan limas mengerucut ke **satu titik puncak (apex)**.
2. **Bentuk Sisi Tegak**: Sisi tegak prisma berbentuk **persegi panjang** (atau jajar genjang), sedangkan sisi tegak limas selalu berbentuk **segitiga**.
3. **Rumus Volume**:
   • V_prisma = Luas Alas × tinggi
   • V_limas = ⅓ × Luas Alas × tinggi
   Faktor **⅓** muncul karena tepat 3 limas identik mengisi penuh 1 prisma dengan alas & tinggi yang sama!`;
  }

  if (lower.includes('kongruen') || lower.includes('kekongruenan') || lower.includes('segitiga')) {
    return `[Mode Simulasi Demo · ${levelTone}]
Siap, ${studentName}! Mari ringkas **Kekongruenan (≅)** supaya mudah diingat:

1. **Arti Kongruen**: Bentuk dan ukuran **sama persis**. Bila salah satu bangun digeser, diputar, atau dicerminkan, ia akan menumpuk tepat menutupi bangun lainnya.
2. **4 Syarat Segitiga Kongruen**:
   • **SSS**: Ketiga sisi sama panjang.
   • **SAS**: Dua sisi dan sudut yang diapit sama besar.
   • **ASA**: Dua sudut dan sisi di antaranya sama.
   • **AAS**: Dua sudut dan satu sisi bukan apit sama.
3. **Penting**: **AAA** hanya membuktikan *sebangun*, belum tentu *kongruen*!`;
  }

  if (lower.includes('contoh soal') || lower.includes('soal')) {
    return `[Mode Simulasi Demo · ${levelTone}]
Coba kerjakan contoh latihan cepat ini ya, ${studentName}:

**Soal**: Sebuah kerucut memiliki jari-jari r = 5 cm dan tinggi tegak t = 12 cm. Berapakah panjang garis pelukis (s) dan volumenya? (Gunakan π = 3,14)

**Petunjuk Bertahap**:
1. Cari garis pelukis dengan Pythagoras: s = √(5² + 12²) = √(25 + 144) = **13 cm**.
2. Hitung volume: V = ⅓ × π × r² × t = ⅓ × 3,14 × 25 × 12 = 3,14 × 100 = **314 cm³**.

Mau coba soal kekongruenan atau soal bangun ruang lainnya?`;
  }

  return `[Mode Simulasi Demo · ${levelTone}]
Terima kasih sudah bertanya, ${studentName}! Aku mencatat pertanyaanmu: *"${prompt}"*.

Berikut panduan bertahap untuk memahami materi terkait:
1. **Identifikasi Unsur Diketahui**: Tuliskan seluruh ukuran panjang, jari-jari, tinggi, atau sudut yang disebut pada soal.
2. **Pilih Konsep yang Tepat**:
   • Untuk **Bangun Ruang**, cek apakah bangun beratap sejajar (V = L_alas × t) atau berpuncak lancip (V = ⅓ × L_alas × t).
   • Untuk **Kekongruenan**, pasangkan huruf titik sudut yang bersesuaian terlebih dahulu sebelum membandingkan sisi.
3. **Cek Satuan & Logika**: Pastikan satuan luas (cm²) dan volume (cm³) konsisten.

Catatan: Saat ini respons berjalan dalam **Mode Simulasi Demo** karena koneksi ke layanan Gemini API belum aktif di lingkungan ini.`;
}
