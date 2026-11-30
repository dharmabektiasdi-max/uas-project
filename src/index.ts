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

// --- 2. Menu Utama ---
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
            console.log("\n[Fitur Tambah Barang belum tersedia]");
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