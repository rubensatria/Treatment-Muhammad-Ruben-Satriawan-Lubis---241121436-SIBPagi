const daftarLayanan = ['Konsultasi Akademik', 'Surat Keterangan', 'Permohonan Cuti', 'Lainnya'];

function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
    }[tag]));
}


function getBadgeClass(layanan) {
    switch (layanan) {
        case 'Konsultasi Akademik': return 'badge-blue';
        case 'Surat Keterangan': return 'badge-green';
        case 'Permohonan Cuti': return 'badge-yellow';
        default: return 'badge-purple';
    }
}


function tampilkanAlert(pesan, tipe) {
    const alertEl = document.getElementById('alert');
    if (!alertEl) {
        alert(pesan); 
        return;
    }
    
    alertEl.innerHTML = pesan;
    alertEl.className = `alert alert-${tipe} show-alert`;
    

    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => {
        alertEl.classList.remove('show-alert');
    }, 4000);
}

function validasiForm() {
    const nama = document.getElementById("nama").value.trim();
    const nim = document.getElementById("nim").value.trim();
    const layanan = document.getElementById("layanan").value.trim();
    const keterangan = document.getElementById("keterangan").value.trim();
    if (nama === '' || nim === '' || layanan === '' || keterangan === '') {
        tampilkanAlert("❌ Semua form wajib diisi!", "error");
        return false; // 
    }

    return { nama, nim, layanan, keterangan };
}

const formInput = document.getElementById("dataForm");
if (formInput) {
    formInput.addEventListener("submit", function(event) {
        event.preventDefault();

        const dataInput = validasiForm();
        if (!dataInput) return;

        const { nama, nim, layanan, keterangan } = dataInput;
        
        const editId = formInput.dataset.editId;
        
        let dataLama = localStorage.getItem("silama_data");
        let arrayData = dataLama ? JSON.parse(dataLama) : [];

        if (editId) {
            arrayData = arrayData.map(item => {
                if (item.id === parseInt(editId)) {
                    return { ...item, nama, nim, layanan, keterangan };
                }
                return item;
            });
            
            localStorage.setItem("silama_data", JSON.stringify(arrayData));
            tampilkanAlert("✅ Data permohonan berhasil diperbarui! Mengalihkan...", "success");
          
            setTimeout(() => {
                window.location.href = "table.html";
            }, 1500);
            
        } else {
            const dataBaru = {
                id: Date.now(),
                nama: nama,
                nim: nim,
                layanan: layanan,
                keterangan: keterangan,
                waktu: new Date().toLocaleDateString('id-ID')
            };

            arrayData.push(dataBaru);
            localStorage.setItem("silama_data", JSON.stringify(arrayData));
            
            formInput.reset();
            tampilkanAlert("✅ Data berhasil disimpan! Silakan cek halaman Tabel Data.", "success");
        }
    });

    document.getElementById("resetBtn").addEventListener("click", function() {
        formInput.reset();
    });
}

function tampilkanTabel() {
    const tableBody = document.getElementById("tableBody");
    const tableWrapper = document.getElementById("tableWrapper");
    const noData = document.getElementById("noData");
    const dataCount = document.getElementById("dataCount");
    
    if (!tableBody || !tableWrapper || !noData) return; 

    let dataLama = localStorage.getItem("silama_data");
    let arrayData = dataLama ? JSON.parse(dataLama) : [];

    if (dataCount) dataCount.innerHTML = `Total: <strong>${arrayData.length}</strong> data tercatat`;

    if (arrayData.length === 0) {
        tableWrapper.classList.add("hidden");
        noData.classList.remove("hidden");
        return;
    }

    tableWrapper.classList.remove("hidden");
    noData.classList.add("hidden");
    tableBody.innerHTML = ""; 

    for (let i = 0; i < arrayData.length; i++) {
        let item = arrayData[i];
        let tr = document.createElement("tr");

        let layananClass = getBadgeClass(item.layanan);

        tr.innerHTML = `
            <td>${i + 1}</td>
            <td><strong style="color: white;">${escapeHTML(item.nama)}</strong></td>
            <td style="color: #34d399;">${escapeHTML(item.nim)}</td>
            <td><span class="badge ${layananClass}">${escapeHTML(item.layanan)}</span></td>
            <td>${escapeHTML(item.keterangan)}</td>
            <td>${item.waktu.split(',')[0]}</td>
            <td>
                <div style="display: flex; gap: 8px;">
                    <button class="btn btn-outline btn-sm" style="border-color: rgba(245, 158, 11, 0.4); color: #fbbf24;" onclick="window.location.href='index.html?editId=${item.id}'">✏️ Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="hapusDataSatu(${item.id})">🗑️ Hapus</button>
                </div>
            </td>
        `;
        tableBody.appendChild(tr);
    }
}

function hapusDataSatu(idData) {
    if (confirm("Apakah Anda yakin ingin menghapus data ini?")) {
        let dataLama = localStorage.getItem("silama_data");
        let arrayData = dataLama ? JSON.parse(dataLama) : [];

        let dataBaru = arrayData.filter(item => item.id !== idData);

        localStorage.setItem("silama_data", JSON.stringify(dataBaru));
        tampilkanTabel(); 
        tampilkanAlert("🗑️ Data berhasil dihapus!", "success");
    }
}

const tombolHapusSemua = document.getElementById("clearAll");
if (tombolHapusSemua) {
    tombolHapusSemua.addEventListener("click", function() {
        if (confirm("Yakin ingin menghapus SEMUA data? Tindakan ini tidak dapat dibatalkan.")) {
            localStorage.removeItem("silama_data");
            tampilkanTabel();
            tampilkanAlert("🗑️ Semua data berhasil dibersihkan!", "success");
        }
    });
}

document.addEventListener("DOMContentLoaded", function() {
    tampilkanTabel();
    const formInputEl = document.getElementById("dataForm");
    if (formInputEl) {
        const urlParams = new URLSearchParams(window.location.search);
        const editId = urlParams.get('editId');

        if (editId) {
            let dataLama = localStorage.getItem("silama_data");
            let arrayData = dataLama ? JSON.parse(dataLama) : [];
            const dataDipilih = arrayData.find(item => item.id == parseInt(editId));

            if (dataDipilih) {
                document.getElementById("nama").value = dataDipilih.nama;
                document.getElementById("nim").value = dataDipilih.nim;
                document.getElementById("layanan").value = dataDipilih.layanan;
                document.getElementById("keterangan").value = dataDipilih.keterangan;

                document.querySelector(".page-title").innerHTML = "📝 Edit Data Layanan";
                document.querySelector(".btn-primary").innerHTML = "💾 Update Data";
                
               
                formInputEl.dataset.editId = editId;
            }
        }
    }
});