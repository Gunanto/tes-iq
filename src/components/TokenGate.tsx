// Gerbang token peserta — halaman pertama sebelum form identitas.
//
// Peserta memasukkan token 6 karakter yang dibagikan admin, lalu token
// diverifikasi ke server. Hanya token yang valid yang bisa lanjut ke
// form identitas dan tes. Token yang sama juga diverifikasi ulang oleh
// server saat attempt dibuat (verifikasi di sini saja tidak cukup).
import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { verifyParticipantToken } from '../api';

interface TokenGateProps {
  onVerified: (token: string) => void;
}

const TokenGate: React.FC<TokenGateProps> = ({ onVerified }) => {
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = token.trim().toUpperCase();
    if (value.length !== 6) {
      setError('Token terdiri dari 6 karakter.');
      return;
    }
    setChecking(true);
    setError('');
    try {
      const valid = await verifyParticipantToken(value);
      if (!valid) {
        setError('Token tidak valid. Periksa kembali token dari admin.');
        return;
      }
      onVerified(value);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tidak dapat memeriksa token.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto px-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
            <KeyRound className="w-7 h-7 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-100">Masukkan Token Tes</h2>
          <p className="text-gray-600 dark:text-slate-300 mt-2 text-sm">
            Masukkan token 6 karakter yang dibagikan admin untuk mengikuti tes ini.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={token}
            onChange={(e) =>
              setToken(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))
            }
            placeholder="Contoh: A1B2C3"
            autoComplete="off"
            className="w-full border border-gray-300 dark:border-slate-600 rounded-lg px-4 py-3 text-center text-xl sm:text-2xl font-mono tracking-[0.15em] sm:tracking-[0.3em] uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400"
          />
          {error && (
            <p className="text-sm text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg px-4 py-3">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={checking}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-60"
          >
            {checking ? 'Memeriksa...' : 'Lanjut'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TokenGate;
