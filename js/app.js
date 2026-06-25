/* ================================
   JAVASCRIPT — SILAMA
   DOM, Event Handling, CRUD (Tambah & Tampil), localStorage
   ================================ */

// ════════════════════════════════
// DATA LAYER (localStorage)
// ════════════════════════════════
// fungsi untuk mengambil data dari localStorage
function getData() {
    // ambil data mentah dari local storage dengan key 'silama_data' (key yang sama ketika simpan data)
    const raw = localStorage.getItem('silama_data');
    // jika data ada, parsing data dari json ke array objek, jika tidak ada kembalikan array kosong
    return raw ? JSON.parse(raw) : [];
}

// fungsi untuk menyimpan data ke localStorage
function saveData(data) {
    // simpan data ke local storage dengan key 'silama_data' setelah mengubahnya menjadi json = string
    localStorage.setItem('silama_data', JSON.stringify(data));
}

// daftar jenis layanan yang tersedia (referensi, dipakai untuk badge warna)
const daftarLayanan = ['Konsultasi Akademik', 'Surat Keterangan', 'Permohonan Cuti', 'Lainnya'];


// ════════════════════════════════
// HELPERS (Fungsi Pembantu)
// ════════════════════════════════
// fungsi untuk meng-escape karakter html yang berbahaya, supaya aman dari serangan XSS
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, function (tag) {
        const mapKarakter = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        };
        return mapKarakter[tag];
    });
}

// fungsi untuk menentukan class badge warna sesuai jenis layanan
function getBadgeClass(layanan) {
    switch (layanan) {
        case 'Konsultasi Akademik': return 'badge-blue';
        case 'Surat Keterangan': return 'badge-green';
        case 'Permohonan Cuti': return 'badge-yellow';
        default: return 'badge-purple';
    }
}

// fungsi untuk menampilkan notifikasi alert di bagian atas halaman
function tampilkanAlert(pesan, tipe) {
    const alertEl = document.getElementById('alert');
    if (!alertEl) {
        alert(pesan);
        return;
    }

    alertEl.innerHTML = pesan;
    alertEl.className = 'alert alert-' + tipe + ' show-alert';

    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(function () {
        alertEl.classList.remove('show-alert');
    }, 4000);
}


// ════════════════════════════════
// FORM HANDLING (TAMBAH DATA)
// ════════════════════════════════
// fungsi untuk validasi semua field form sebelum data disimpan
function validasiForm() {
    const nama = document.getElementById('nama').value.trim();
    const nim = document.getElementById('nim').value.trim();
    const layanan = document.getElementById('layanan').value.trim();
    const keterangan = document.getElementById('keterangan').value.trim();

    // semua field wajib diisi, kalau ada yang kosong tampilkan alert dan hentikan proses
    if (nama === '' || nim === '' || layanan === '' || keterangan === '') {
        tampilkanAlert('❌ Semua form wajib diisi!', 'error');
        return false;
    }

    return { nama: nama, nim: nim, layanan: layanan, keterangan: keterangan };
}

// fungsi untuk inisialisasi form input, menangani proses tambah data baru
function initForm() {
    // ambil referensi elemen form dengan id 'dataForm'
    const form = document.getElementById('dataForm');
    if (!form) return; // jika form tidak ditemukan, hentikan eksekusi

    // Event Listener: Submit Form
    form.addEventListener('submit', function (event) {
        event.preventDefault(); // cegah form submit secara default yang menyebabkan halaman reload

        const dataInput = validasiForm();
        if (!dataInput) return;

        // ── CRUD LOGIKA: TAMBAH DATA BARU (CREATE) ──
        const data = getData();

        const item = {
            id: Date.now(), // timestamp dipakai sebagai id unik
            nama: dataInput.nama,
            nim: dataInput.nim,
            layanan: dataInput.layanan,
            keterangan: dataInput.keterangan,
            waktu: new Date().toLocaleDateString('id-ID')
        };

        // tambahkan data baru ke dalam array data yang sudah ada, lalu simpan ke local storage
        data.push(item);
        saveData(data);

        form.reset();
        tampilkanAlert('✅ Data berhasil disimpan! Silakan cek halaman Tabel Data.', 'success');
    });

    // Event Listener: Tombol Reset
    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', function () {
            form.reset();
        });
    }
}


// ════════════════════════════════
// TABEL DATA (READ)
// ════════════════════════════════
// fungsi untuk menampilkan seluruh data ke dalam tabel
function tampilkanTabel() {
    const tableBody = document.getElementById('tableBody');
    const tableWrapper = document.getElementById('tableWrapper');
    const noData = document.getElementById('noData');
    const dataCount = document.getElementById('dataCount');

    if (!tableBody || !tableWrapper || !noData) return; // bukan halaman tabel, hentikan eksekusi

    const data = getData();

    if (dataCount) {
        dataCount.innerHTML = 'Total: <strong>' + data.length + '</strong> data tercatat';
    }

    // kalau data masih kosong, tampilkan empty state dan sembunyikan tabel
    if (data.length === 0) {
        tableWrapper.classList.add('hidden');
        noData.classList.remove('hidden');
        return;
    }

    tableWrapper.classList.remove('hidden');
    noData.classList.add('hidden');
    tableBody.innerHTML = '';

    for (let i = 0; i < data.length; i++) {
        const item = data[i];
        const tr = document.createElement('tr');
        const layananClass = getBadgeClass(item.layanan);

        tr.innerHTML =
            '<td>' + (i + 1) + '</td>' +
            '<td><strong style="color: white;">' + escapeHTML(item.nama) + '</strong></td>' +
            '<td style="color: #34d399;">' + escapeHTML(item.nim) + '</td>' +
            '<td><span class="badge ' + layananClass + '">' + escapeHTML(item.layanan) + '</span></td>' +
            '<td>' + escapeHTML(item.keterangan) + '</td>' +
            '<td>' + item.waktu.split(',')[0] + '</td>';

        tableBody.appendChild(tr);
    }
}


// ════════════════════════════════
// INIT (Inisialisasi)
// ════════════════════════════════
document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('dataForm')) {
        initForm(); // halaman input data (index.html)
    }
    else if (document.getElementById('tableBody')) {
        tampilkanTabel(); // halaman tabel data (table.html)
    }
});
