# Real-Time Object Recognition Web App

## Identitas Proyek

- **Judul Proyek**: Real-Time Object Recognition Web App
- **Mata Kuliah**: Deep Learning
- **Program Studi**: Teknik Informatika
- **Fakultas**: Ilmu Komputer
- **Tahun Akademik**: 2024/2025

### Anggota Tim

| Nama              | NIM       |
|-------------------|-----------|
| Artolito Chandra | 221110767 |
| Bryan Yapiter    | 221110930 |
| Nicholas Tio     | 221111917 |

## Pendahuluan

Proyek ini merupakan implementasi sistem deteksi objek berbasis Deep Learning yang berjalan secara real-time melalui browser web. Sistem memungkinkan pengguna mengidentifikasi berbagai objek di lingkungan sekitar menggunakan kamera perangkat tanpa perlu instalasi aplikasi tambahan.

Proyek ini dikembangkan sebagai kelanjutan dari tugas proyek sebelumnya dan ditingkatkan melalui penambahan fitur unik berupa pengaturan sensitivitas deteksi dan kemampuan unggah gambar statis. Dengan demikian, sistem tidak hanya mampu melakukan deteksi secara langsung dari video, tetapi juga dari gambar yang diunggah pengguna.

## Deskripsi Sistem

Aplikasi ini merupakan sistem object detection real-time berbasis web yang memungkinkan pengguna mengidentifikasi objek di sekitar melalui kamera perangkat (laptop maupun smartphone) langsung di browser.

### Teknologi Utama yang Digunakan

- TensorFlow.js sebagai engine Deep Learning di browser.
- COCO-SSD sebagai model pre-trained untuk deteksi lebih dari 80 kelas objek umum.
- React.js + Vite untuk membangun antarmuka frontend yang cepat dan responsif.
- Node.js + Express sebagai backend (opsional) untuk pemrosesan server-side.

## Tujuan Pengembangan

Tujuan utama pengembangan sistem ini adalah:

1. Mengimplementasikan object detection real-time pada platform web.
2. Menerapkan arsitektur hybrid (client-side dan server-side processing).
3. Menyediakan sistem yang mudah diakses tanpa instalasi.
4. Mengembangkan antarmuka yang edukatif, interaktif, dan responsif.
5. Menunjukkan penerapan nyata teknologi computer vision dalam kehidupan sehari-hari.

## Dataset

Dataset yang digunakan dalam proyek ini adalah Microsoft COCO Dataset, yang terdiri dari lebih dari 330.000 gambar dan mencakup 80+ kelas objek umum seperti manusia, kendaraan, furnitur, hewan, dan benda sehari-hari lainnya.

Model COCO-SSD yang digunakan telah dilatih sebelumnya menggunakan dataset ini dan diintegrasikan langsung ke dalam sistem tanpa proses pelatihan ulang.

## Preprocessing Data

Tahapan preprocessing dilakukan secara otomatis oleh pipeline TensorFlow.js, meliputi:

- Penyesuaian ukuran frame atau gambar input.
- Normalisasi nilai piksel.
- Konversi data input menjadi tensor.
- Penyaringan hasil deteksi berdasarkan nilai confidence threshold (sensitivitas).

Preprocessing ini memungkinkan sistem bekerja secara efisien baik pada stream video maupun gambar statis yang diunggah.

## Arsitektur Model Deep Learning

Model utama yang digunakan adalah COCO-SSD, yang berbasis arsitektur Convolutional Neural Network (CNN) dan menggunakan pendekatan Single Shot Detector untuk mendeteksi banyak objek dalam satu kali inferensi.

Model ini dijalankan menggunakan:

- TensorFlow.js di sisi client (browser).
- @tensorflow/tfjs-node di sisi server (opsional).

Sistem dirancang dengan arsitektur hybrid:

- **Frontend**: React.js + Vite
- **Backend**: Node.js + Express
- **Model**: COCO-SSD

## Fitur Utama Sistem

Sistem memiliki beberapa fitur utama, yaitu:

1. Deteksi objek real-time dengan lebih dari 80 kelas objek.
2. Pemrosesan client-side dan server-side (hybrid mode).
3. Akses kamera melalui browser menggunakan API getUserMedia.
4. Visualisasi bounding box dan confidence score pada setiap objek.
5. Antarmuka responsif dan intuitif untuk desktop dan mobile.
6. Snapshot hasil deteksi.
7. Monitoring FPS.
8. Pengaturan threshold (sensitivitas).
9. Mode deteksi dinamis.
10. Dukungan unggah gambar statis.

## Fitur Unik yang Ditambahkan

### Pengaturan Sensitivitas Deteksi

Pengguna dapat mengatur nilai ambang batas confidence secara dinamis. Fitur ini memungkinkan:

- Penyaringan hasil deteksi agar hanya objek dengan tingkat keyakinan tertentu yang ditampilkan.
- Pengurangan kesalahan deteksi (false positives).
- Penyesuaian sistem terhadap kondisi pencahayaan dan jarak objek.

### Fitur Upload Gambar

Selain deteksi real-time dari kamera, sistem mendukung unggah gambar statis untuk dianalisis oleh model. Fitur ini memungkinkan:

- Pengujian objek dengan kualitas gambar yang lebih stabil.
- Analisis objek tanpa bergantung pada kamera.
- Peningkatan akurasi pada objek tertentu dibandingkan mode video.

## Implementasi Sistem

### Frontend

| Teknologi                  | Versi     |
|----------------------------|-----------|
| React.js                   | ^18.2.0  |
| Vite                       | ^5.0.0   |
| TensorFlow.js              | ^4.0.0   |
| @tensorflow-models/coco-ssd| ^2.2.2   |
| Framer Motion              | ^10.0.0  |

### Backend (Opsional)

| Teknologi | Versi     |
|-----------|-----------|
| Node.js   | >=16.0.0 |
| Express.js| ^4.18.0  |

## Deployment

- **Frontend (Local)**: http://localhost:5173
- **Backend (Local)**: http://localhost:5000

Sistem dirancang agar mudah dikembangkan ke deployment berbasis cloud dan mendukung integrasi model lain seperti YOLOv8 di masa depan.

## Persyaratan Sistem

- Node.js versi 16 atau lebih tinggi.
- NPM atau Yarn.
- Browser modern (Chrome, Firefox, Safari, Edge) dengan:
  - Dukungan WebGL.
  - Dukungan API getUserMedia.
- Perangkat dengan kamera (webcam atau kamera ponsel).

## Instalasi dan Setup Lokal

### Clone Repository

```bash
git clone https://github.com/221111917/object-ai-v3
cd object-ai-v3
```

### Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

### Setup Backend (Opsional)

```bash
cd ../backend
npm install
npm start
```

## Cara Penggunaan Sistem

1. Buka aplikasi di browser.
2. Tunggu proses loading model COCO-SSD (~10–30 detik).
3. Klik tombol Begin dan izinkan akses kamera.
4. Pilih mode deteksi:
   - Client Mode: Pemrosesan di browser.
   - Server Mode: Pemrosesan di backend.
5. Atur nilai Confidence Threshold untuk mengatur sensitivitas.
6. Gunakan fitur Snapshot untuk menyimpan hasil deteksi.
7. Gunakan fitur Upload Gambar untuk menganalisis gambar statis.
8. Lihat hasil deteksi berupa bounding box dan confidence score.

## Hasil dan Evaluasi

| Metrik             | Hasil                          |
|--------------------|--------------------------------|
| Jumlah Kelas Objek | 80+ (COCO Dataset)             |
| FPS Desktop        | 20–30 FPS                      |
| FPS Mobile         | 15–25 FPS                      |
| Latensi Deteksi    | < 100 ms (client mode)         |
| Akurasi Umum       | Baik untuk objek umum (person, car, chair, dll) |
| Konsistensi        | Stabil pada cahaya normal hingga redup |

Penggunaan fitur unggah gambar menghasilkan akurasi yang lebih stabil untuk objek tertentu karena kualitas input yang lebih terkontrol dibandingkan video real-time.

## Arsitektur Sistem

Alur sistem:

1. Browser pengguna mengakses kamera melalui API getUserMedia.
2. Frame video dikirim ke modul pemrosesan.
3. Sistem memilih mode pemrosesan (client atau server).
4. Model COCO-SSD melakukan inferensi.
5. Hasil deteksi dikirim kembali ke frontend.
6. Bounding box dan confidence score ditampilkan ke pengguna.

## Kelebihan Sistem

- Aksesibilitas tinggi (cukup melalui browser).
- Tidak memerlukan instalasi aplikasi.
- Performa cepat dengan pemrosesan client-side.
- Antarmuka intuitif dan edukatif.
- Arsitektur scalable dan siap dikembangkan lebih lanjut.
