(function () {
  "use strict";

  const STORE = {
    users: "matika_saku_users_v1",
    active: "matika_saku_active_user_v1",
    progress: "matika_saku_progress_v1_",
    customQuestions: "matika_saku_custom_questions_v1"
  };
  const TOPICS = [
    { id: "bangun-ruang", title: "Bangun Ruang", subtitle: "Geometri Tiga Dimensi · Sisi Datar & Sisi Lengkung", duration: "45 menit", description: "Pelajari unsur rusuk, titik sudut, jaring-jaring, luas permukaan, dan volume kubus, balok, prisma, limas, tabung, kerucut, hingga bola." },
    { id: "kekongruenan", title: "Kekongruenan", subtitle: "Geometri Bidang · Transformasi & Pembuktian Segitiga", duration: "35 menit", description: "Pahami kesamaan bentuk dan ukuran, korespondensi sisi dan sudut, serta syarat kekongruenan segitiga." }
  ];
  const LESSONS = [
    { id: "br-kubus-balok", topic: "bangun-ruang", order: 1, title: "Kubus dan Balok", duration: 15, subtitle: "Rusuk, diagonal ruang, luas permukaan, dan volume", formula: "Kubus: V = s³ · L = 6s²  |  Balok: V = p × l × t · L = 2(pl + pt + lt)", body: "Kubus memiliki enam bidang persegi kongruen, 12 rusuk sama panjang, dan 8 titik sudut. Balok memiliki tiga pasang sisi berhadapan yang kongruen dengan panjang, lebar, dan tinggi yang dapat berbeda.", objective: "Mengidentifikasi unsur sisi, rusuk, dan titik sudut serta menghitung luas permukaan dan volume kubus dan balok.", visual: "▣", solid: "kubus" },
    { id: "br-prisma-limas", topic: "bangun-ruang", order: 2, title: "Prisma dan Limas", duration: 15, subtitle: "Perbedaan alas sejajar dan bangun berpuncak", formula: "V prisma = L_alas × t  |  V limas = ⅓ × L_alas × t", body: "Prisma memiliki alas dan tutup kongruen serta sejajar. Pada limas, sisi-sisi tegak berbentuk segitiga dan bertemu pada satu titik puncak. Tiga limas kongruen dengan alas dan tinggi yang sama mengisi satu prisma.", objective: "Membedakan prisma dan limas serta menggunakan rumus volume dan luas permukaannya.", visual: "△", solid: "limas" },
    { id: "br-lengkung", topic: "bangun-ruang", order: 3, title: "Tabung, Kerucut, dan Bola", duration: 15, subtitle: "Bangun ruang sisi lengkung dan garis pelukis", formula: "V tabung = πr²t  |  V kerucut = ⅓πr²t  |  V bola = ⁴⁄₃πr³", body: "Selimut tabung dibuka menjadi persegi panjang. Pada kerucut, jari-jari dan tinggi membentuk segitiga siku-siku dengan garis pelukis. Luas kulit bola berjari-jari r adalah 4πr².", objective: "Menghitung volume dan luas permukaan tabung, kerucut, dan bola serta memahami garis pelukis.", visual: "◉", solid: "tabung" },
    { id: "kk-konsep", topic: "kekongruenan", order: 1, title: "Konsep Kekongruenan Bangun Datar", duration: 15, subtitle: "Bentuk identik, ukuran sama, dan korespondensi sisi-sudut", formula: "ABCD ≅ PQRS ⇔ sisi bersesuaian sama panjang & sudut bersesuaian sama besar", body: "Dua bangun kongruen memiliki bentuk dan ukuran yang sama. Bangun tetap kongruen setelah digeser, diputar, atau dicerminkan. Urutan penamaan titik menunjukkan korespondensi setiap sisi dan sudut.", objective: "Membedakan kongruen dengan sebangun dan menentukan pasangan sisi serta sudut yang bersesuaian.", visual: "◇", solid: null },
    { id: "kk-segitiga", topic: "kekongruenan", order: 2, title: "Syarat Kekongruenan Segitiga", duration: 20, subtitle: "Pembuktian dengan SSS, SAS, ASA, atau AAS", formula: "SSS · SAS · ASA · AAS  |  AAA hanya menjamin kesebangunan", body: "Kekongruenan segitiga dapat dibuktikan dengan tiga sisi bersesuaian, dua sisi dan sudut apit, atau dua sudut dan satu sisi bersesuaian. AAA tidak cukup karena segitiga dapat sebangun dengan ukuran berbeda.", objective: "Menerapkan kriteria SSS, SAS, ASA, AAS dan memahami mengapa AAA bukan syarat kongruen.", visual: "△", solid: null }
  ];
  const EXAMPLES = [
    { id: "ex-kubus-8", topic: "bangun-ruang", subtopic: "Kubus", title: "Volume Kubus Rusuk 8 cm", question: "Hitung volume kubus dengan panjang rusuk 8 cm.", visual: "▣", steps: [
      ["Diketahui", "Kubus memiliki rusuk yang sama panjang.", "s = 8 cm"],
      ["Ditanyakan", "Tentukan kapasitas ruang di dalam kubus.", "V = ... cm³"],
      ["Rumus", "Volume kubus adalah panjang rusuk pangkat tiga.", "V = s³"],
      ["Substitusi", "Masukkan panjang rusuk ke dalam rumus.", "V = 8 × 8 × 8"],
      ["Perhitungan", "Hitung perkalian berulang.", "V = 64 × 8 = 512"],
      ["Jawaban", "Jadi, volume kubus tersebut adalah 512 cm³.", "V = 512 cm³"]
    ] },
    { id: "ex-tabung-air", topic: "bangun-ruang", subtopic: "Tabung", title: "Volume Tabung", question: "Sebuah tabung berjari-jari 7 cm dan tinggi 10 cm. Hitung volumenya! (π = 22/7)", visual: "◉", steps: [
      ["Diketahui", "Jari-jari dan tinggi tabung diketahui.", "r = 7 cm, t = 10 cm, π = 22/7"],
      ["Ditanyakan", "Volume total tabung.", "V = ... cm³"],
      ["Rumus", "Volume tabung adalah luas alas lingkaran dikali tinggi.", "V = π × r² × t"],
      ["Substitusi", "Masukkan nilai r, t, dan π.", "V = (22/7) × 7² × 10"],
      ["Perhitungan", "Sederhanakan faktor 7 terlebih dahulu.", "V = 22 × 7 × 10 = 1.540"],
      ["Jawaban", "Volume tabung adalah 1.540 cm³.", "V = 1.540 cm³"]
    ] },
    { id: "ex-kongruen-segitiga", topic: "kekongruenan", subtopic: "Segitiga", title: "Menguji Kongruensi Segitiga", question: "Dua sisi dan sudut apit pada dua segitiga sama. Apakah keduanya kongruen?", visual: "△", steps: [
      ["Diketahui", "Dua pasang sisi dan sudut yang diapit bersesuaian sama.", "AB = DE, ∠B = ∠E, BC = EF"],
      ["Kriteria", "Periksa kombinasi sisi-sudut yang diketahui.", "Sisi – Sudut apit – Sisi"],
      ["Kesimpulan", "Kriteria SAS menjamin bentuk dan ukuran kedua segitiga sama.", "ΔABC ≅ ΔDEF"]
    ] }
  ];
  const QUESTIONS = [
    { id: "q1", topic: "bangun-ruang", subtopic: "Kubus & Balok", q: "Sebuah kubus memiliki panjang rusuk 8 cm. Berapakah volumenya?", options: ["64 cm³", "384 cm³", "512 cm³", "256 cm³"], answer: 2, good: "Tepat! Volume kubus adalah 8³ = 512 cm³.", hint: "Luas alas 8 × 8 perlu dikalikan tinggi 8 lagi." },
    { id: "q2", topic: "bangun-ruang", subtopic: "Kubus & Balok", q: "Balok berukuran 10 cm × 6 cm × 5 cm. Berapakah luas permukaannya?", options: ["300 cm²", "280 cm²", "140 cm²", "220 cm²"], answer: 1, good: "Benar! 2 × (60 + 50 + 30) = 280 cm².", hint: "Hitung 2(pl + pt + lt)." },
    { id: "q3", topic: "bangun-ruang", subtopic: "Prisma & Limas", q: "Volume prisma 360 cm³. Limas dengan luas alas dan tinggi sama memiliki volume ...", options: ["180 cm³", "120 cm³", "90 cm³", "240 cm³"], answer: 1, good: "Hebat! Volume limas adalah sepertiga volume prisma: 120 cm³.", hint: "Gunakan V limas = ⅓ × V prisma." },
    { id: "q4", topic: "bangun-ruang", subtopic: "Prisma & Limas", q: "Berapa rusuk dan titik sudut pada prisma segitiga?", options: ["9 rusuk dan 6 titik sudut", "6 rusuk dan 5 titik sudut", "12 rusuk dan 8 titik sudut", "8 rusuk dan 5 titik sudut"], answer: 0, good: "Cermat! Prisma segitiga memiliki 9 rusuk dan 6 titik sudut.", hint: "Ada 3 rusuk alas, 3 rusuk tutup, dan 3 rusuk tegak." },
    { id: "q5", topic: "bangun-ruang", subtopic: "Tabung, Kerucut & Bola", q: "Kerucut berjari-jari 6 cm dan tinggi 8 cm. Berapa panjang garis pelukisnya?", options: ["14 cm", "10 cm", "12 cm", "48 cm"], answer: 1, good: "Mantap! √(6² + 8²) = 10 cm.", hint: "Gunakan Pythagoras: s = √(r² + t²)." },
    { id: "q6", topic: "bangun-ruang", subtopic: "Tabung, Kerucut & Bola", q: "Jika selimut tabung dibuka mendatar, bangun datar apakah yang terbentuk?", options: ["Segitiga sama kaki", "Trapesium", "Persegi panjang", "Jajar genjang"], answer: 2, good: "Benar! Selimut tabung terbuka menjadi persegi panjang.", hint: "Bayangkan label kaleng dilepas lalu diratakan." },
    { id: "q7", topic: "kekongruenan", subtopic: "Segitiga", q: "Syarat SAS menyatakan dua segitiga kongruen jika ...", options: ["Tiga sudutnya sama", "Dua sisi dan sudut apitnya sama", "Dua sudut saja sama", "Satu sisi saja sama"], answer: 1, good: "Tepat! Sudut yang diketahui harus diapit oleh dua sisi tersebut.", hint: "SAS adalah Side-Angle-Side." },
    { id: "q8", topic: "kekongruenan", subtopic: "Segitiga", q: "Mengapa kriteria AAA tidak cukup untuk membuktikan kongruensi?", options: ["Sudut tidak dapat diukur", "Segitiga bisa berbeda ukuran tetapi sebangun", "Sisi selalu berbeda", "AAA hanya berlaku untuk persegi"], answer: 1, good: "Benar. AAA menjamin sebangun, bukan ukuran yang sama.", hint: "Segitiga dapat diperbesar tanpa mengubah sudut." }
  ];
  const BADGES = [
    ["first-step", "First Step", "Selesaikan modul pertamamu", "📘"],
    ["math-explorer", "Math Explorer", "Belajar dari dua topik", "🧭"],
    ["problem-solver", "Problem Solver", "Jawab 10 soal latihan", "🧠"],
    ["perfect-score", "Perfect Score", "Raih nilai sempurna", "🏆"],
    ["spatial-architect", "Spatial Architect", "Jelajahi 4 bangun ruang", "📐"]
  ];
  const SOLIDS = {
    kubus: ["Kubus", "s", 8], balok: ["Balok", "p, l, t", 10], prisma: ["Prisma Segitiga", "L alas, t", 9],
    limas: ["Limas Segiempat", "s, t", 8], tabung: ["Tabung", "r, t", 7], kerucut: ["Kerucut", "r, t", 6], bola: ["Bola", "r", 7]
  };
  const DEMO_USERS = [
    { id: "admin-master", name: "Admin Matika Saku", username: "admin", email: "admin@matikasaku.sch.id", kelas: "Administrator Sistem", passwordHash: "admin123", role: "admin", isDemo: true },
    { id: "demo-bima", name: "Bima Pratama", username: "bima.pratama", email: "bima.pratama@sma.sch.id", kelas: "XII IPA 2", passwordHash: "matika123", role: "student", isDemo: true },
    { id: "seed-nadia", name: "Nadia Kusuma", username: "nadia.kusuma", email: "nadia.kusuma@sma.sch.id", kelas: "XII IPA 1", passwordHash: "siswa123", role: "student", isDemo: true },
    { id: "seed-rafi", name: "Rafi Ahmad", username: "rafi.ahmad", email: "rafi.ahmad@sma.sch.id", kelas: "XI IPA 1", passwordHash: "siswa123", role: "student", isDemo: true }
  ];
  let memoryStore = {};
  const state = { user: null, progress: null, page: "home", authMode: "login", toast: "", topic: "bangun-ruang", lesson: "br-kubus-balok", example: EXAMPLES[0].id, revealed: 1, solid: "kubus", quiz: { stage: "setup", topic: "campuran", count: 5, timer: true, questions: [], index: 0, answers: {}, checked: false, started: 0, attempt: null }, chatBusy: false };
  const app = document.getElementById("app");

  function read(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw);
      if (Object.prototype.hasOwnProperty.call(memoryStore, key)) return memoryStore[key];
    } catch (error) {
      console.warn("Penyimpanan browser tidak tersedia; data hanya disimpan selama sesi ini.", error);
    }
    return fallback;
  }
  function write(key, value) {
    memoryStore[key] = value;
    try { window.localStorage.setItem(key, JSON.stringify(value)); }
    catch (error) { console.warn("Perubahan tidak dapat disimpan di penyimpanan browser.", error); }
  }
  function remove(key) {
    delete memoryStore[key];
    try { window.localStorage.removeItem(key); }
    catch (error) { console.warn("Sesi browser tidak dapat dihapus dari penyimpanan.", error); }
  }
  function getUsers() {
    const saved = read(STORE.users, null);
    if (!Array.isArray(saved)) { write(STORE.users, DEMO_USERS); return DEMO_USERS.slice(); }
    let users = saved.slice();
    DEMO_USERS.forEach(function (seed) {
      if (!users.some(function (item) { return item.id === seed.id; })) users.push(seed);
    });
    write(STORE.users, users);
    return users;
  }
  function freshProgress(name) {
    return { xp: 0, streakDays: 0, lastActiveDate: today(), lastActivityDate: null, dailyChallengeDoneDate: null, completedLessonIds: [], exploredSolids3D: [], unlockedBadges: [], quizHistory: [], lastTopicId: "bangun-ruang", lastLessonId: "br-kubus-balok", chatHistory: [{ id: "welcome", role: "assistant", text: "Halo " + name + "! Aku Saku, pendamping belajar matematikamu. Mau belajar apa hari ini?", timestamp: new Date().toISOString() }] };
  }
  function getProgress(user) {
    return read(STORE.progress + user.id, null) || freshProgress(user.name);
  }
  function saveProgress() {
    if (state.user && state.user.role === "student" && state.progress) write(STORE.progress + state.user.id, state.progress);
  }
  function today() { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-"); }
  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }
  function fmt(value) { return new Intl.NumberFormat("id-ID").format(value); }
  function notify(message) { state.toast = message; render(); window.setTimeout(function () { if (state.toast === message) { state.toast = ""; render(); } }, 3200); }
  function level() { return Math.floor((state.progress ? state.progress.xp : 0) / 150) + 1; }
  function avgScore(history) {
    if (!history || history.length === 0) return 0;
    return Math.round(history.reduce(function (sum, item) { return sum + item.score; }, 0) / history.length);
  }
  function lessonsFor(topic) { return LESSONS.filter(function (lesson) { return lesson.topic === topic; }); }
  function progressPct(topic) {
    const list = topic ? lessonsFor(topic) : LESSONS;
    if (!list.length) return 0;
    return Math.round(list.filter(function (lesson) { return state.progress.completedLessonIds.includes(lesson.id); }).length / list.length * 100);
  }
  function countActivity() {
    const p = state.progress;
    const d = today();
    if (p.lastActivityDate !== d) {
      const yesterdayDate = new Date();
      yesterdayDate.setDate(yesterdayDate.getDate() - 1);
      const yesterday = [yesterdayDate.getFullYear(), String(yesterdayDate.getMonth() + 1).padStart(2, "0"), String(yesterdayDate.getDate()).padStart(2, "0")].join("-");
      p.streakDays = p.lastActivityDate === yesterday ? p.streakDays + 1 : 1;
      p.lastActivityDate = d;
    }
    p.lastActiveDate = d;
  }
  function grantBadges() {
    const p = state.progress;
    const completedTopics = new Set(p.completedLessonIds.map(function (id) { const item = LESSONS.find(function (l) { return l.id === id; }); return item && item.topic; }).filter(Boolean));
    const total = p.quizHistory.reduce(function (sum, a) { return sum + a.totalQuestions; }, 0);
    const unlocked = new Set(p.unlockedBadges || []);
    if (p.completedLessonIds.length) unlocked.add("first-step");
    if (completedTopics.size >= 2) unlocked.add("math-explorer");
    if (total >= 10) unlocked.add("problem-solver");
    if (p.quizHistory.some(function (a) { return a.score === 100; })) unlocked.add("perfect-score");
    if (p.exploredSolids3D.length >= 4) unlocked.add("spatial-architect");
    p.unlockedBadges = Array.from(unlocked);
  }
  function progressUpdate(activity) {
    if (activity) countActivity();
    grantBadges();
    saveProgress();
  }
  function nav(page, options) {
    options = options || {};
    state.page = page;
    if (options.topic) { state.topic = options.topic; state.progress.lastTopicId = options.topic; }
    if (options.lesson) { state.lesson = options.lesson; state.progress.lastLessonId = options.lesson; }
    if (options.solid) state.solid = options.solid;
    if (options.example) { state.example = options.example; state.revealed = 1; }
    if (page === "quiz") {
      state.quiz = { stage: "setup", topic: options.topic || "campuran", count: 5, timer: true, questions: [], index: 0, answers: {}, checked: false, started: 0, attempt: null };
    }
    saveProgress();
    window.scrollTo(0, 0);
    render();
  }
  function btn(label, attrs, klass) {
    return '<button class="btn ' + (klass || "btn-outline") + '" ' + (attrs || "") + '>' + label + "</button>";
  }
  function progressBar(pct) { return '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>'; }
  function header() {
    const navItems = [["home", "Beranda"], ["topics", "Materi"], ["visual3d", "Visual 3D"], ["examples", "Contoh Soal"], ["quiz", "Latihan"], ["progress", "Kemajuan"]];
    return '<header class="topbar"><button class="brand" data-page="home"><span class="brand-mark">M</span><span>Matika Saku</span></button><nav class="topnav" aria-label="Navigasi">' +
      navItems.map(function (item) { return '<button class="' + (state.page === item[0] ? "active" : "") + '" data-page="' + item[0] + '">' + item[1] + "</button>"; }).join("") +
      '</nav><div class="top-actions">' + btn("Tanya Saku", 'data-page="ai-chat"', "btn-primary") +
      '<button class="user-chip" data-page="profile" aria-label="Profil">' + escapeHtml(state.user.name.slice(0, 2).toUpperCase()) + "</button></div></header>";
  }
  function mobileNav() {
    const items = [["home", "⌂", "Beranda"], ["topics", "▤", "Materi"], ["quiz", "✓", "Latihan"], ["progress", "↗", "Kemajuan"], ["profile", "●", "Profil"]];
    const selected = ["lesson", "topics", "visual3d"].includes(state.page) ? "topics" : (["examples", "quiz"].includes(state.page) ? "quiz" : (["progress", "report"].includes(state.page) ? "progress" : state.page));
    return '<nav class="mobile-nav no-print" aria-label="Navigasi utama">' + items.map(function (item) { return '<button class="' + (selected === item[0] ? "active" : "") + '" data-page="' + item[0] + '"><span class="nav-icon">' + item[1] + '</span><span>' + item[2] + "</span></button>"; }).join("") + "</nav>";
  }
  function stat(label, value, note) {
    return '<section class="card metric"><div class="small muted">' + label + '</div><div class="value">' + value + '</div><div class="tiny muted">' + note + "</div></section>";
  }
  function renderHome() {
    const p = state.progress;
    const totalQuestions = p.quizHistory.reduce(function (sum, attempt) { return sum + attempt.totalQuestions; }, 0);
    const correct = p.quizHistory.reduce(function (sum, attempt) { return sum + attempt.correctCount; }, 0);
    const dailyDone = p.dailyChallengeDoneDate === today();
    const lastLesson = LESSONS.find(function (lesson) { return lesson.id === p.lastLessonId; }) || LESSONS[0];
    const topic = TOPICS.find(function (item) { return item.id === lastLesson.topic; });
    const tiles = [["topics", "▤", "Pilih Materi"], ["visual3d", "◇", "Visual 3D"], ["examples", "∑", "Contoh Soal"], ["quiz", "✓", "Latihan Soal"], ["ai-chat", "☏", "Tanya Saku"], ["progress", "↗", "Kemajuan"], ["report", "▧", "Laporan"], ["profile", "●", "Profil"]];
    return '<div class="page stack"><section class="hero"><div class="row between wrap"><div class="row"><div class="brand-mark" style="width:52px;height:52px;border-radius:50%;background:#fff;color:#6347f5">' + escapeHtml(state.user.name.slice(0, 2).toUpperCase()) + '</div><div><h1>Hai, ' + escapeHtml(state.user.name) + '</h1><p>' + escapeHtml(state.user.kelas) + ' · Level ' + level() + '</p></div></div><div class="row wrap"><span class="pill" style="color:white;background:#ffffff25">🔥 ' + p.streakDays + ' hari streak</span><span class="pill" style="color:white;background:#ffffff25">✦ ' + fmt(p.xp) + " XP</span></div></div></section>" +
      '<div class="grid four">' + stat("Rata-rata nilai", p.quizHistory.length ? avgScore(p.quizHistory) : "—", p.quizHistory.length + " latihan") + stat("Soal dikerjakan", totalQuestions, correct + " jawaban benar") + stat("Materi selesai", progressPct() + "%", p.completedLessonIds.length + "/" + LESSONS.length + " modul") + stat("Model dijelajahi", p.exploredSolids3D.length + "/7", "bangun ruang") + "</div>" +
      '<section class="grid two"><article class="card pad"><div class="row between"><div><span class="eyebrow">Jalur belajarmu</span><h2 class="display" style="margin:5px 0">Lanjutkan belajar</h2><p class="muted small">' + escapeHtml(topic.title) + " · " + escapeHtml(lastLesson.title) + '</p></div><span class="pill purple">📚 ' + lastLesson.duration + " menit</span></div>" +
      progressBar(progressPct(lastLesson.topic)) + '<p class="small muted" style="margin:10px 0 15px">' + progressPct(lastLesson.topic) + "% selesai pada topik ini</p>" + btn("Buka materi →", 'data-action="open-lesson" data-lesson="' + lastLesson.id + '" data-topic="' + lastLesson.topic + '"', "btn-primary") + "</article>" +
      '<article class="card pad"><span class="eyebrow">Tantangan harian</span><h2 class="display" style="margin:6px 0 10px">Volume Kerucut</h2><p class="small">Kerucut memiliki r = 3 cm dan t = 4 cm. Berapa volumenya? (π = 3,14)</p><div class="actions">' + ["12,56 cm³", "37,68 cm³", "113,04 cm³"].map(function (answer, i) { return btn(answer, 'data-action="daily" data-index="' + i + '"' + (dailyDone ? " disabled" : ""), dailyDone ? "btn-soft" : "btn-outline"); }).join("") + "</div>" + (dailyDone ? '<p class="toast" style="margin:12px 0 0">Tantangan hari ini selesai. Bagus!</p>' : "") + "</article></section>" +
      '<section class="card pad"><div class="row between wrap"><div><span class="eyebrow">Jelajahi aplikasi</span><h2 class="display" style="margin:5px 0 0">Apa yang ingin kamu lakukan?</h2></div></div><div class="grid four" style="margin-top:16px">' + tiles.map(function (tile) { return '<button class="list-item" data-page="' + tile[0] + '" style="justify-content:flex-start;text-align:left"><span class="brand-mark">' + tile[1] + '</span><strong class="small">' + tile[2] + "</strong></button>"; }).join("") + "</div></section></div>";
  }
  function renderTopics() {
    return '<div class="page stack"><section class="hero"><h1>Pemilihan Materi</h1><p>Pilih topik utama untuk menjalani jalur belajar interaktif.</p></section><div class="grid two">' + TOPICS.map(function (topic) {
      const lessons = lessonsFor(topic.id);
      const pct = progressPct(topic.id);
      return '<article class="card topic-card"><div class="topic-cover ' + (topic.id === "kekongruenan" ? "kongruen" : "") + '"><p>' + escapeHtml(topic.subtitle) + '</p><h2>' + escapeHtml(topic.title) + '</h2></div><div class="pad stack" style="gap:14px"><p class="small muted">' + escapeHtml(topic.description) + '</p><div class="row between small"><strong>Estimasi ' + topic.duration + '</strong><span>' + lessons.filter(function (l) { return state.progress.completedLessonIds.includes(l.id); }).length + "/" + lessons.length + " modul selesai</span></div>" + progressBar(pct) + '<div class="list">' + lessons.map(function (lesson) { const done = state.progress.completedLessonIds.includes(lesson.id); return '<button class="list-item lesson-item" data-action="open-lesson" data-topic="' + topic.id + '" data-lesson="' + lesson.id + '"><span class="row"><span class="lesson-number">0' + lesson.order + '</span><span><strong class="small">' + escapeHtml(lesson.title) + '</strong><br><span class="tiny muted">' + lesson.duration + ' menit ' + (done ? "· Selesai ✓" : "") + "</span></span></span><span>→</span></button>"; }).join("") + '</div>' + btn("Mulai / lanjut belajar", 'data-action="open-lesson" data-topic="' + topic.id + '" data-lesson="' + (lessons.find(function (l) { return !state.progress.completedLessonIds.includes(l.id); }) || lessons[0]).id + '"', "btn-primary btn-block") + "</div></article>";
    }).join("") + "</div></div>";
  }
  function renderLesson() {
    const lesson = LESSONS.find(function (item) { return item.id === state.lesson; }) || LESSONS[0];
    const topicLessons = lessonsFor(lesson.topic);
    const done = state.progress.completedLessonIds.includes(lesson.id);
    return '<div class="page stack"><section class="hero"><div class="row between wrap"><div><span class="eyebrow" style="color:#ddd6fe">' + (lesson.topic === "bangun-ruang" ? "BANGUN RUANG" : "KEKONGRUENAN") + " · MODUL 0" + lesson.order + '</span><h1 style="margin-top:8px">' + escapeHtml(lesson.title) + '</h1><p>' + escapeHtml(lesson.subtitle) + '</p></div>' + btn("← Materi", 'data-page="topics"', "btn-white") + "</div></section>" +
      '<div class="grid two"><article class="card pad stack"><div class="shape" aria-hidden="true">' + lesson.visual + '</div><p class="muted">' + escapeHtml(lesson.body) + '</p><div class="formula">' + escapeHtml(lesson.formula) + '</div><div class="note"><strong>Tujuan belajar</strong><br>' + escapeHtml(lesson.objective) + '</div><div class="actions">' + (lesson.solid ? btn("Coba kalkulator visual →", 'data-action="to-solid" data-solid="' + lesson.solid + '"', "btn-soft") : "") + btn("Contoh soal terkait →", 'data-page="examples" data-example="' + (lesson.topic === "kekongruenan" ? "ex-kongruen-segitiga" : "ex-kubus-8") + '"', "btn-outline") + "</div></article>" +
      '<aside class="card pad stack"><div><span class="eyebrow">Modul pembelajaran</span><h2 class="display" style="margin:5px 0">Materi terkait</h2></div><div class="list">' + topicLessons.map(function (item) { return '<button class="list-item lesson-item" data-action="open-lesson" data-topic="' + item.topic + '" data-lesson="' + item.id + '"><span class="row"><span class="lesson-number">0' + item.order + '</span><strong class="small">' + escapeHtml(item.title) + '</strong></span>' + (state.progress.completedLessonIds.includes(item.id) ? '<span class="pill green">✓</span>' : "→") + "</button>"; }).join("") + '</div><div class="note">Selesaikan modul untuk memperoleh 50 XP dan memperbarui progres belajarmu.</div>' + btn(done ? "Modul selesai ✓" : "Tandai modul selesai · +50 XP", 'data-action="complete-lesson" data-lesson="' + lesson.id + '"' + (done ? " disabled" : ""), done ? "btn-soft btn-block" : "btn-primary btn-block") + "</aside></div></div>";
  }
  function renderExamples() {
    const examples = EXAMPLES;
    const example = examples.find(function (item) { return item.id === state.example; }) || examples[0];
    const steps = example.steps.slice(0, state.revealed);
    return '<div class="page stack"><section class="hero"><h1>Contoh Soal Bertahap</h1><p>Pahami alur berpikir dan alasan pemilihan rumus selangkah demi selangkah.</p></section><div class="actions">' + examples.map(function (item) { return btn(item.subtopic + " · " + item.title, 'data-action="select-example" data-example="' + item.id + '"', item.id === example.id ? "btn-primary" : "btn-outline"); }).join("") + '</div><div class="grid two"><article class="card pad stack"><span class="pill purple">' + example.subtopic + '</span><div class="shape">' + example.visual + '</div><h2 class="display">' + escapeHtml(example.question) + '</h2><div class="note">Pahami dahulu informasi yang diketahui, lalu pilih rumus yang tepat.</div>' + btn("Latihan topik ini →", 'data-page="quiz" data-topic="' + example.topic + '"', "btn-soft") + "</article><article class=\"card pad stack\"><div class=\"row between wrap\"><div><h2 class=\"display\" style=\"margin-bottom:4px\">Penyelesaian bertahap</h2><span class=\"tiny muted\">Langkah terbuka: " + steps.length + " dari " + example.steps.length + '</span></div><div class="actions">' + btn("Ulangi", 'data-action="reset-steps"', "btn-outline") + btn("Buka semua", 'data-action="reveal-all"', "btn-outline") + "</div></div>" + steps.map(function (step, index) { return '<article class="list-item" style="display:block"><span class="eyebrow">Langkah ' + (index + 1) + " · " + escapeHtml(step[0]) + '</span><h3 class="display" style="margin:7px 0">' + escapeHtml(step[1]) + '</h3><div class="formula">' + escapeHtml(step[2]) + "</div></article>"; }).join("") + (state.revealed < example.steps.length ? btn("Buka langkah berikutnya →", 'data-action="reveal-step"', "btn-primary btn-block") : '<div class="toast">Semua langkah selesai. Mantap!</div>') + "</article></div></div>";
  }
  function renderSolid() {
    const entries = Object.keys(SOLIDS);
    const name = SOLIDS[state.solid][0];
    const fields = state.solid === "balok" ? [["p", "Panjang", 10], ["l", "Lebar", 6], ["t", "Tinggi", 5]] :
      (["tabung", "kerucut"].includes(state.solid) ? [["r", "Jari-jari", state.solid === "tabung" ? 7 : 6], ["t", "Tinggi", state.solid === "tabung" ? 10 : 8]] :
        (state.solid === "bola" ? [["r", "Jari-jari", 7]] : [["s", "Sisi / alas", state.solid === "prisma" ? 6 : 8], ["t", "Tinggi", state.solid === "prisma" ? 9 : 9]]));
    return '<div class="page stack"><section class="hero"><div class="row between wrap"><div><h1>Lab Visualisasi Bangun Ruang</h1><p>Pilih bangun, ubah ukurannya, dan amati perhitungan volumenya.</p></div>' + btn("← Beranda", 'data-page="home"', "btn-white") + "</div></section><div class=\"grid two\"><section class=\"card pad stack\"><label class=\"field\">Pilih bangun ruang<select class=\"select\" data-change=\"solid\">" + entries.map(function (key) { return '<option value="' + key + '"' + (key === state.solid ? " selected" : "") + ">" + SOLIDS[key][0] + "</option>"; }).join("") + '</select></label><div class="shape" aria-label="' + name + '">' + ({ kubus: "▣", balok: "▰", prisma: "⏢", limas: "△", tabung: "▤", kerucut: "◭", bola: "●" })[state.solid] + '</div><p class="small muted">Ilustrasi skematis ' + name + '. Gunakan ukuran di samping untuk menghitung volume dan luas permukaan.</p></section><section class="card pad stack"><h2 class="display" style="margin-bottom:0">' + name + " · Kalkulator</h2><div class=\"form-grid\">" + fields.map(function (field) { return '<label class="field">' + field[1] + ' (cm)<input class="input solid-dimension" type="number" min="0.1" step="any" data-dim="' + field[0] + '" value="' + field[2] + '"></label>'; }).join("") + '<label class="field wide">Nilai π<select class="select" data-change="pi"><option value="3.14">3,14</option><option value="22/7">22/7</option></select></label></div><div id="solid-results" class="note"></div>' + btn("Catat eksplorasi +10 XP", 'data-action="explore-solid" data-solid="' + state.solid + '"', "btn-primary") + "</section></div></div>";
  }
  function calcSolid() {
    const dims = {};
    document.querySelectorAll(".solid-dimension").forEach(function (input) { dims[input.dataset.dim] = Math.max(0, Number(input.value) || 0); });
    const piSelect = document.querySelector('[data-change="pi"]');
    const pi = piSelect && piSelect.value === "22/7" ? 22 / 7 : 3.14;
    const s = dims.s || 0, r = dims.r || 0, t = dims.t || 0, p = dims.p || 0, l = dims.l || 0;
    let volume = 0, surface = 0;
    if (state.solid === "kubus") { volume = s ** 3; surface = 6 * s ** 2; }
    if (state.solid === "balok") { volume = p * l * t; surface = 2 * (p * l + p * t + l * t); }
    if (state.solid === "prisma") { volume = .5 * s * s * t; surface = s * s + 3 * s * t; }
    if (state.solid === "limas") { volume = s * s * t / 3; surface = s * s + 2 * s * Math.sqrt((s / 2) ** 2 + t ** 2); }
    if (state.solid === "tabung") { volume = pi * r ** 2 * t; surface = 2 * pi * r * (r + t); }
    if (state.solid === "kerucut") { volume = pi * r ** 2 * t / 3; surface = pi * r * (r + Math.sqrt(r ** 2 + t ** 2)); }
    if (state.solid === "bola") { volume = 4 / 3 * pi * r ** 3; surface = 4 * pi * r ** 2; }
    const result = document.getElementById("solid-results");
    if (result) result.innerHTML = "<strong>Volume:</strong> " + fmt(Math.round(volume * 100) / 100) + " cm³<br><strong>Luas permukaan:</strong> " + fmt(Math.round(surface * 100) / 100) + " cm²";
  }
  function renderQuizSetup() {
    const pool = state.quiz.topic === "campuran" ? QUESTIONS : QUESTIONS.filter(function (q) { return q.topic === state.quiz.topic; });
    return '<div class="page stack"><section class="hero"><h1>Latihan Soal Interaktif</h1><p>Pilih topik dan mode pengerjaan. Setiap soal memiliki umpan balik konseptual.</p></section><section class="card pad stack"><label class="field">Cakupan materi<select class="select" data-change="quiz-topic"><option value="campuran"' + (state.quiz.topic === "campuran" ? " selected" : "") + '>Campuran</option><option value="bangun-ruang"' + (state.quiz.topic === "bangun-ruang" ? " selected" : "") + '>Bangun Ruang</option><option value="kekongruenan"' + (state.quiz.topic === "kekongruenan" ? " selected" : "") + '>Kekongruenan</option></select></label><div class="row between wrap"><label class="field">Jumlah soal<select class="select" data-change="quiz-count">' + [4, 5, 8].map(function (n) { return '<option value="' + n + '"' + (state.quiz.count === n ? " selected" : "") + ">" + Math.min(n, pool.length) + " soal</option>"; }).join("") + '</select></label><label class="field">Pengatur waktu<select class="select" data-change="quiz-timer"><option value="on">Aktif</option><option value="off">Nonaktif</option></select></label></div><div class="note">' + pool.length + " soal tersedia. Jawaban dan hasil latihan disimpan di browser ini.</div>" + btn("Mulai latihan →", 'data-action="start-quiz"', "btn-primary") + "</section></div>";
  }
  function renderQuizActive() {
    const quiz = state.quiz;
    const question = quiz.questions[quiz.index];
    const selected = quiz.answers[question.id];
    return '<div class="page stack"><section class="hero"><div class="row between"><div><span class="eyebrow" style="color:#ddd6fe">SOAL ' + (quiz.index + 1) + " DARI " + quiz.questions.length + '</span><h1 style="margin-top:7px">Latihan ' + escapeHtml(question.subtopic) + '</h1></div><span class="pill" style="background:#ffffff25;color:white">' + (quiz.timer ? fmt(Math.floor((Date.now() - quiz.started) / 60000)) + ":" + String(Math.floor((Date.now() - quiz.started) / 1000) % 60).padStart(2, "0") : "Tanpa timer") + "</span></div>" + progressBar(Math.round((quiz.index + 1) / quiz.questions.length * 100)) + "</section>" +
      '<section class="card pad stack"><h2 class="display">' + escapeHtml(question.q) + '</h2><div class="list">' + question.options.map(function (option, index) { let klass = "quiz-option"; if (selected === index) klass += " selected"; if (quiz.checked && index === question.answer) klass += " correct"; if (quiz.checked && index === selected && index !== question.answer) klass += " wrong"; return '<button class="' + klass + '" data-action="quiz-answer" data-index="' + index + '"' + (quiz.checked ? " disabled" : "") + ">" + String.fromCharCode(65 + index) + ". " + escapeHtml(option) + "</button>"; }).join("") + "</div>" +
      (quiz.checked ? '<div class="' + (selected === question.answer ? "toast" : "note") + '">' + (selected === question.answer ? escapeHtml(question.good) : "Belum tepat. Petunjuk: " + escapeHtml(question.hint)) + "</div>" : "") +
      '<div class="row between wrap">' + btn("Keluar latihan", 'data-action="leave-quiz"', "btn-outline") + (quiz.checked ? btn(quiz.index + 1 === quiz.questions.length ? "Lihat hasil →" : "Soal berikutnya →", 'data-action="next-question"', "btn-primary") : btn("Periksa jawaban", 'data-action="check-answer"' + (selected === undefined ? " disabled" : ""), "btn-primary")) + "</div></section></div>";
  }
  function renderQuizResults() {
    const attempt = state.quiz.attempt;
    if (!attempt) return renderQuizSetup();
    return '<div class="page stack"><section class="hero"><span class="eyebrow" style="color:#ddd6fe">HASIL LATIHAN</span><h1 style="margin-top:8px">' + attempt.score + " / 100</h1><p>" + attempt.correctCount + " benar dari " + attempt.totalQuestions + " soal · +" + attempt.xpEarned + " XP</p></section><section class=\"card pad stack\"><h2 class=\"display\">Pembahasan jawaban</h2>" + attempt.answers.map(function (answer, i) { const q = attempt.questions[i]; return '<article class="list-item" style="display:block"><div class="row between"><strong class="small">Soal ' + (i + 1) + " · " + escapeHtml(q.subtopic) + '</strong><span class="pill ' + (answer.isCorrect ? "green" : "amber") + '">' + (answer.isCorrect ? "Benar" : "Perlu diulas") + "</span></div><p class=\"small\" style=\"margin:9px 0\">" + escapeHtml(q.q) + '</p><p class="tiny muted" style="margin:0">Jawaban benar: ' + escapeHtml(q.options[q.answer]) + "</p></article>"; }).join("") + '<div class="actions">' + btn("Coba lagi", 'data-action="restart-quiz"', "btn-primary") + btn("Tanya Saku", 'data-page="ai-chat"', "btn-soft") + btn("Kembali ke beranda", 'data-page="home"', "btn-outline") + "</div></section></div>";
  }
  function renderQuiz() {
    if (state.quiz.stage === "setup") return renderQuizSetup();
    if (state.quiz.stage === "active") return renderQuizActive();
    return renderQuizResults();
  }
  function renderProgress() {
    const p = state.progress;
    const attempts = p.quizHistory;
    const history = attempts.slice(-7);
    const weak = Array.from(new Set(attempts.reduce(function (all, a) { return all.concat(a.weakSubtopics || []); }, [])));
    const badges = BADGES.map(function (badge) { const unlocked = p.unlockedBadges.includes(badge[0]); return '<article class="card badge ' + (unlocked ? "" : "locked") + '"><div class="badge-icon">' + badge[3] + '</div><strong class="small">' + badge[1] + '</strong><p class="tiny muted" style="margin:6px 0 0">' + (unlocked ? "Terbuka" : badge[2]) + "</p></article>"; }).join("");
    const chart = history.length ? '<div class="chart">' + history.map(function (attempt, i) { return '<div class="bar-wrap" title="Nilai ' + attempt.score + '"><div class="bar" style="height:' + Math.max(4, attempt.score) + '%"></div><span class="bar-label">' + (i + 1) + "</span></div>"; }).join("") + "</div>" : '<div class="empty">Belum ada nilai untuk ditampilkan. Mulai latihan soal!</div>';
    return `<div class="page stack">
      <section class="hero"><div class="row between wrap"><div><h1>Kemajuan Belajar</h1><p>Pantau nilai, penguasaan materi, dan pencapaian belajarmu.</p></div>${btn("Buka laporan ↗", 'data-page="report"', "btn-white")}</div></section>
      <div class="grid four">
        ${stat("Rata-rata nilai", attempts.length ? avgScore(attempts) : "—", attempts.length + " latihan")}
        ${stat("Soal dikerjakan", attempts.reduce(function (s, a) { return s + a.totalQuestions; }, 0), "total butir soal")}
        ${stat("Materi selesai", progressPct() + "%", p.completedLessonIds.length + "/" + LESSONS.length + " modul")}
        ${stat("Level & XP", "Lv." + level(), p.xp + " XP · " + p.streakDays + " hari streak")}
      </div>
      <div class="grid two">
        <section class="card pad"><h2 class="display">Grafik perkembangan nilai</h2>${chart}</section>
        <section class="card pad stack">
          <h2 class="display">Progres per topik</h2>
          <div><div class="row between small"><strong>Bangun Ruang</strong><span>${progressPct("bangun-ruang")}%</span></div>${progressBar(progressPct("bangun-ruang"))}</div>
          <div><div class="row between small"><strong>Kekongruenan</strong><span>${progressPct("kekongruenan")}%</span></div>${progressBar(progressPct("kekongruenan"))}</div>
          <hr class="divider"><strong class="small">Perlu dipelajari kembali</strong>
          <p class="small muted">${weak.length ? escapeHtml(weak.join(" · ")) : "Belum ada catatan. Pertahankan!"}</p>
        </section>
      </div>
      <section class="card pad"><h2 class="display">Lencana pencapaian</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">${badges}</div></section>
      <section class="card pad"><h2 class="display">Riwayat latihan</h2>${attempts.length ? '<div class="list">' + attempts.slice().reverse().map(function (a) { return '<div class="list-item"><span><strong class="small">' + (a.topicFilter === "campuran" ? "Latihan Campuran" : "Latihan " + (a.topicFilter === "bangun-ruang" ? "Bangun Ruang" : "Kekongruenan")) + '</strong><br><span class="tiny muted">' + new Date(a.dateIso).toLocaleDateString("id-ID") + " · " + a.correctCount + "/" + a.totalQuestions + " benar</span></span><strong>" + a.score + " · +" + a.xpEarned + " XP</strong></div>"; }).join("") + "</div>" : '<p class="small muted">Belum ada riwayat. ' + btn("Mulai latihan", 'data-page="quiz"', "btn-soft") + "</p>"}</section>
    </div>`;
  }
  function renderChat() {
    const messages = state.progress.chatHistory || [];
    const quick = ["Jelaskan volume kubus.", "Apa perbedaan prisma dan limas?", "Bantu aku memahami kekongruenan.", "Berikan contoh soal."];
    return '<div class="page"><section class="card" style="overflow:hidden"><div class="hero" style="border-radius:0;padding:17px 20px"><div class="row between"><div><span class="eyebrow" style="color:#ddd6fe">TUTOR MATEMATIKA OFFLINE</span><h1 style="font-size:20px;margin:5px 0">Saku · Pendamping Belajar</h1></div>' + btn("Bersihkan", 'data-action="clear-chat"', "btn-white") + "</div></div><div class=\"chat-feed\" id=\"chat-feed\">" + messages.map(function (message) { return '<div class="bubble ' + (message.role === "user" ? "user" : "") + '">' + escapeHtml(message.text) + "</div>"; }).join("") + (state.chatBusy ? '<div class="bubble">Saku sedang menyiapkan penjelasan…</div>' : "") + '</div><div class="pad" style="padding-bottom:10px"><div class="actions">' + quick.map(function (prompt) { return btn(prompt, 'data-action="quick-prompt" data-prompt="' + escapeHtml(prompt) + '"', "btn-outline") + ""; }).join("") + '</div></div><form id="chat-form" class="row" style="padding:0 18px 18px"><input class="input" name="message" placeholder="Tulis pertanyaan matematika…" autocomplete="off" required><button class="btn btn-primary" type="submit"' + (state.chatBusy ? " disabled" : "") + '>Kirim ↑</button></form></section><p class="tiny muted" style="text-align:center;margin:10px">Saku berjalan sepenuhnya di browser; layanan AI eksternal tidak digunakan.</p></div>';
  }
  function demoReply(prompt) {
    const text = prompt.toLowerCase();
    if (text.includes("kubus")) return "Volume kubus dihitung dengan V = s³. Jika panjang rusuknya 8 cm, maka V = 8 × 8 × 8 = 512 cm³. Ingat: luas alas persegi dikalikan tinggi.";
    if (text.includes("prisma") || text.includes("limas")) return "Prisma memiliki alas dan tutup sejajar yang kongruen, dengan V = L_alas × t. Limas memiliki satu puncak dan V = ⅓ × L_alas × t. Faktor ⅓ muncul karena tiga limas dengan alas dan tinggi yang sama mengisi satu prisma.";
    if (text.includes("kongruen") || text.includes("segitiga")) return "Bangun kongruen memiliki bentuk dan ukuran yang sama persis. Syarat kongruen segitiga: SSS, SAS, ASA, dan AAS. AAA hanya membuktikan sebangun, belum tentu kongruen.";
    if (text.includes("contoh") || text.includes("soal")) return "Contoh: kubus dengan rusuk 5 cm memiliki volume V = s³ = 5 × 5 × 5 = 125 cm³. Coba kerjakan langkahnya sendiri, lalu cek kembali satuan volumenya.";
    return "Mari kita uraikan pertanyaanmu: \"" + prompt + "\". Tuliskan informasi yang diketahui, pilih rumus yang sesuai (misalnya V prisma = L_alas × t atau V limas = ⅓ × L_alas × t), lalu substitusikan nilainya. Untuk kekongruenan, cocokkan sisi dan sudut yang bersesuaian.";
  }
  function sendChat(text) {
    const prompt = String(text || "").trim();
    if (!prompt || state.chatBusy) return;
    const messages = state.progress.chatHistory || [];
    messages.push({ id: String(Date.now()), role: "user", text: prompt, timestamp: new Date().toISOString() });
    state.progress.chatHistory = messages;
    progressUpdate(true);
    state.chatBusy = true;
    render();
    window.setTimeout(function () {
      state.progress.chatHistory.push({ id: String(Date.now()) + "-reply", role: "assistant", text: demoReply(prompt), timestamp: new Date().toISOString(), isDemo: true });
      state.chatBusy = false;
      saveProgress();
      render();
      const feed = document.getElementById("chat-feed");
      if (feed) feed.scrollTop = feed.scrollHeight;
    }, 350);
  }
  function renderProfile() {
    return '<div class="page stack"><section class="hero"><h1>Profil Siswa</h1><p>Kelola informasi akun dan lihat ringkasan pembelajaranmu.</p></section><div class="grid two"><section class="card pad stack"><h2 class="display">Informasi profil</h2><form id="profile-form" class="form-grid"><label class="field wide">Nama lengkap<input class="input" name="name" value="' + escapeHtml(state.user.name) + '" required></label><label class="field wide">Kelas<input class="input" name="kelas" value="' + escapeHtml(state.user.kelas) + '" required></label><label class="field wide">Email<input class="input" value="' + escapeHtml(state.user.email) + '" disabled></label><div class="wide">' + btn("Simpan perubahan", "", "btn-primary") + "</div></form></section><section class=\"card pad stack\"><h2 class=\"display\">Ringkasan belajar</h2><div class=\"list-item\"><span class=\"small\">Level</span><strong>" + level() + "</strong></div><div class=\"list-item\"><span class=\"small\">Total XP</span><strong>" + fmt(state.progress.xp) + "</strong></div><div class=\"list-item\"><span class=\"small\">Streak belajar</span><strong>" + state.progress.streakDays + " hari</strong></div><div class=\"actions\">" + btn("Cetak laporan", 'data-page="report"', "btn-soft") + btn("Keluar akun", 'data-action="logout"', "btn-danger") + "</div></section></div></div>";
  }
  function renderReport() {
    return '<div class="page stack"><section class="hero"><div class="row between wrap"><div><h1>Laporan Belajar</h1><p>Ringkasan kemajuan belajar ' + escapeHtml(state.user.name) + ".</p></div>" + btn("Cetak / Simpan PDF", 'data-action="print"', "btn-white") + "</div></section><section class=\"card pad\"><h2 class=\"display\">Ringkasan siswa</h2><div class=\"grid two\"><p><strong>Nama:</strong> " + escapeHtml(state.user.name) + "<br><strong>Kelas:</strong> " + escapeHtml(state.user.kelas) + "</p><p><strong>Level:</strong> " + level() + "<br><strong>XP:</strong> " + fmt(state.progress.xp) + "</p></div></section><section class=\"card pad\"><h2 class=\"display\">Penyelesaian materi</h2>" + LESSONS.map(function (lesson) { const done = state.progress.completedLessonIds.includes(lesson.id); return '<div class="list-item"><span class="small">' + escapeHtml(lesson.title) + '</span><span class="pill ' + (done ? "green" : "") + '">' + (done ? "Selesai" : "Belum selesai") + "</span></div>"; }).join("") + '</section><section class="card pad"><h2 class="display">Riwayat nilai</h2>' + (state.progress.quizHistory.length ? state.progress.quizHistory.map(function (a) { return '<div class="list-item"><span class="small">' + new Date(a.dateIso).toLocaleDateString("id-ID") + '</span><strong>' + a.score + " / 100</strong></div>"; }).join("") : '<p class="small muted">Belum ada latihan yang tersimpan.</p>') + "</section></div>";
  }
  function renderAdmin() {
    const users = getUsers().filter(function (user) { return user.role !== "admin"; });
    return '<div class="app-shell"><header class="topbar"><div class="brand"><span class="brand-mark">M</span>Matika Saku · Admin</div><div class="top-actions">' + btn("Keluar", 'data-action="logout"', "btn-danger") + "</div></header><main class=\"main\"><div class=\"page stack\"><section class=\"hero\"><h1>Dashboard Administrator</h1><p>Mode lokal · data akun tersimpan pada browser ini.</p></section><section class=\"grid four\">" + stat("Jumlah siswa", users.length, "akun terdaftar") + stat("Modul tersedia", LESSONS.length, "materi") + stat("Soal latihan", QUESTIONS.length, "soal bawaan") + stat("Topik", TOPICS.length, "bidang belajar") + "</section><section class=\"card pad\"><h2 class=\"display\">Daftar akun siswa</h2><div class=\"list\">" + users.map(function (user) { return '<div class="list-item"><span><strong class="small">' + escapeHtml(user.name) + '</strong><br><span class="tiny muted">' + escapeHtml(user.email) + " · " + escapeHtml(user.kelas) + "</span></span><span class=\"pill\">" + (user.isDemo ? "Demo" : "Siswa") + "</span></div>"; }).join("") + "</div></section><section class=\"card pad\"><h2 class=\"display\">Akses demo siswa</h2><p class=\"small muted\">Gunakan akun <strong>bima.pratama</strong> dengan kata sandi <strong>matika123</strong> untuk melihat aplikasi sebagai siswa.</p>" + btn("Keluar dari admin", 'data-action="logout"', "btn-outline") + "</section></div></main></div>";
  }
  function renderAuth() {
    const registering = state.authMode === "register";
    return '<div class="auth-wrap"><section class="auth-aside"><div class="brand" style="color:white;margin-bottom:32px"><span class="brand-mark" style="background:white;color:#6347f5">M</span>Matika Saku</div><span class="eyebrow" style="color:#c4b5fd">RUANG BELAJAR MATEMATIKA</span><h1>Geometri jadi lebih mudah dipahami.</h1><p>Belajar bangun ruang dan kekongruenan lewat materi, latihan interaktif, dan pendamping belajar Saku.</p></section><main class="auth-panel"><div class="brand"><span class="brand-mark">M</span>Matika Saku</div><div><h2 class="display" style="margin-bottom:5px">' + (registering ? "Buat akun siswa" : "Selamat datang kembali") + '</h2><p class="small muted">' + (registering ? "Mulai catat perjalanan belajarmu." : "Masuk untuk melanjutkan perjalanan belajarmu.") + '</p></div><form id="auth-form" class="stack" style="gap:13px">' + (registering ? '<label class="field">Nama lengkap<input class="input" name="name" required></label><label class="field">Kelas<input class="input" name="kelas" placeholder="XII IPA 1" required></label>' : "") + '<label class="field">Username<input class="input" name="username" autocomplete="username" required></label>' + (registering ? '<label class="field">Email<input class="input" name="email" type="email" required></label>' : "") + '<label class="field">Kata sandi<input class="input" name="password" type="password" autocomplete="' + (registering ? "new-password" : "current-password") + '" required></label><div id="auth-error" class="tiny" style="color:#b91c1c"></div><button class="btn btn-primary btn-block" type="submit">' + (registering ? "Daftar" : "Masuk") + "</button></form><button class=\"btn btn-outline btn-block\" data-action=\"auth-toggle\">" + (registering ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar") + '</button><div class="auth-help"><strong>Akun demo untuk mencoba</strong><br>Siswa: <code>bima.pratama</code> / <code>matika123</code><br>Admin: <code>admin</code> / <code>admin123</code></div></main></div>';
  }
  function render() {
    if (!state.user) { app.innerHTML = renderAuth(); return; }
    if (state.user.role === "admin") { app.innerHTML = renderAdmin(); return; }
    const pages = { home: renderHome, topics: renderTopics, lesson: renderLesson, examples: renderExamples, visual3d: renderSolid, quiz: renderQuiz, progress: renderProgress, "ai-chat": renderChat, profile: renderProfile, report: renderReport };
    const content = (pages[state.page] || renderHome)();
    app.innerHTML = '<div class="app-shell">' + header() + '<main class="main">' + (state.toast ? '<div class="toast" role="status" style="margin-bottom:15px">' + escapeHtml(state.toast) + "</div>" : "") + content + '</main><footer class="footer">Matika Saku · Aplikasi belajar geometri offline</footer>' + mobileNav() + "</div>";
    if (state.page === "visual3d") calcSolid();
    if (state.page === "ai-chat") {
      const feed = document.getElementById("chat-feed");
      if (feed) feed.scrollTop = feed.scrollHeight;
    }
  }
  function startQuiz() {
    const quiz = state.quiz;
    let pool = quiz.topic === "campuran" ? QUESTIONS.slice() : QUESTIONS.filter(function (q) { return q.topic === quiz.topic; });
    const custom = read(STORE.customQuestions, []);
    if (Array.isArray(custom)) pool = pool.concat(custom.filter(function (q) { return quiz.topic === "campuran" || q.topic === quiz.topic; }));
    pool.sort(function () { return Math.random() - .5; });
    quiz.questions = pool.slice(0, Math.min(quiz.count, pool.length));
    quiz.index = 0; quiz.answers = {}; quiz.checked = false; quiz.started = Date.now(); quiz.stage = "active"; render();
  }
  function finishQuiz() {
    const quiz = state.quiz;
    const answers = quiz.questions.map(function (question) {
      const selected = quiz.answers[question.id];
      return { questionId: question.id, selectedIndex: selected === undefined ? -1 : selected, isCorrect: selected === question.answer };
    });
    const correct = answers.filter(function (answer) { return answer.isCorrect; }).length;
    const score = quiz.questions.length ? Math.round(correct / quiz.questions.length * 100) : 0;
    const weak = Array.from(new Set(answers.filter(function (answer) { return !answer.isCorrect; }).map(function (answer) { const q = quiz.questions.find(function (item) { return item.id === answer.questionId; }); return q && q.subtopic; }).filter(Boolean)));
    const attempt = { id: "attempt-" + Date.now(), dateIso: new Date().toISOString(), topicFilter: quiz.topic, score: score, correctCount: correct, totalQuestions: quiz.questions.length, durationSeconds: Math.floor((Date.now() - quiz.started) / 1000), xpEarned: correct * 20 + (score === 100 ? 40 : 15), answers: answers, questions: quiz.questions.slice(), weakSubtopics: weak };
    state.progress.xp += attempt.xpEarned;
    state.progress.quizHistory.push(attempt);
    progressUpdate(true);
    quiz.attempt = attempt; quiz.stage = "results"; render();
  }
  function handleClick(event) {
    const target = event.target.closest("button");
    if (!target || target.disabled) return;
    const page = target.dataset.page;
    if (page) {
      if (!state.user) return;
      const options = {};
      if (target.dataset.topic) options.topic = target.dataset.topic;
      if (target.dataset.example) options.example = target.dataset.example;
      nav(page, options);
      return;
    }
    const action = target.dataset.action;
    if (!action) return;
    if (action === "auth-toggle") { state.authMode = state.authMode === "login" ? "register" : "login"; render(); }
    if (action === "logout") { remove(STORE.active); state.user = null; state.progress = null; state.page = "home"; state.authMode = "login"; render(); }
    if (action === "open-lesson") { nav("lesson", { topic: target.dataset.topic, lesson: target.dataset.lesson }); }
    if (action === "complete-lesson") {
      const id = target.dataset.lesson;
      if (!state.progress.completedLessonIds.includes(id)) { state.progress.completedLessonIds.push(id); state.progress.xp += 50; state.progress.lastLessonId = id; progressUpdate(true); notify("Modul selesai! +50 XP"); }
    }
    if (action === "daily") {
      if (target.dataset.index === "1") {
        if (state.progress.dailyChallengeDoneDate !== today()) { state.progress.dailyChallengeDoneDate = today(); state.progress.xp += 30; progressUpdate(true); }
        notify("Tepat! V = ⅓ × π × 3² × 4 = 37,68 cm³ · +30 XP");
      } else notify("Belum tepat — ingat rumus kerucut memiliki faktor ⅓ × π × r² × t.");
    }
    if (action === "to-solid") nav("visual3d", { solid: target.dataset.solid });
    if (action === "explore-solid") {
      const solid = target.dataset.solid;
      if (!state.progress.exploredSolids3D.includes(solid)) { state.progress.exploredSolids3D.push(solid); state.progress.xp += 10; progressUpdate(true); notify("Eksplorasi tersimpan · +10 XP"); }
      else notify("Bangun ini sudah tercatat di progresmu.");
    }
    if (action === "select-example") { state.example = target.dataset.example; state.revealed = 1; render(); }
    if (action === "reveal-step") { const example = EXAMPLES.find(function (item) { return item.id === state.example; }); state.revealed = Math.min(example.steps.length, state.revealed + 1); progressUpdate(true); render(); }
    if (action === "reveal-all") { const example = EXAMPLES.find(function (item) { return item.id === state.example; }); state.revealed = example.steps.length; progressUpdate(true); render(); }
    if (action === "reset-steps") { state.revealed = 1; render(); }
    if (action === "start-quiz") startQuiz();
    if (action === "quiz-answer") { if (!state.quiz.checked) { state.quiz.answers[state.quiz.questions[state.quiz.index].id] = Number(target.dataset.index); render(); } }
    if (action === "check-answer") { if (state.quiz.answers[state.quiz.questions[state.quiz.index].id] !== undefined) { state.quiz.checked = true; progressUpdate(true); render(); } }
    if (action === "next-question") {
      if (state.quiz.index + 1 >= state.quiz.questions.length) finishQuiz();
      else { state.quiz.index++; state.quiz.checked = false; render(); }
    }
    if (action === "leave-quiz") { state.quiz.stage = "setup"; render(); }
    if (action === "restart-quiz") { state.quiz.stage = "setup"; render(); }
    if (action === "clear-chat") { state.progress.chatHistory = [{ id: String(Date.now()), role: "assistant", text: "Percakapan dimulai ulang. Konsep apa yang ingin kita bahas?", timestamp: new Date().toISOString() }]; saveProgress(); render(); }
    if (action === "quick-prompt") sendChat(target.dataset.prompt);
    if (action === "print") window.print();
  }
  function handleChange(event) {
    const target = event.target;
    if (target.dataset.change === "solid") { state.solid = target.value; render(); }
    if (target.dataset.change === "quiz-topic") {
      state.quiz.topic = target.value;
      const pool = target.value === "campuran" ? QUESTIONS : QUESTIONS.filter(function (q) { return q.topic === target.value; });
      state.quiz.count = Math.min(5, pool.length);
      render();
    }
    if (target.dataset.change === "quiz-count") { state.quiz.count = Number(target.value); }
    if (target.dataset.change === "quiz-timer") { state.quiz.timer = target.value === "on"; }
    if (target.classList.contains("solid-dimension") || target.dataset.change === "pi") calcSolid();
  }
  function handleSubmit(event) {
    const form = event.target;
    if (form.id === "auth-form") {
      event.preventDefault();
      const data = new FormData(form);
      const users = getUsers();
      const username = String(data.get("username") || "").trim().toLowerCase();
      const password = String(data.get("password") || "");
      const error = document.getElementById("auth-error");
      if (state.authMode === "login") {
        const user = users.find(function (item) { return item.username.toLowerCase() === username && item.passwordHash === password; });
        if (!user) { error.textContent = "Username atau kata sandi tidak sesuai."; return; }
        state.user = user; write(STORE.active, user.id);
        if (user.role === "student") { state.progress = getProgress(user); state.page = "home"; }
        render();
      } else {
        const email = String(data.get("email") || "").trim().toLowerCase();
        if (users.some(function (item) { return item.username.toLowerCase() === username || item.email.toLowerCase() === email; })) { error.textContent = "Username atau email sudah digunakan."; return; }
        const user = { id: "student-" + Date.now(), name: String(data.get("name")).trim(), username: username, email: email, kelas: String(data.get("kelas")).trim(), passwordHash: password, role: "student" };
        users.push(user); write(STORE.users, users);
        state.user = user; state.progress = freshProgress(user.name); write(STORE.progress + user.id, state.progress); write(STORE.active, user.id); state.page = "home"; render();
      }
    }
    if (form.id === "profile-form") {
      event.preventDefault();
      const data = new FormData(form);
      state.user.name = String(data.get("name")).trim();
      state.user.kelas = String(data.get("kelas")).trim();
      const users = getUsers().map(function (user) { return user.id === state.user.id ? state.user : user; });
      write(STORE.users, users); render(); notify("Profil berhasil diperbarui.");
    }
    if (form.id === "chat-form") {
      event.preventDefault();
      const data = new FormData(form);
      sendChat(data.get("message"));
    }
    if (form.id === "admin-add-form") {
      event.preventDefault();
      const data = new FormData(form);
      const users = getUsers();
      const username = String(data.get("username")).trim().toLowerCase();
      const email = String(data.get("email")).trim().toLowerCase();
      if (users.some(function (user) { return user.username.toLowerCase() === username || user.email.toLowerCase() === email; })) { alert("Username atau email sudah digunakan."); return; }
      users.push({ id: "student-" + Date.now(), name: String(data.get("name")).trim(), username: username, email: email, kelas: String(data.get("kelas")).trim(), passwordHash: String(data.get("password")), role: "student" });
      write(STORE.users, users); render();
    }
  }
  app.addEventListener("click", handleClick);
  app.addEventListener("change", handleChange);
  app.addEventListener("input", function (event) { if (event.target.classList.contains("solid-dimension")) calcSolid(); });
  app.addEventListener("submit", handleSubmit);

  const activeId = read(STORE.active, null);
  if (activeId) {
    const activeUser = getUsers().find(function (user) { return user.id === activeId; });
    if (activeUser) {
      state.user = activeUser;
      if (activeUser.role === "student") state.progress = getProgress(activeUser);
    }
  }
  render();
}());
