import React, { useState } from 'react';
import { UserRound } from 'lucide-react';
import type { DataPeserta, StatusPeserta } from '../types/game';

const STATUS_OPTIONS: StatusPeserta[] = ['Murid', 'Mahasiswa', 'Guru', 'Dosen', 'Umum'];

// Validasi panjang minimal: nama dan wilayah minimal 3 HURUF — dihitung
// HANYA dari hurufnya (Unicode \p{L}); spasi, angka, dan tanda baca tidak
// dihitung. Jadi "A A" (2 huruf) dan "123" (0 huruf) ditolak, sementara
// "A B C" (3 huruf), "Abi", dan "Ibu"/"Kao" diterima. Instansi tetap hanya
// wajib diisi, tanpa batas minimal baru.
const FIELD_LABELS: Record<keyof DataPeserta, string> = {
  nama: 'Nama',
  status: 'Status',
  instansi: 'Instansi',
  kecamatan: 'Kecamatan',
  kabupaten: 'Kabupaten',
  provinsi: 'Provinsi',
};
const MIN_3_FIELDS: (keyof DataPeserta)[] = ['nama', 'kecamatan', 'kabupaten', 'provinsi'];

interface ParticipantFormProps {
  onSubmit: (data: DataPeserta) => void;
}

const inputClass =
  'w-full border border-gray-300 dark:border-slate-600 rounded-lg px-4 py-3 text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-slate-700 placeholder:text-gray-400 dark:placeholder:text-slate-400';

const ParticipantForm: React.FC<ParticipantFormProps> = ({ onSubmit }) => {
  const [form, setForm] = useState<DataPeserta>({
    nama: '',
    status: 'Murid',
    instansi: '',
    kecamatan: '',
    kabupaten: '',
    provinsi: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof DataPeserta, string>>>(
    {},
  );

  const set = (key: keyof DataPeserta, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Hapus error kolom itu begitu peserta mulai memperbaikinya.
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const values: DataPeserta = {
      nama: form.nama.trim(),
      status: form.status,
      instansi: form.instansi.trim(),
      kecamatan: form.kecamatan.trim(),
      kabupaten: form.kabupaten.trim(),
      provinsi: form.provinsi.trim(),
    };
    const errors: Partial<Record<keyof DataPeserta, string>> = {};
    const countLetters = (s: string): number => (s.match(/\p{L}/gu) ?? []).length;
    (Object.keys(values) as (keyof DataPeserta)[]).forEach((key) => {
      if (key === 'status') return;
      const label = FIELD_LABELS[key];
      if (!values[key]) {
        errors[key] = `${label} wajib diisi.`;
      } else if (MIN_3_FIELDS.includes(key) && countLetters(values[key]) < 3) {
        errors[key] = `${label} minimal 3 huruf.`;
      }
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;
    onSubmit(values);
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserRound className="w-7 h-7 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-100">Data Peserta</h2>
          <p className="text-gray-600 dark:text-slate-300 mt-2">
            Isi identitas Anda terlebih dahulu sebelum memulai tes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="nama" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              Nama Lengkap
            </label>
            <input
              id="nama"
              type="text"
              value={form.nama}
              onChange={(e) => set('nama', e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className={inputClass}
            />
            {fieldErrors.nama && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{fieldErrors.nama}</p>
            )}
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              Status
            </label>
            <select
              id="status"
              value={form.status}
              onChange={(e) => set('status', e.target.value as StatusPeserta)}
              className={inputClass}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="instansi" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              Instansi
            </label>
            <input
              id="instansi"
              type="text"
              value={form.instansi}
              onChange={(e) => set('instansi', e.target.value)}
              placeholder="Contoh: SMP Negeri 1 Punggur"
              className={inputClass}
            />
            {fieldErrors.instansi && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{fieldErrors.instansi}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="kecamatan" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                Kecamatan
              </label>
              <input
                id="kecamatan"
                type="text"
                value={form.kecamatan}
                onChange={(e) => set('kecamatan', e.target.value)}
                placeholder="Contoh: Punggur"
                className={inputClass}
              />
              {fieldErrors.kecamatan && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">{fieldErrors.kecamatan}</p>
              )}
            </div>
            <div>
              <label htmlFor="kabupaten" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                Kabupaten
              </label>
              <input
                id="kabupaten"
                type="text"
                value={form.kabupaten}
                onChange={(e) => set('kabupaten', e.target.value)}
                placeholder="Contoh: Lampung Tengah"
                className={inputClass}
              />
              {fieldErrors.kabupaten && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">{fieldErrors.kabupaten}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="provinsi" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              Provinsi
            </label>
            <input
              id="provinsi"
              type="text"
              value={form.provinsi}
              onChange={(e) => set('provinsi', e.target.value)}
              placeholder="Contoh: Lampung"
              className={inputClass}
            />
            {fieldErrors.provinsi && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{fieldErrors.provinsi}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Lanjut Pilih Level
          </button>
        </form>
      </div>
    </div>
  );
};

export default ParticipantForm;
