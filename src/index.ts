import promptSync from 'prompt-sync';
const prompt = promptSync();

// --- 1. Struktur Data Sembako ---
interface Sembako {
    id: string;
    nama: string;
    kategori: string;
    harga: number;
    stok: number;
}

// Data awal (seed) toko sembako
let stokToko: Sembako[] = [
    { id: "S001", nama: "Beras Maknyus 5kg", kategori: "Beras", harga: 75000, stok: 20 },
    { id: "S002", nama: "Minyak Goreng Bimoli 2L", kategori: "Minyak", harga: 38000, stok: 15 }
];

// --- 2. Fungsi Bantuan & Fitur Create ---

// Fungsi bertipe untuk memeriksa apakah ID barang sudah dipakai di array stokToko
function isIdDuplicate(data: Sembako[], idTarget: string): boolean {
    // Membandingkan ID secara case-insensitive dan menghapus spasi berlebih
    const normalizedId = idTarget.trim().toUpperCase();
    return data.some((item) => item.id.toUpperCase() === normalizedId);
}

// Fungsi bertipe untuk membaca input teks wajib (tidak boleh kosong)
function inputWajibTeks(label: string): string {
    let nilai = "";
    // Mengulang input selama teks masih kosong setelah di-trim
    while (nilai.trim().length === 0) {
        nilai = prompt(label);
        if (nilai.trim().length === 0) {
            console.log("Input tidak boleh kosong! Silakan masukkan kembali.");
        }
    }
    return nilai.trim();
}

// Fungsi bertipe untuk membaca input angka valid (bukan NaN dan tidak negatif)
function inputAngkaNonNegatif(label: string): number {
    let angka = NaN;
    // Mengulang sampai pengguna memasukkan angka valid yang lebih besar atau sama dengan 0
    while (Number.isNaN(angka) || angka < 0) {
        const rawInput = prompt(label).trim();
        angka = Number(rawInput);

        if (rawInput === "" || Number.isNaN(angka)) {
            console.log("Input harus berupa angka yang valid!");
            angka = NaN;
        } else if (angka < 0) {
            console.log("Nilai tidak boleh negatif (harus >= 0)!");
        }
    }
    return angka;
}

// Fungsi bertipe untuk membuat item Sembako baru dan menyimpannya ke array dengan push
function tambahBarangBaru(data: Sembako[]): Sembako | null {
    console.log("\n--- TAMBAH BARANG BARU ---");

    // Meminta dan memvalidasi ID unik
    let idInput = inputWajibTeks("Masukkan ID Barang (contoh: S003): ").toUpperCase();
    while (isIdDuplicate(data, idInput)) {
        console.log(`ID "${idInput}" sudah terdaftar! Gunakan ID lain yang unik.`);
        idInput = inputWajibTeks("Masukkan ID Barang unik: ").toUpperCase();
    }

    // Meminta dan memvalidasi nama serta kategori barang
    const namaInput = inputWajibTeks("Masukkan Nama Barang: ");
    const kategoriInput = inputWajibTeks("Masukkan Kategori (contoh: Beras, Minyak, Gula): ");

    // Meminta dan memvalidasi harga dan stok
    const hargaInput = inputAngkaNonNegatif("Masukkan Harga (Rp): ");
    const stokInput = Math.floor(inputAngkaNonNegatif("Masukkan Jumlah Stok: "));

    // Contoh penggunaan operator aritmatika & perbandingan untuk informasi ringkas nilai stok awal
    const nilaiPersediaanAwal = hargaInput * stokInput;
    if (hargaInput > 0 && stokInput >= 0) {
        const itemBaru: Sembako = {
            id: idInput,
            nama: namaInput,
            kategori: kategoriInput,
            harga: hargaInput,
            stok: stokInput
        };

        // Menambahkan data baru ke dalam array utama
        data.push(itemBaru);
        console.log(`\nBerhasil menambahkan barang "${itemBaru.nama}" (ID: ${itemBaru.id}).`);
        console.log(`Total nilai stok awal barang ini: Rp${nilaiPersediaanAwal}`);
        return itemBaru;
    }

    return null;
}

// --- 3. Menu Utama ---
let isRunning: boolean = true;

console.log("=========================================");
console.log(" Aplikasi Stok Toko Sembako v1.0");
console.log("=========================================");

while (isRunning) {
    console.log("\n--- MENU TOKO ---");
    console.log("1. Tambah Barang Baru");
    console.log("2. Tampilkan Semua Barang");
    console.log("3. Lihat Detail Satu Barang");
    console.log("4. Ubah Data/Stok Barang");
    console.log("5. Hapus Barang");
    console.log("6. Cari Barang");
    console.log("0. Keluar");

    const menu = prompt("Pilih menu (0-6): ");

    switch (menu) {
        case "1":
            // Menjalankan fitur Create
            tambahBarangBaru(stokToko);
            break;
        case "2":
            console.log("\n[Fitur Tampilkan Semua belum tersedia]");
            console.log(`Jumlah macam barang saat ini: ${stokToko.length}`);
            break;
        case "3":
            console.log("\n[Fitur Detail Barang belum tersedia]");
            break;
        case "4":
            console.log("\n[Fitur Ubah Barang belum tersedia]");
            break;
        case "5":
            console.log("\n[Fitur Hapus Barang belum tersedia]");
            break;
        case "6":
            console.log("\n[Fitur Cari Barang belum tersedia]");
            break;
        case "0":
            console.log("\nTutup toko. Terima kasih!");
            isRunning = false;
            break;
        default:
            console.log("\nPilihan salah! Masukkan angka 0 sampai 6.");
            break;
    }
}