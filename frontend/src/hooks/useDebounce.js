import { useEffect, useState } from 'react';

// Debounce: nilai baru baru "dilepas" setelah pengguna berhenti mengubahnya selama `jeda` milidetik.
// Dipakai pada kotak pencarian supaya penyaringan tidak diproses di setiap ketikan.
export function useDebounce(nilai, jeda = 300) {
  const [nilaiTertunda, setNilaiTertunda] = useState(nilai);

  useEffect(() => {
    const pewaktu = setTimeout(() => setNilaiTertunda(nilai), jeda);
    // Jika nilai berubah lagi sebelum jeda habis, pewaktu lama dibatalkan
    return () => clearTimeout(pewaktu);
  }, [nilai, jeda]);

  return nilaiTertunda;
}
