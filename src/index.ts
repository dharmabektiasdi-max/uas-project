import promptSync from 'prompt-sync';

// Inisialisasi prompt-sync dengan sigint: true agar Ctrl+C menghentikan program dengan aman
const prompt = promptSync({ sigint: true });

// =========================================================================
// 1. KONSTANTA KONFIGURASI, INTERFACE & DATA AWAL (SEED)
// =========================================================================

// Konstanta (const) bertipe string dan number untuk nilai tetap konfigurasi toko
const NAMA_TOKO: string = "Toko Sembako Makmur";
const BATAS_STOK_MENIPIS: number = 5;
const BATAS_STOK_BANYAK: number = 25;
const ISI_PER_KARTON: number = 10;
const DISKON_GROSIR: number = 0.05; // Diskon 5% untuk estimasi nilai stok melimpah
const MARGIN_HARGA_JUAL: number = 1.1; // Estimasi margin harga jual eceran 10%
const LEBAR_TABEL: number = 79;

// Struktur data (interface) untuk satu entitas barang sembako
interface Sembako {
    id: string;
    nama: string;
    kategori: string;
    harga: number;
    stok: number;
}

// Data awal (seed) 6 barang dengan variasi kategori dan ketiga status stok (HABIS, MENIPIS, AMAN)
let stokToko: Sembako[] = [
    { id: "S001", nama: "Beras Maknyus 5kg", kategori: "Beras", harga: 75000, stok: 20 },
    { id: "S002", nama: "Minyak Goreng Bimoli 2L", kategori: "Minyak", harga: 38000, stok: 15 },
    { id: "S003", nama: "Gula Pasir Gulaku 1kg", kategori: "Gula", harga: 17500, stok: 4 },
    { id: "S004", nama: "Telur Ayam Negeri 1kg", kategori: "Telur", harga: 28000, stok: 0 },
    { id: "S005", nama: "Tepung Segitiga Biru 1kg", kategori: "Tepung", harga: 13000, stok: 32 },
    { id: "S006", nama: "Indomie Goreng Dus", kategori: "Mie", harga: 112000, stok: 5 }
];

// Variabel (let) bertipe number untuk menghitung total aksi perubahan data (Create/Update/Delete) berhasil
let jumlahOperasiBerhasil: number = 0;

// =========================================================================
// 2. FUNGSI BANTUAN, PERHITUNGAN, SELEKSI & VALIDASI INPUT
// =========================================================================

// Arrow function bertipe untuk memformat angka ke format mata uang Rupiah (contoh: Rp75.000)
const formatRupiah = (nominal: number): string => {
    return `Rp${Math.round(nominal).toLocaleString("id-ID")}`;
};

// Fungsi tanpa parameter dan tanpa nilai balik (void) untuk menampilkan header aplikasi
function tampilkanHeaderAplikasi(): void {
    console.log("=========================================");
    console.log(` Aplikasi Stok ${NAMA_TOKO} v2.0`);
    console.log("=========================================");
}

// Fungsi tanpa parameter dan tanpa nilai balik (void) untuk menampilkan menu utama
function tampilkanMenuUtama(): void {
    console.log("\n--- MENU TOKO ---");
    console.log("1. Tambah Barang Baru");
    console.log("2. Tampilkan Semua Barang");
    console.log("3. Lihat Detail Satu Barang");
    console.log("4. Ubah Data/Stok Barang");
    console.log("5. Hapus Barang");
    console.log("6. Cari Barang (Kata Kunci + Filter)");
    console.log("0. Keluar");
}

// Fungsi untuk memotong teks panjang agar lebar kolom tabel terminal tetap sejajar (operator -)
function potongTeks(teks: string, maksPanjang: number): string {
    if (teks.length > maksPanjang) {
        return teks.slice(0, maksPanjang - 3) + "...";
    }
    return teks;
}

// Fungsi hitung subtotal nilai persediaan modal (operator aritmatika *)
function hitungNilaiStok(harga: number, stok: number): number {
    return harga * stok;
}

// Fungsi hitung estimasi harga jual eceran (operator compound *=)
function hitungHargaJualEceran(hargaModal: number): number {
    let estimasiHargaJual: number = hargaModal;
    estimasiHargaJual *= MARGIN_HARGA_JUAL;
    return Math.round(estimasiHargaJual);
}

// Fungsi hitung estimasi nilai stok grosir dengan potongan diskon bila stok melimpah (operator * dan -=)
function hitungEstimasiNilaiGrosir(harga: number, stok: number): number {
    let estimasiTotal: number = hitungNilaiStok(harga, stok);
    if (stok >= BATAS_STOK_BANYAK) {
        const nominalDiskon: number = estimasiTotal * DISKON_GROSIR;
        estimasiTotal -= nominalDiskon;
    }
    return Math.round(estimasiTotal);
}

// Fungsi hitung rata-rata harga satuan menggunakan for loop klasik, operator +, dan compound /=
function hitungRataRataHarga(data: Sembako[]): number {
    if (data.length === 0) {
        return 0;
    }

    let totalHarga: number = 0;

    // Pengulangan FOR klasik untuk menjumlahkan harga satuan setiap barang
    for (let i: number = 0; i < data.length; i++) {
        const item: Sembako | undefined = data[i];
        // Operator logika (!) untuk menjaga keamanan indeks array pada mode strict TypeScript
        if (!item) {
            continue;
        }
        // Operator aritmatika (+)
        totalHarga = totalHarga + item.harga;
    }

    let rataRata: number = totalHarga;
    // Operator compound assignment (/=)
    rataRata /= data.length;
    return Math.round(rataRata);
}

// Fungsi untuk menentukan label status stok barang (rantai if / else if / else)
function tentukanStatusStok(stok: number): string {
    if (stok === 0) {
        return "HABIS";
    } else if (stok <= BATAS_STOK_MENIPIS) {
        return "MENIPIS";
    } else {
        return "AMAN";
    }
}

// Fungsi seleksi kondisi NESTED 3 TINGKAT untuk menghasilkan rekomendasi pengelolaan stok
function evaluasiRekomendasiBarang(barang: Sembako): string {
    // Tingkat 1: cek apakah stok masih tersedia (> 0)
    if (barang.stok > 0) {
        // Tingkat 2: cek apakah stok termasuk menipis (<= 5)
        if (barang.stok <= BATAS_STOK_MENIPIS) {
            const kategoriLower: string = barang.kategori.toLowerCase();
            // Tingkat 3: cek apakah termasuk bahan pokok prioritas (operator logika ||)
            if (kategoriLower === "beras" || kategoriLower === "minyak" || kategoriLower === "telur") {
                return "Stok menipis pada bahan pokok utama. Segera lakukan restock prioritas!";
            } else {
                return "Stok menipis. Jadwalkan pemesanan ulang ke supplier minggu ini.";
            }
        } else {
            // Tingkat 3: cek apakah stok melimpah (>= 25) untuk rekomendasi promo grosir
            if (barang.stok >= BATAS_STOK_BANYAK) {
                return "Stok melimpah. Pertimbangkan promo grosir (diskon 5%) untuk mempercepat penjualan.";
            } else {
                return "Stok berada di level ideal dan siap jual.";
            }
        }
    } else {
        return "Stok HABIS! Segera lakukan pemesanan ulang ke supplier.";
    }
}

// Fungsi mengambil daftar kategori unik tanpa duplikasi (for...of, map, includes, push)
function dapatkanKategoriUnik(data: Sembako[]): string[] {
    const daftarKategori: string[] = [];

    // Pengulangan for...of untuk menelusuri seluruh item stok
    for (const item of data) {
        const sudahAda: boolean = daftarKategori
            .map((kategori) => kategori.toLowerCase())
            .includes(item.kategori.toLowerCase());

        // Operator logika (!) untuk memasukkan kategori hanya jika belum tercatat
        if (!sudahAda) {
            daftarKategori.push(item.kategori);
        }
    }

    return daftarKategori;
}

// Fungsi memeriksa apakah ID sudah dipakai secara case-insensitive (operasi array some)
function isIdDuplicate(data: Sembako[], idTarget: string): boolean {
    const normalizedId: string = idTarget.trim().toUpperCase();
    return data.some((item) => item.id.toUpperCase() === normalizedId);
}

// Fungsi membaca input teks wajib (tidak boleh kosong setelah di-trim)
function inputWajibTeks(label: string): string {
    let nilai: string = "";

    // Pengulangan while sampai pengguna memasukkan teks yang tidak kosong
    while (nilai.trim().length === 0) {
        nilai = prompt(label) ?? "";
        if (nilai.trim().length === 0) {
            console.log("Input tidak boleh kosong! Silakan masukkan kembali.");
        }
    }

    return nilai.trim();
}

// Fungsi membaca input angka valid dengan batas minimum dan opsi wajib bilangan bulat
function inputAngkaValid(
    label: string,
    minimalNilai: number = 0,
    harusBulat: boolean = false
): number {
    let angka: number = NaN;

    // Pengulangan while selama angka belum valid atau masih di bawah batas minimum
    while (Number.isNaN(angka) || angka < minimalNilai) {
        const rawInput: string = (prompt(label) ?? "").trim();
        angka = Number(rawInput);

        // Operator logika (||) untuk menolak input kosong maupun teks bukan angka
        if (rawInput === "" || Number.isNaN(angka)) {
            console.log("Input harus berupa angka yang valid!");
            angka = NaN;
        } else if (angka < minimalNilai) {
            console.log(`Nilai tidak boleh kurang dari ${minimalNilai}!`);
            angka = NaN;
        } else if (harusBulat && !Number.isInteger(angka)) {
            // Operator logika (&&) untuk memastikan angka adalah bilangan bulat
            console.log("Input harus berupa bilangan bulat (tanpa koma/titik desimal)!");
            angka = NaN;
        }
    }

    return angka;
}

// Fungsi membaca input angka opsional (tekan Enter kosong untuk mempertahankan nilai lama)
function inputAngkaOpsional(
    label: string,
    nilaiLama: number,
    minimalNilai: number = 0,
    harusBulat: boolean = false
): number {
    while (true) {
        const rawInput: string = (prompt(label) ?? "").trim();

        // Jika pengguna hanya menekan Enter, pertahankan nilai lama
        if (rawInput === "") {
            return nilaiLama;
        }

        const angka: number = Number(rawInput);
        if (Number.isNaN(angka)) {
            console.log("Input harus berupa angka yang valid!");
        } else if (angka < minimalNilai) {
            console.log(`Nilai tidak boleh kurang dari ${minimalNilai}!`);
        } else if (harusBulat && !Number.isInteger(angka)) {
            console.log("Input harus berupa bilangan bulat (tanpa koma/titik desimal)!");
        } else {
            return angka;
        }
    }
}

// Fungsi modular (void) untuk mencetak tabel barang rapi (dipakai bersama oleh Read All & Search)
function tampilkanTabelBarang(data: Sembako[]): void {
    console.log("-".repeat(LEBAR_TABEL));
    console.log("ID    | Nama Barang               | Kategori   |   Harga (Rp) |  Stok | Status ");
    console.log("-".repeat(LEBAR_TABEL));

    // Pengulangan forEach untuk menampilkan setiap baris data sembako
    data.forEach((item) => {
        const idCol: string = potongTeks(item.id, 5).padEnd(5, " ");
        const namaCol: string = potongTeks(item.nama, 25).padEnd(25, " ");
        const kategoriCol: string = potongTeks(item.kategori, 10).padEnd(10, " ");
        const hargaCol: string = item.harga.toLocaleString("id-ID").padStart(12, " ");
        const stokCol: string = String(item.stok).padStart(5, " ");
        const statusCol: string = tentukanStatusStok(item.stok).padEnd(7, " ");

        console.log(`${idCol} | ${namaCol} | ${kategoriCol} | ${hargaCol} | ${stokCol} | ${statusCol}`);
    });

    console.log("-".repeat(LEBAR_TABEL));
}

// =========================================================================
// 3. FITUR CREATE (TAMBAH BARANG BARU)
// =========================================================================

// Fungsi menambah barang sembako baru dengan validasi lengkap & operasi array push
function tambahBarangBaru(data: Sembako[]): Sembako {
    console.log("\n--- TAMBAH BARANG BARU ---");

    // Validasi ID wajib diisi dan tidak boleh duplikat (case-insensitive)
    let idInput: string = inputWajibTeks("Masukkan ID Barang (contoh: S007): ").toUpperCase();
    while (isIdDuplicate(data, idInput)) {
        console.log(`ID "${idInput}" sudah terdaftar! Gunakan ID lain yang unik.`);
        idInput = inputWajibTeks("Masukkan ID Barang unik: ").toUpperCase();
    }

    // Validasi nama dan kategori tidak boleh kosong
    const namaInput: string = inputWajibTeks("Masukkan Nama Barang: ");
    const kategoriInput: string = inputWajibTeks("Masukkan Kategori (contoh: Beras, Minyak, Gula): ");

    // Validasi harga (bilangan bulat minimal Rp1) dan stok (bilangan bulat minimal 0)
    const hargaInput: number = inputAngkaValid(
        "Masukkan Harga Satuan (Rp, min 1, tanpa titik/koma): ",
        1,
        true
    );
    const stokInput: number = inputAngkaValid(
        "Masukkan Jumlah Stok (bilangan bulat, min 0): ",
        0,
        true
    );

    // Membentuk objek Sembako baru sesuai interface
    const itemBaru: Sembako = {
        id: idInput,
        nama: namaInput,
        kategori: kategoriInput,
        harga: hargaInput,
        stok: stokInput
    };

    // Menyimpan data baru ke array utama menggunakan push
    data.push(itemBaru);
    // Operator compound assignment (+=) untuk mencatat aksi CRUD berhasil
    jumlahOperasiBerhasil += 1;

    // Menampilkan ringkasan hasil penambahan dan nilai persediaan awal
    console.log(`\nBerhasil menambahkan barang "${itemBaru.nama}" (ID: ${itemBaru.id}).`);

    // Operator logika (&&) dan perbandingan (>) untuk membedakan barang berstok vs stok 0
    if (hargaInput > 0 && stokInput > 0) {
        const nilaiPersediaanAwal: number = hitungNilaiStok(hargaInput, stokInput);
        console.log(`Total nilai stok awal barang ini: ${formatRupiah(nilaiPersediaanAwal)}`);
    } else {
        console.log("Catatan: Stok awal bernilai 0 unit (status: HABIS).");
    }

    return itemBaru;
}

// =========================================================================
// 4. FITUR READ (TAMPIL SEMUA DATA & DETAIL BERDASARKAN ID)
// =========================================================================

// Fungsi menampilkan seluruh barang sembako dan ringkasan statistik inventaris
function tampilkanSemuaBarang(data: Sembako[]): void {
    console.log("\n--- DAFTAR SEMUA BARANG SEMBAKO ---");

    // Penanganan kasus tepi jika data kosong
    if (data.length === 0) {
        console.log("Data stok toko masih kosong. Belum ada barang yang terdaftar.");
        return;
    }

    tampilkanTabelBarang(data);

    let totalUnitStok: number = 0;
    let totalNilaiAset: number = 0;

    // Pengulangan for...of untuk menghitung total stok dan total nilai aset modal
    for (const item of data) {
        totalUnitStok += item.stok;
        totalNilaiAset += hitungNilaiStok(item.harga, item.stok);
    }

    const rataRataHarga: number = hitungRataRataHarga(data);

    console.log(`Total Jenis Barang : ${data.length} macam`);
    console.log(`Total Seluruh Stok : ${totalUnitStok} unit`);
    console.log(`Rata-rata Harga    : ${formatRupiah(rataRataHarga)}`);
    console.log(`Total Nilai Aset   : ${formatRupiah(totalNilaiAset)}`);
}

// Fungsi menampilkan detail lengkap satu barang berdasarkan ID (operasi array find)
function lihatDetailBarang(data: Sembako[]): void {
    console.log("\n--- DETAIL SATU BARANG ---");

    if (data.length === 0) {
        console.log("Data stok toko masih kosong. Tidak ada barang yang dapat dilihat.");
        return;
    }

    const idCari: string = inputWajibTeks("Masukkan ID Barang yang ingin dilihat: ").toUpperCase();

    // Operasi array find untuk mencari barang secara case-insensitive
    const barangDitemukan: Sembako | undefined = data.find(
        (item) => item.id.toUpperCase() === idCari
    );

    if (!barangDitemukan) {
        console.log(`Barang dengan ID "${idCari}" tidak ditemukan di dalam stok.`);
        return;
    }

    // Perhitungan nilai modal, promo grosir, harga jual eceran, dan status stok
    const subtotalNilai: number = hitungNilaiStok(barangDitemukan.harga, barangDitemukan.stok);
    const estimasiNilaiGrosir: number = hitungEstimasiNilaiGrosir(
        barangDitemukan.harga,
        barangDitemukan.stok
    );
    const estimasiHargaJual: number = hitungHargaJualEceran(barangDitemukan.harga);
    const statusStok: string = tentukanStatusStok(barangDitemukan.stok);

    // Operator aritmatika pembagian (/) dan modulus (%) untuk rincian kemasan karton & eceran
    const jumlahKarton: number = Math.floor(barangDitemukan.stok / ISI_PER_KARTON);
    const sisaEceran: number = barangDitemukan.stok % ISI_PER_KARTON;

    // Operator aritmatika (+) untuk menghitung target stok ideal (5 + 10 = 15 unit)
    const targetStokIdeal: number = BATAS_STOK_MENIPIS + 10;
    const rekomendasi: string = evaluasiRekomendasiBarang(barangDitemukan);

    console.log("\n=========================================");
    console.log(` ID Barang         : ${barangDitemukan.id}`);
    console.log(` Nama Barang       : ${barangDitemukan.nama}`);
    console.log(` Kategori          : ${barangDitemukan.kategori}`);
    console.log(` Harga Modal       : ${formatRupiah(barangDitemukan.harga)}`);
    console.log(` Est. Harga Jual   : ${formatRupiah(estimasiHargaJual)} (margin 10%)`);
    console.log(` Jumlah Stok       : ${barangDitemukan.stok} unit (${statusStok})`);
    console.log(` Kemasan           : ${jumlahKarton} karton + ${sisaEceran} unit eceran (isi ${ISI_PER_KARTON}/karton)`);
    console.log(` Nilai Total Modal : ${formatRupiah(subtotalNilai)}`);

    if (barangDitemukan.stok >= BATAS_STOK_BANYAK) {
        console.log(` Nilai Promo Grosir: ${formatRupiah(estimasiNilaiGrosir)} (setelah diskon 5%)`);
    }

    if (barangDitemukan.stok <= BATAS_STOK_MENIPIS) {
        // Operator aritmatika (-) untuk menghitung kekurangan unit menuju stok ideal
        const kekuranganStok: number = targetStokIdeal - barangDitemukan.stok;
        console.log(` Saran Restock     : Tambah sekitar ${kekuranganStok} unit agar mencapai ${targetStokIdeal} unit`);
    }

    console.log(` Rekomendasi       : ${rekomendasi}`);
    console.log("=========================================");
}

// =========================================================================
// 5. FITUR UPDATE (UBAH DATA / STOK BARANG)
// =========================================================================

// Fungsi mengubah data barang berdasarkan ID dengan opsi lewati kolom (operasi array find)
function ubahDataBarang(data: Sembako[]): boolean {
    console.log("\n--- UBAH DATA / STOK BARANG ---");

    if (data.length === 0) {
        console.log("Data stok toko masih kosong. Tidak ada barang yang dapat diubah.");
        return false;
    }

    const idTarget: string = inputWajibTeks("Masukkan ID Barang yang ingin diubah: ").toUpperCase();
    const targetItem: Sembako | undefined = data.find(
        (item) => item.id.toUpperCase() === idTarget
    );

    if (!targetItem) {
        console.log(`Barang dengan ID "${idTarget}" tidak ditemukan.`);
        return false;
    }

    // Menyimpan nilai lama untuk dibandingkan dengan nilai baru setelah pembaruan
    const namaLama: string = targetItem.nama;
    const kategoriLama: string = targetItem.kategori;
    const hargaLama: number = targetItem.harga;
    const stokLama: number = targetItem.stok;

    console.log(`\nData saat ini untuk ID ${targetItem.id}:`);
    console.log(`- Nama Barang : ${namaLama}`);
    console.log(`- Kategori    : ${kategoriLama}`);
    console.log(`- Harga (Rp)  : ${formatRupiah(hargaLama)}`);
    console.log(`- Stok        : ${stokLama} unit`);
    console.log("(Tekan Enter tanpa mengetik apa pun untuk mempertahankan nilai lama)");

    // Input perubahan dengan dukungan Enter kosong untuk melewati kolom
    const namaBaru: string = (prompt(`Nama Barang baru [${namaLama}]: `) ?? "").trim();
    const kategoriBaru: string = (prompt(`Kategori baru [${kategoriLama}]: `) ?? "").trim();
    const hargaBaru: number = inputAngkaOpsional(
        `Harga baru (Rp) [${hargaLama}]: `,
        hargaLama,
        1,
        true
    );
    const stokBaru: number = inputAngkaOpsional(
        `Jumlah Stok baru [${stokLama}]: `,
        stokLama,
        0,
        true
    );

    let adaPerubahan: boolean = false;

    // Memperbarui hanya properti yang berubah
    if (namaBaru.length > 0 && namaBaru !== namaLama) {
        targetItem.nama = namaBaru;
        adaPerubahan = true;
    }
    if (kategoriBaru.length > 0 && kategoriBaru !== kategoriLama) {
        targetItem.kategori = kategoriBaru;
        adaPerubahan = true;
    }
    if (hargaBaru !== hargaLama) {
        targetItem.harga = hargaBaru;
        adaPerubahan = true;
    }
    if (stokBaru !== stokLama) {
        targetItem.stok = stokBaru;
        adaPerubahan = true;
    }

    if (!adaPerubahan) {
        console.log(`\nTidak ada perubahan yang dilakukan pada barang "${targetItem.nama}" (ID: ${targetItem.id}).`);
        return false;
    }

    // Operator aritmatika (-) untuk menghitung selisih perubahan harga dan stok
    const selisihStok: number = targetItem.stok - stokLama;
    const selisihHarga: number = targetItem.harga - hargaLama;
    jumlahOperasiBerhasil += 1;

    console.log(`\nBerhasil memperbarui data barang "${targetItem.nama}" (ID: ${targetItem.id}).`);

    if (selisihHarga > 0) {
        console.log(`Perubahan harga : naik ${formatRupiah(selisihHarga)}`);
    } else if (selisihHarga < 0) {
        console.log(`Perubahan harga : turun ${formatRupiah(Math.abs(selisihHarga))}`);
    }

    if (selisihStok > 0) {
        console.log(`Perubahan stok  : bertambah ${selisihStok} unit`);
    } else if (selisihStok < 0) {
        console.log(`Perubahan stok  : berkurang ${Math.abs(selisihStok)} unit`);
    }

    return true;
}

// =========================================================================
// 6. FITUR DELETE (HAPUS BARANG DENGAN KONFIRMASI Y/N)
// =========================================================================

// Fungsi menghapus barang berdasarkan ID menggunakan findIndex dan splice
function hapusBarang(data: Sembako[]): boolean {
    console.log("\n--- HAPUS BARANG ---");

    if (data.length === 0) {
        console.log("Data stok toko masih kosong. Tidak ada barang yang dapat dihapus.");
        return false;
    }

    const idTarget: string = inputWajibTeks("Masukkan ID Barang yang ingin dihapus: ").toUpperCase();
    // Operasi array findIndex untuk menemukan indeks item
    const indexTarget: number = data.findIndex(
        (item) => item.id.toUpperCase() === idTarget
    );

    if (indexTarget === -1) {
        console.log(`Barang dengan ID "${idTarget}" tidak ditemukan.`);
        return false;
    }

    const barangDihapus: Sembako | undefined = data[indexTarget];
    if (!barangDihapus) {
        console.log("Barang tidak ditemukan.");
        return false;
    }

    console.log(`\nBarang yang akan dihapus: [${barangDihapus.id}] ${barangDihapus.nama} (Stok: ${barangDihapus.stok} unit)`);

    // Validasi konfirmasi hapus agar hanya menerima Y/Ya atau N/Tidak
    let konfirmasi: string = "";
    while (konfirmasi !== "y" && konfirmasi !== "ya" && konfirmasi !== "n" && konfirmasi !== "tidak") {
        konfirmasi = (prompt("Yakin ingin menghapus barang ini? (Y/N): ") ?? "").trim().toLowerCase();
        if (konfirmasi !== "y" && konfirmasi !== "ya" && konfirmasi !== "n" && konfirmasi !== "tidak") {
            console.log("Input tidak valid! Ketik Y untuk menghapus atau N untuk membatalkan.");
        }
    }

    // Operator perbandingan (!==) dan logika (&&) untuk memeriksa pembatalan
    if (konfirmasi !== "y" && konfirmasi !== "ya") {
        console.log("Penghapusan dibatalkan.");
        return false;
    }

    // Operasi array splice untuk menghapus item dari array utama
    data.splice(indexTarget, 1);
    jumlahOperasiBerhasil += 1;
    console.log(`Barang "${barangDihapus.nama}" (ID: ${barangDihapus.id}) berhasil dihapus dari stok.`);
    return true;
}

// =========================================================================
// 7. FITUR SEARCH (KATA KUNCI CASE-INSENSITIVE + FILTER TAMBAHAN)
// =========================================================================

// Fungsi pencarian barang menggunakan filter, kata kunci (ID/Nama/Kategori), dan filter tambahan
function cariBarang(data: Sembako[]): void {
    console.log("\n--- CARI BARANG SEMBAKO ---");

    if (data.length === 0) {
        console.log("Data stok toko masih kosong. Tidak ada barang yang dapat dicari.");
        return;
    }

    // Kata kunci boleh dikosongkan jika pengguna ingin menyaring lewat filter tambahan saja
    const kataKunciRaw: string = (prompt("Kata kunci ID/Nama/Kategori (Enter untuk lewati): ") ?? "").trim();
    const kataKunci: string = kataKunciRaw.toLowerCase();

    console.log("\nPilih Filter Tambahan:");
    console.log("1. Filter berdasarkan Kategori");
    console.log("2. Filter berdasarkan Rentang Harga");
    console.log("3. Filter berdasarkan Status Stok (HABIS/MENIPIS/AMAN)");
    console.log("4. Tanpa filter tambahan (hanya kata kunci)");

    const pilihanFilter: string = (prompt("Pilih filter (1-4): ") ?? "").trim();

    let kategoriFilter: string = "";
    let hargaMin: number = 0;
    let hargaMax: number = Number.MAX_SAFE_INTEGER;
    let statusFilter: string = "";
    let keteranganFilter: string = "Tanpa filter tambahan";

    // Seleksi switch kedua (4 case + default) untuk mengatur kriteria filter tambahan
    switch (pilihanFilter) {
        case "1": {
            const daftarKategori: string[] = dapatkanKategoriUnik(data);
            console.log("\nKategori yang tersedia:");

            // Pengulangan FOR klasik untuk mencetak daftar kategori bernomor
            for (let i: number = 0; i < daftarKategori.length; i++) {
                console.log(`${i + 1}. ${daftarKategori[i]}`);
            }

            // Pengguna dapat memasukkan nomor urut atau mengetik nama kategori langsung
            const inputKategori: string = inputWajibTeks("Masukkan nomor atau nama kategori: ");
            const nomorKategori: number = Number(inputKategori);
            const isNomorValid: boolean =
                Number.isInteger(nomorKategori) &&
                nomorKategori >= 1 &&
                nomorKategori <= daftarKategori.length;

            if (isNomorValid) {
                const kategoriTerpilih: string | undefined = daftarKategori[nomorKategori - 1];
                kategoriFilter = (kategoriTerpilih ?? inputKategori).toLowerCase();
            } else {
                kategoriFilter = inputKategori.toLowerCase();
            }

            keteranganFilter = `Kategori = "${kategoriFilter}"`;
            break;
        }
        case "2": {
            hargaMin = inputAngkaOpsional("Masukkan harga minimum (Rp, Enter = 0): ", 0, 0, true);
            hargaMax = inputAngkaOpsional(
                "Masukkan harga maksimum (Rp, Enter = tanpa batas): ",
                Number.MAX_SAFE_INTEGER,
                0,
                true
            );

            // Validasi agar batas maksimum tidak lebih kecil dari batas minimum
            while (hargaMax < hargaMin) {
                console.log(`Harga maksimum tidak boleh kurang dari harga minimum (${formatRupiah(hargaMin)})!`);
                hargaMax = inputAngkaOpsional(
                    "Masukkan harga maksimum (Rp, Enter = tanpa batas): ",
                    Number.MAX_SAFE_INTEGER,
                    0,
                    true
                );
            }

            const labelMax: string = hargaMax === Number.MAX_SAFE_INTEGER
                ? "Tanpa batas"
                : formatRupiah(hargaMax);
            keteranganFilter = `Rentang Harga = ${formatRupiah(hargaMin)} s.d. ${labelMax}`;
            break;
        }
        case "3": {
            console.log("\nPilihan Status Stok:");
            console.log("1. HABIS (stok = 0)");
            console.log(`2. MENIPIS (stok 1 - ${BATAS_STOK_MENIPIS})`);
            console.log(`3. AMAN (stok > ${BATAS_STOK_MENIPIS})`);

            let kodeStatus: string = "";
            while (kodeStatus !== "1" && kodeStatus !== "2" && kodeStatus !== "3") {
                kodeStatus = (prompt("Pilih status (1-3): ") ?? "").trim();
                if (kodeStatus !== "1" && kodeStatus !== "2" && kodeStatus !== "3") {
                    console.log("Pilihan status tidak valid! Masukkan angka 1, 2, atau 3.");
                }
            }

            if (kodeStatus === "1") {
                statusFilter = "HABIS";
            } else if (kodeStatus === "2") {
                statusFilter = "MENIPIS";
            } else {
                statusFilter = "AMAN";
            }

            keteranganFilter = `Status Stok = ${statusFilter}`;
            break;
        }
        case "4": {
            if (kataKunci === "") {
                console.log("Kata kunci dan filter tambahan tidak boleh sama-sama kosong!");
                return;
            }
            break;
        }
        default: {
            console.log("Pilihan filter tidak valid! Pencarian dibatalkan.");
            return;
        }
    }

    // Operasi array filter untuk mencocokkan kata kunci (case-insensitive) sekaligus filter aktif
    const hasilPencarian: Sembako[] = data.filter((item) => {
        const cocokKataKunci: boolean =
            kataKunci === "" ||
            item.id.toLowerCase().includes(kataKunci) ||
            item.nama.toLowerCase().includes(kataKunci) ||
            item.kategori.toLowerCase().includes(kataKunci);

        let cocokFilter: boolean = true;

        if (pilihanFilter === "1") {
            cocokFilter = item.kategori.toLowerCase() === kategoriFilter;
        } else if (pilihanFilter === "2") {
            cocokFilter = item.harga >= hargaMin && item.harga <= hargaMax;
        } else if (pilihanFilter === "3") {
            cocokFilter = tentukanStatusStok(item.stok) === statusFilter;
        }

        return cocokKataKunci && cocokFilter;
    });

    console.log("\n========== HASIL PENCARIAN ==========");
    console.log(`Kata kunci      : ${kataKunciRaw === "" ? "(Semua)" : kataKunciRaw}`);
    console.log(`Filter aktif    : ${keteranganFilter}`);
    console.log(`Jumlah ditemukan: ${hasilPencarian.length} barang`);

    if (hasilPencarian.length === 0) {
        console.log("Barang yang sesuai kriteria pencarian tidak ditemukan.");
        return;
    }

    tampilkanTabelBarang(hasilPencarian);
}

// =========================================================================
// 8. PROGRAM UTAMA (LOOP MENU UTAMA)
// =========================================================================

let isRunning: boolean = true;
tampilkanHeaderAplikasi();

// Pengulangan utama menu hingga pengguna memilih opsi keluar (0)
while (isRunning) {
    tampilkanMenuUtama();
    const menu: string = (prompt("Pilih menu (0-6): ") ?? "").trim();

    // Seleksi switch utama (7 case + default) dengan break pada setiap cabang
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
            // Menjalankan fitur Read Detail berdasarkan ID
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
            // Menjalankan fitur Search (kata kunci + filter tambahan)
            cariBarang(stokToko);
            break;
        case "0":
            console.log(`\nTotal operasi perubahan data berhasil pada sesi ini: ${jumlahOperasiBerhasil}`);
            console.log(`Terima kasih telah menggunakan Aplikasi ${NAMA_TOKO}. Tutup toko!`);
            isRunning = false;
            break;
        default:
            console.log("\nPilihan salah! Masukkan angka 0 sampai 6.");
            break;
    }
}