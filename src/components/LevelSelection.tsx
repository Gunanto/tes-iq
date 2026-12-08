import React, { useEffect, useState } from 'react';
import { Brain, Star, Crown, Flame, Sparkles, Bot, Lock, Infinity as InfinityIcon } from 'lucide-react';
import type { Level, LevelInfo } from '../types/game';
import { fetchLevels } from '../api';

interface LevelSelectionProps {
  onSelectLevel: (level: Level) => void;
}

const LEVEL_META: Record<Level, { description: string; icon: typeof Brain; color: string; difficulty: string }> = {
  1: {
    description: 'Pola sederhana dengan perubahan dasar',
    icon: Brain,
    color: 'from-green-400 to-green-600',
    difficulty: 'Mudah',
  },
  2: {
    description: 'Beberapa aturan pola dan perubahan',
    icon: Star,
    color: 'from-yellow-400 to-orange-500',
    difficulty: 'Sedang',
  },
  3: {
    description: 'Pola rumit dengan banyak variabel',
    icon: Crown,
    color: 'from-red-400 to-purple-600',
    difficulty: 'Sulit',
  },
  4: {
    description: 'Perubahan multi-dimensi dengan pola berulang',
    icon: Flame,
    color: 'from-red-600 to-black',
    difficulty: 'Neraka',
  },
  5: {
    description: 'Hubungan matematika abstrak lintas dimensi',
    icon: Sparkles,
    color: 'from-purple-600 to-indigo-900',
    difficulty: 'Khayangan',
  },
  6: {
    description: 'Perubahan rekursif multi-variabel yang sangat rumit',
    icon: Bot,
    color: 'from-gray-800 to-black',
    difficulty: 'AI',
  },
  7: {
    description: 'Tiga aturan sekaligus: XOR, deret ganda, dan pola bersarang',
    icon: InfinityIcon,
    color: 'from-fuchsia-500 to-violet-800',
    difficulty: 'Singularitas',
  },
};

const LevelSelection: React.FC<LevelSelectionProps> = ({ onSelectLevel }) => {
  const [levels, setLevels] = useState<LevelInfo[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLevels()
      .then(setLevels)
      .catch(() => setError('Tidak dapat memuat daftar level. Pastikan server berjalan.'));
  }, []);

  if (error) {
    return (
      <div className="max-w-xl mx-auto bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 text-center">
        <p className="text-red-600 dark:text-red-400">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Muat Ulang
        </button>
      </div>
    );
  }

  if (!levels) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {levels.map((level) => {
          const meta = LEVEL_META[level.level];
          const IconComponent = meta.icon;
          const available = level.available;
          return (
            <div
              key={level.level}
              onClick={() => available && onSelectLevel(level.level)}
              className={`bg-white dark:bg-slate-800 rounded-2xl shadow-lg overflow-hidden relative ${
                available
                  ? 'hover:shadow-xl transition-all duration-300 cursor-pointer group'
                  : 'opacity-70 cursor-not-allowed'
              }`}
            >
              {!available && (
                <div className="absolute top-4 right-4 z-10 flex items-center gap-1 bg-gray-800 text-white text-xs px-2 py-1 rounded-full font-medium">
                  <Lock className="w-3 h-3" />
                  Tutup
                </div>
              )}
              <div className={`bg-gradient-to-r ${meta.color} p-6 text-white relative`}>
                <div className="flex items-center justify-between mb-4">
                  <IconComponent className="w-8 h-8" />
                  <span className="text-sm font-medium opacity-90">{meta.difficulty}</span>
                </div>
                <h3 className="text-2xl font-bold mb-2">{level.name}</h3>
                <p className="text-sm opacity-90">{meta.description}</p>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {Array.from({ length: 9 }, (_, i) => (
                    <div
                      key={i}
                      className={`w-8 h-8 rounded border-2 ${
                        i === 8
                          ? 'border-dashed border-gray-300 dark:border-slate-500 bg-gray-50 dark:bg-slate-700/50'
                          : 'border-gray-200 dark:border-slate-600 bg-gray-100 dark:bg-slate-700'
                      }`}
                    >
                      {i !== 8 && (
                        <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400 dark:from-slate-500 dark:to-slate-600 rounded-sm"></div>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  disabled={!available}
                  className={`w-full py-3 px-4 rounded-lg transition-colors font-medium ${
                    available
                      ? 'bg-gray-100 dark:bg-slate-700 group-hover:bg-gray-200 dark:group-hover:bg-slate-600 text-gray-700 dark:text-slate-200'
                      : 'bg-gray-100 dark:bg-slate-700 text-gray-400 dark:text-slate-500'
                  }`}
                >
                  {available ? `Mulai Level ${level.level}` : 'Level Ditutup'}
                </button>
                <p className="text-xs text-gray-500 dark:text-slate-400 text-center mt-2">
                  {available
                    ? `${level.openCount} soal tersedia`
                    : 'Belum ada soal terbuka di level ini'}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-12 bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100 mb-4">Cara Bermain</h3>
        <div className="grid md:grid-cols-3 gap-6 text-sm text-gray-600 dark:text-slate-300">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-blue-600 dark:text-blue-400 font-bold text-xs">1</span>
            </div>
            <div>
              <p className="font-medium text-gray-700 dark:text-slate-200 mb-1">Amati Polanya</p>
              <p>Perhatikan grid 3×3 dan temukan pola atau aturan pada baris dan kolomnya.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-blue-600 dark:text-blue-400 font-bold text-xs">2</span>
            </div>
            <div>
              <p className="font-medium text-gray-700 dark:text-slate-200 mb-1">Temukan Potongan yang Hilang</p>
              <p>Tentukan apa yang seharusnya mengisi kotak kosong di kanan bawah untuk melengkapi pola.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-blue-600 dark:text-blue-400 font-bold text-xs">3</span>
            </div>
            <div>
              <p className="font-medium text-gray-700 dark:text-slate-200 mb-1">Pilih Jawaban Anda</p>
              <p>Pilih jawaban yang benar dari pilihan yang tersedia di bawah matriks.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LevelSelection;
