# Konter Pulsa - Aplikasi Catat Transaksi

Aplikasi React Native modern untuk mencatat transaksi di konter pulsa Anda dengan fitur manajemen hutang pelanggan.

## Fitur Utama

### 📊 Dashboard
- Ringkasan pendapatan harian dan bulanan
- Widget notifikasi total hutang pelanggan
- Transaksi terbaru dengan status pembayaran
- Badge "Hutang" untuk transaksi berstatus hutang
- Akses cepat untuk menambah transaksi dan melihat daftar hutang
- Statistik total transaksi

### ➕ Tambah Transaksi
- Pilihan tipe transaksi (Pulsa, Data, Token PLN, E-Wallet, Lainnya)
- Input nama produk (wajib) - misal: "Token Listrik 20K"
- Input harga jual dan harga modal (wajib)
- **Auto-calculate keuntungan** dengan indikator warna (hijau=untung, merah=rugi)
- Pilihan status pembayaran (Lunas/Hutang)
  - **Lunas**: Nomor HP opsional
  - **Hutang**: Nama pelanggan dan nomor HP wajib diisi
- Pemilihan tanggal & waktu
- Simpan otomatis sebagai member jika status=hutang

### 💰 Manajemen Hutang
- **Daftar Hutang**: List semua pelanggan dengan hutang aktif
  - Tampilan nama, nomor HP, jumlah transaksi berhutang
  - Total hutang dengan color coding:
    - 🟡 Kuning: < Rp 50.000
    - 🟠 Oranye: Rp 50.000 - 100.000
    - 🔴 Merah: > Rp 100.000
  - Diurutkan dari hutang terbanyak
  - Refresh capability
- **Detail Pelanggan**: Lihat detail customer dan semua transaksi hutang
  - Header dengan total hutang customer
  - List transaksi berhutang dengan:
    - Nama produk, tanggal
    - Harga jual, sudah bayar, sisa hutang
    - Tombol "Bayar" untuk setiap transaksi
  - Empty state jika semua lunas
- **Catat Pembayaran**:
  - Input jumlah bayar (bisa parsial atau lunas penuh)
  - Catatan pembayaran opsional
  - Preview pembayaran (total dibayar & sisa hutang)
  - Tombol "Lunasi Semua" untuk bayar full sekaligus
  - Konfirmasi jika pembayaran melebihi sisa hutang
  - Auto-update status transaksi dan customer

### 📜 Riwayat Transaksi
- Daftar semua transaksi
- Filter berdasarkan tipe transaksi
- Pencarian berdasarkan nomor HP, catatan, atau jumlah
- Hapus transaksi
- Ringkasan total transaksi

### 📈 Statistik
- Grafik distribusi tipe transaksi (Pie Chart)
- Grafik pendapatan 7 hari terakhir (Bar Chart)
- Ringkasan pendapatan total, bulanan, dan harian
- Jumlah transaksi per tipe

## Teknologi yang Digunakan

- **React Native** dengan Expo
- **React Navigation** untuk navigasi (Stack & Bottom Tab)
- **React Native Safe Area Context** untuk layout modern
- **React Native Vector Icons** untuk ikon
- **React Native DateTime Picker** untuk input tanggal
- **AsyncStorage** untuk penyimpanan lokal
- **React Native Reanimated** untuk animasi smooth

## Cara Menjalankan Aplikasi

### Prasyarat
- Node.js terinstall
- npm atau yarn
- Expo Go app di smartphone (Android/iOS) atau emulator

### Instalasi

1. Install dependencies:
```bash
npm install
```

2. Jalankan aplikasi:
```bash
npm start
```

3. Scan QR code dengan Expo Go app di smartphone Anda atau buka di emulator

### Untuk Development

```bash
# Menjalankan di Android
npm run android

# Menjalankan di iOS (hanya macOS)
npm run ios

# Menjalankan di web
npm run web
```

## Struktur Project

```
catatpulsareact/
├── src/
│   ├── components/       # Komponen reusable
│   ├── screens/         # Layar aplikasi
│   │   ├── DashboardScreen.js       # Dashboard dengan widget hutang
│   │   ├── AddTransactionScreen.js # Form transaksi baru
│   │   ├── HistoryScreen.js        # Riwayat transaksi
│   │   ├── StatisticsScreen.js    # Statistik dan grafik
│   │   ├── CustomerListScreen.js  # Daftar pelanggan berhutang
│   │   ├── CustomerDetailScreen.js # Detail pelanggan & transaksi
│   │   └── PaymentRecordScreen.js # Form catat pembayaran
│   ├── navigation/      # Konfigurasi navigasi
│   │   └── AppNavigator.js
│   ├── services/        # Layanan data
│   │   └── StorageService.js     # CRUD transaksi & customer
│   ├── models/         # Model data
│   │   ├── Transaction.js         # Model transaksi
│   │   └── Customer.js           # Model pelanggan
│   ├── utils/          # Utilitas dan helper functions
│   │   └── formatters.js         # Format mata uang, tanggal, dll
│   └── theme/          # Konfigurasi tema dan warna
│       └── colors.js
├── App.js              # Entry point aplikasi
├── app.json            # Konfigurasi Expo
└── package.json        # Dependencies
```

## Fitur Tambahan

- ✅ Mode offline (data tersimpan lokal)
- ✅ Sistem manajemen hutang pelanggan
- ✅ Pembayaran parsial atau lunas penuh
- ✅ Auto-calculate keuntungan
- ✅ Desain modern dan responsif
- ✅ Animasi smooth
- ✅ Format mata uang otomatis (IDR)
- ✅ Format tanggal/waktu dalam bahasa Indonesia
- ✅ Pencarian dan filter cepat
- ✅ Visualisasi data dengan grafik
- ✅ Color coding untuk level hutang
- ✅ Notifikasi widget hutang di dashboard

## Alur Kerja

### Transaksi Lunas
1. Buka menu "Tambah Transaksi"
2. Pilih tipe transaksi
3. Input nama produk, harga jual, dan harga modal
4. Sistem otomatis hitung keuntungan
5. Pilih status "Lunas"
6. Input nomor HP (opsional)
7. Pilih tanggal & waktu
8. Simpan transaksi

### Transaksi Hutang
1. Buka menu "Tambah Transaksi"
2. Pilih tipe transaksi
3. Input nama produk, harga jual, dan harga modal
4. Pilih status "Hutang"
5. **Input nama pelanggan** (wajib)
6. **Input nomor HP** (wajib)
7. Simpan transaksi
8. Customer otomatis tercatat sebagai member

### Catat Pembayaran Hutang
1. Di Dashboard, klik card "Total Hutang Pelanggan"
2. Pilih pelanggan dari daftar
3. Pilih transaksi yang ingin dibayar
4. Klik tombol "Bayar"
5. Input jumlah pembayaran (parsial atau lunas)
6. Tambahkan catatan (opsional)
7. Klik "Simpan Pembayaran" atau "Lunasi Semua"
8. Status transaksi dan customer otomatis update

## Catatan

- Data transaksi dan pelanggan disimpan secara lokal di device menggunakan AsyncStorage
- Tidak ada backend/Server - aplikasi berjalan sepenuhnya offline
- Data akan hilang jika aplikasi di-uninstall
- Keuntungan dihitung secara otomatis: Harga Jual - Harga Modal
- Sisa hutang dihitung: Harga Jual - Total Sudah Bayar

## Support

Untuk pertanyaan atau issue, silakan hubungi developer.

## License

MIT License
