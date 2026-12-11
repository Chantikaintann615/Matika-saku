# Matika Saku

## Database dan akun

Akun dan progres belajar siswa disimpan di MySQL. Siswa tidak dapat mendaftar sendiri; hanya
administrator yang dapat membuat atau menghapus akun dari panel admin. Kata sandi disimpan
sebagai hash di server. Progres disinkronkan saat perangkat terhubung ke server yang sama;
bank soal kustom tetap disimpan di browser perangkat yang digunakan.

## Menjalankan lokal dengan XAMPP

1. Pasang Node.js dan XAMPP, lalu mulai layanan **MySQL** dari XAMPP Control Panel.
2. Buka `http://localhost/phpmyadmin`, pilih tab **SQL**, lalu jalankan:

   ```sql
   CREATE DATABASE IF NOT EXISTS matika_saku
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   ```

3. Di PowerShell, salin `.env.example` menjadi `.env`:

   ```powershell
   Copy-Item .env.example .env
   ```

   Pastikan pengaturan `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, dan `DB_NAME`
   sesuai dengan XAMPP. Ganti `ADMIN_PASSWORD` dengan kata sandi admin unik (minimal
   12 karakter). Buat `SESSION_SECRET` acak dengan perintah:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Salin hasilnya ke `SESSION_SECRET` di `.env`. Jangan membagikan atau mengunggah `.env`.
   Akun admin dibuat otomatis saat server pertama kali tersambung; simpan kata sandinya.
   Tabel akun dan sesi dibuat otomatis oleh server.

4. Pasang paket dan jalankan aplikasi:

   ```powershell
   npm.cmd install
   npm.cmd run dev
   ```

   Buka alamat Vite yang ditampilkan di terminal. Login admin memakai `ADMIN_USERNAME` dan
   `ADMIN_PASSWORD` dari `.env`. Setelah masuk, pilih **Tambah Siswa**. Username siswa dibuat
   dari bagian email sebelum `@`; berikan username/email dan kata sandi awal kepada siswa.

`npm.cmd` digunakan di PowerShell Windows apabila kebijakan sistem memblokir perintah `npm`.
Untuk build produksi, jalankan `npm.cmd run build`, kemudian `npm.cmd start`.

## Mengaktifkan tutor Gemini

1. Buat atau salin API key dari [Google AI Studio](https://aistudio.google.com/apikey).
2. Simpan key hanya di `GEMINI_API_KEY` dalam `.env` (jangan gunakan variabel `VITE_`).
   Backend menggunakan Gemini Developer API melalui `@google/genai`; key tidak dikirim ke browser.
3. Gunakan model yang tersedia di akun Google AI Studio. Contoh:
   `GEMINI_MODEL=gemini-3.5-flash-lite`. Jika konfigurasi lama masih memakai
   `gemini-2.5-flash`, server otomatis mengalihkannya ke model pengganti ini.
   Jika mengubah `.env`, hentikan lalu jalankan ulang `npm.cmd run dev`.
4. Masuk ke aplikasi dan kirim pertanyaan pada halaman Tanya Saku. Jika gagal, pesan Gemini
   sekarang ditampilkan apa adanya untuk membantu mengecek key, model, kuota, atau koneksi.

Konfigurasi di atas hanya untuk uji coba di komputer ini; siswa dari perangkat lain belum bisa
mengakses aplikasi melalui internet. Untuk penggunaan jarak jauh, backend dan MySQL perlu
ditempatkan pada hosting yang aman.
