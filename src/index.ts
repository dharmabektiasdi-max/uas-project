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

// Fungsi bantuan untuk mengubah angka opsional (kosong = pertahankan nilai lama)
function inputAngkaOpsional(label: string, nilaiLama: number): number {
    while (true) {
        const rawInput = prompt(label).trim();
        if (rawInput === "") {
            return nilaiLama;
        }

        const angka = Number(rawInput);
        if (Number.isNaN(angka)) {
            console.log("Input harus berupa angka yang valid!");
        } else if (angka < 0) {
            console.log("Nilai tidak boleh negatif (harus >= 0)!");
        } else {
            return angka;
        }
    }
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
        console.log(`Total nilai stok awal barang ini: Rp${nilaiPersediaanAwal.toLocaleString("id-ID")}`);
        return itemBaru;
    }

    return null;
}

// --- 3. Fitur Read (Tampil Semua & Detail Berdasarkan ID) ---

// Fungsi untuk menampilkan seluruh daftar barang di stokToko
function tampilkanSemuaBarang(data: Sembako[]): void {
    console.log("\n--- DAFTAR SEMUA BARANG SEMBAKO ---");

    // Penanganan jika array data kosong
    if (data.length === 0) {
        console.log("Data stok toko masih kosong. Belum ada barang yang terdaftar.");
        return;
    }

    let totalJenisBarang = data.length;
    let totalUnitStok = 0;
    let totalNilaiAset = 0;

    console.log("--------------------------------------------------------------------------");
    console.log("ID    | Nama Barang               | Kategori   | Harga (Rp)   | Stok");
    console.log("--------------------------------------------------------------------------");

    data.forEach((item) => {
        const idCol = item.id.padEnd(5, " ");
        const namaCol = item.nama.padEnd(25, " ");
        const kategoriCol = item.kategori.padEnd(10, " ");
        const hargaCol = item.harga.toLocaleString("id-ID").padStart(12, " ");
        const stokCol = String(item.stok).padStart(5, " ");

        console.log(`${idCol} | ${namaCol} | ${kategoriCol} | ${hargaCol} | ${stokCol}`);

        // Menghitung akumulasi ringkasan inventaris
        totalUnitStok += item.stok;
        totalNilaiAset += item.harga * item.stok;
    });

    console.log("--------------------------------------------------------------------------");
    console.log(`Total Jenis Barang : ${totalJenisBarang} macam`);
    console.log(`Total Seluruh Stok : ${totalUnitStok} unit`);
    console.log(`Total Nilai Aset   : Rp${totalNilaiAset.toLocaleString("id-ID")}`);
}

// Fungsi untuk melihat detail satu barang berdasarkan ID
function lihatDetailBarang(data: Sembako[]): void {
    console.log("\n--- DETAIL SATU BARANG ---");

    // Penanganan jika array data kosong
    if (data.length === 0) {
        console.log("Data stok toko masih kosong. Tidak ada barang yang dapat dilihat.");
        return;
    }

    const idCari = inputWajibTeks("Masukkan ID Barang yang ingin dilihat: ").toUpperCase();

    // Mencari item yang cocok secara case-insensitive
    const barangDitemukan = data.find((item) => item.id.toUpperCase() === idCari);

    if (!barangDitemukan) {
        console.log(`Barang dengan ID "${idCari}" tidak ditemukan di dalam stok.`);
        return;
    }

    const subtotalNilai = barangDitemukan.harga * barangDitemukan.stok;
    const statusStok = barangDitemukan.stok === 0
        ? "HABIS"
        : barangDitemukan.stok <= 5
            ? "MENIPIS"
            : "AMAN";

    console.log("\n=========================================");
    console.log(` ID Barang    : ${barangDitemukan.id}`);
    console.log(` Nama Barang  : ${barangDitemukan.nama}`);
    console.log(` Kategori     : ${barangDitemukan.kategori}`);
    console.log(` Harga Satuan : Rp${barangDitemukan.harga.toLocaleString("id-ID")}`);
    console.log(` Jumlah Stok  : ${barangDitemukan.stok} unit (${statusStok})`);
    console.log(` Nilai Total  : Rp${subtotalNilai.toLocaleString("id-ID")}`);
    console.log("=========================================");
}

// --- 4. Fitur Update & Delete ---

// Fungsi untuk mengubah data atau stok barang berdasarkan ID
function ubahDataBarang(data: Sembako[]): boolean {
    console.log("\n--- UBAH DATA / STOK BARANG ---");

    if (data.length === 0) {
        console.log("Data stok toko masih kosong. Tidak ada barang yang dapat diubah.");
        return false;
    }

    const idTarget = inputWajibTeks("Masukkan ID Barang yang ingin diubah: ").toUpperCase();
    const targetItem = data.find((item) => item.id.toUpperCase() === idTarget);

    if (!targetItem) {
        console.log(`Barang dengan ID "${idTarget}" tidak ditemukan.`);
        return false;
    }

    console.log(`\nData saat ini untuk ID ${targetItem.id}:`);
    console.log(`- Nama Barang : ${targetItem.nama}`);
    console.log(`- Kategori    : ${targetItem.kategori}`);
    console.log(`- Harga (Rp)  : ${targetItem.harga.toLocaleString("id-ID")}`);
    console.log(`- Stok        : ${targetItem.stok}`);
    console.log("(Tekan Enter tanpa mengetik apa pun untuk mempertahankan nilai lama)");

    const namaBaru = prompt(`Nama Barang baru [${targetItem.nama}]: `).trim();
    const kategoriBaru = prompt(`Kategori baru [${targetItem.kategori}]: `).trim();
    const hargaBaru = inputAngkaOpsional(`Harga baru (Rp) [${targetItem.harga}]: `, targetItem.harga);
    const stokBaru = Math.floor(
        inputAngkaOpsional(`Jumlah Stok baru [${targetItem.stok}]: `, targetItem.stok)
    );

    if (namaBaru.length > 0) {
        targetItem.nama = namaBaru;
    }
    if (kategoriBaru.length > 0) {
        targetItem.kategori = kategoriBaru;
    }
    targetItem.harga = hargaBaru;
    targetItem.stok = stokBaru;

    console.log(`\nBerhasil memperbarui data barang "${targetItem.nama}" (ID: ${targetItem.id}).`);
    return true;
}

// Fungsi untuk menghapus barang berdasarkan ID dengan konfirmasi
function hapusBarang(data: Sembako[]): boolean {
    console.log("\n--- HAPUS BARANG ---");

    if (data.length === 0) {
        console.log("Data stok toko masih kosong. Tidak ada barang yang dapat dihapus.");
        return false;
    }

    const idTarget = inputWajibTeks("Masukkan ID Barang yang ingin dihapus: ").toUpperCase();
    const indexTarget = data.findIndex((item) => item.id.toUpperCase() === idTarget);

    if (indexTarget === -1) {
        console.log(`Barang dengan ID "${idTarget}" tidak ditemukan.`);
        return false;
    }

    const barangDihapus = data[indexTarget];
    if (!barangDihapus) {
        console.log("Barang tidak ditemukan.");
        return false;
    }

    console.log(`\nBarang yang akan dihapus: [${barangDihapus.id}] ${barangDihapus.nama} (Stok: ${barangDihapus.stok})`);
    const konfirmasi = prompt("Yakin ingin menghapus barang ini? (y/n): ").trim().toLowerCase();

    if (konfirmasi !== "y" && konfirmasi !== "ya") {
        console.log("Penghapusan dibatalkan.");
        return false;
    }

    data.splice(indexTarget, 1);
    console.log(`Barang "${barangDihapus.nama}" (ID: ${barangDihapus.id}) berhasil dihapus dari stok.`);
    return true;
}

// --- 5. Fitur Search (Pencarian Barang) ---
function cariBarang(data: Sembako[]): void {
    console.log("\n========== CARI BARANG SEMBAKO ==========");

    if (data.length === 0) {
        console.log("Data stok toko masih kosong.");
        return;
    }

    const kataKunci = inputWajibTeks(
        "Masukkan kata kunci (ID/Nama/Kategori): "
    ).toLowerCase();

        console.log("\nPilihan Kategori:");
    console.log("1. Beras");
    console.log("2. Minyak");
    console.log("3. Semua Kategori");

    const pilihanKategori = inputWajibTeks(
        "Pilih kategori (1/2/3): "
    );

        let filterKategori = "";

    switch (pilihanKategori) {
        case "1":
            filterKategori = "beras";
            break;
        case "2":
            filterKategori = "minyak";
            break;
        case "3":
            filterKategori = "semua";
            break;
        default:
            console.log("Pilihan kategori tidak valid.");
            return;
    }
    
        const hasilPencarian = data.filter((item) => {
        const cocokKataKunci =
            item.id.toLowerCase().includes(kataKunci) ||
            item.nama.toLowerCase().includes(kataKunci) ||
            item.kategori.toLowerCase().includes(kataKunci);

        const cocokKategori =
            filterKategori === "semua" ||
            item.kategori.toLowerCase() === filterKategori;

        return cocokKataKunci && cocokKategori;
    });
    
        console.log("\n========== HASIL PENCARIAN ==========");
    console.log(`Jumlah barang ditemukan: ${hasilPencarian.length}`);

        if (hasilPencarian.length === 0) {
        console.log("Barang yang dicari tidak ditemukan.");
        return;
    }

        console.log("-----------------------------------------------");
    console.log("ID\tNama\t\t\tKategori\tHarga\tStok");
    console.log("-----------------------------------------------");

    for (const item of hasilPencarian) {
        console.log(
            `${item.id}\t${item.nama}\t${item.kategori}\t\tRp${item.harga}\t${item.stok}`
        );
    }

    console.log("-----------------------------------------------");
}

// --- 5. Menu Utama ---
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

    const menu = prompt("Pilih menu (0-6): ").trim();

    switch (menu) {
        case "1":
            // Menjalankan fitur Create
            tambahBarangBaru(stokToko);
            break;
        case "2":
            // Menjalankan fitur Read All
            tampilkanSemuaBarang(stokToko);
            break;
        case "3":
            // Menjalankan fitur Read Detail by ID
            lihatDetailBarang(stokToko);
            break;
        case "4":
            // Menjalankan fitur Update
            ubahDataBarang(stokToko);
            break;
        case "5":
            // Menjalankan fitur Delete
            hapusBarang(stokToko);
            break;
        case "6":
            cariBarang(stokToko);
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
