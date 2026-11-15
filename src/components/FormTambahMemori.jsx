import { useState } from 'react';

// Props: daftarKategori (array), memoriDiedit (object atau null), onSimpan (function), onBatal (function)
// Form ini dipakai untuk dua mode: tambah memori baru, atau edit memori yang sudah ada.
function FormTambahMemori({ daftarKategori, memoriDiedit, onSimpan, onBatal }) {
  const modeEdit = Boolean(memoriDiedit);

  // Controlled component: nilai awal diisi dari memoriDiedit saat mode edit
  const [judul, setJudul] = useState(modeEdit ? memoriDiedit.judul : '');
  const [tanggal, setTanggal] = useState(modeEdit ? memoriDiedit.tanggal : '');
  const [kategori, setKategori] = useState(modeEdit ? memoriDiedit.kategori : '');
  const [jenis, setJenis] = useState(modeEdit ? memoriDiedit.jenis : 'Foto');
  const [deskripsi, setDeskripsi] = useState(modeEdit ? memoriDiedit.deskripsi : '');
  const [pesanError, setPesanError] = useState('');
  const [sedangMengirim, setSedangMengirim] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); // cegah halaman reload

    // Validasi sederhana di sisi frontend
    if (judul.trim() === '' || tanggal === '' || kategori === '' || deskripsi.trim() === '') {
      setPesanError('Judul, tanggal, kategori, dan deskripsi wajib diisi.');
      return;
    }

    setSedangMengirim(true);
    const hasil = await onSimpan({
      judul: judul.trim(),
      tanggal,
      kategori,
      jenis,
      deskripsi: deskripsi.trim(),
    });
    setSedangMengirim(false);

    // Jika server menolak (validasi backend, duplikat, dll), tampilkan pesannya
    if (hasil) {
      setPesanError(hasil);
      return;
    }

    // Berhasil: kosongkan form (mode edit akan otomatis diganti form kosong oleh App)
    setPesanError('');
    if (!modeEdit) {
      setJudul('');
      setTanggal('');
      setKategori('');
      setJenis('Foto');
      setDeskripsi('');
    }
  };

  return (
    <form id="form-memori" className="form-tambah" onSubmit={handleSubmit} noValidate>
      <h2>{modeEdit ? 'Edit Memori' : 'Tambah Memori Baru'}</h2>

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="judul">Judul Memori</label>
          <input
            id="judul"
            type="text"
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            placeholder="Contoh: Makan Malam Keluarga"
          />
        </div>

        <div className="form-field">
          <label htmlFor="tanggal">Tanggal</label>
          <input
            id="tanggal"
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="kategori">Kategori</label>
          <select
            id="kategori"
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
          >
            <option value="">-- Pilih kategori --</option>
            {daftarKategori.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="jenis">Jenis</label>
          <select id="jenis" value={jenis} onChange={(e) => setJenis(e.target.value)}>
            <option value="Foto">Foto</option>
            <option value="Video">Video</option>
          </select>
        </div>

        <div className="form-field form-field-penuh">
          <label htmlFor="deskripsi">Deskripsi</label>
          <textarea
            id="deskripsi"
            rows="3"
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Ceritakan momen ini..."
          />
        </div>
      </div>

      {pesanError && (
        <p className="pesan-error" role="alert">
          {pesanError}
        </p>
      )}

      <div className="form-aksi">
        <button type="submit" className="btn btn-tambah" disabled={sedangMengirim}>
          {sedangMengirim ? 'Menyimpan...' : modeEdit ? 'Simpan Perubahan' : 'Tambah'}
        </button>
        {modeEdit && (
          <button type="button" className="btn btn-batal" onClick={onBatal}>
            Batal
          </button>
        )}
      </div>
    </form>
  );
}

export default FormTambahMemori;
