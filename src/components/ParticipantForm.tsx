import React, { useState } from 'react';
import { UserRound } from 'lucide-react';
import type { DataPeserta, StatusPeserta } from '../types/game';

const STATUS_OPTIONS: StatusPeserta[] = ['Murid', 'Mahasiswa', 'Guru', 'Dosen', 'Umum'];

interface ParticipantFormProps {
  onSubmit: (data: DataPeserta) => void;
}

const inputClass =
  'w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white';

const ParticipantForm: React.FC<ParticipantFormProps> = ({ onSubmit }) => {
  const [form, setForm] = useState<DataPeserta>({
    nama: '',
    status: 'Murid',
    instansi: '',
    kecamatan: '',
    kabupaten: '',
    provinsi: '',
  });
  const [error, setError] = useState('');

  const set = (key: keyof DataPeserta, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const kosong =
      !form.nama.trim() ||
      !form.instansi.trim() ||
      !form.kecamatan.trim() ||
      !form.kabupaten.trim() ||
      !form.provinsi.trim();
    if (kosong) {
      setError('Semua kolom wajib diisi.');
      return;
    }
    setError('');
    onSubmit({
      nama: form.nama.trim(),
      status: form.status,
      instansi: form.instansi.trim(),
      kecamatan: form.kecamatan.trim(),
      kabupaten: form.kabupaten.trim(),
      provinsi: form.provinsi.trim(),
    });
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserRound className="w-7 h-7 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Data Peserta</h2>
          <p className="text-gray-600 mt-2">
            Isi identitas Anda terlebih dahulu sebelum memulai tes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="nama" className="block text-sm font-medium text-gray-700 mb-1">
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
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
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
            <label htmlFor="instansi" className="block text-sm font-medium text-gray-700 mb-1">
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="kecamatan" className="block text-sm font-medium text-gray-700 mb-1">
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
            </div>
            <div>
              <label htmlFor="kabupaten" className="block text-sm font-medium text-gray-700 mb-1">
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
            </div>
          </div>

          <div>
            <label htmlFor="provinsi" className="block text-sm font-medium text-gray-700 mb-1">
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
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              {error}
            </p>
          )}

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
