// Pratinjau soal — HANYA dipakai di panel admin.
// Pratinjau ini hanya me-render matriks dan pilihan jawaban seperti yang
// dilihat peserta. Kunci jawaban TIDAK PERNAH dipakai di client —
// penilaiannya sepenuhnya di server — sehingga string kunci jawaban
// tidak ada di dalam bundle JavaScript yang dikirim ke browser.
import React from 'react';
import type { AdminQuestion } from '../types/game';
import PatternDisplay from './PatternDisplay';

interface QuestionPreviewProps {
  question: AdminQuestion;
}

const QuestionPreview: React.FC<QuestionPreviewProps> = ({ question }) => {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4 text-sm text-gray-600 dark:text-slate-400">
          <span>
            Level {question.level} — {question.templateName}
          </span>
          <span className="font-mono text-xs">{question.template}</span>
        </div>
        {/* Sel matriks SENGAJA tetap terang di mode gelap — bentuk hitam
            dari PatternDisplay harus kontras dengan latar sel. */}
        <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
          {question.matrix.flat().map((pattern, index) => (
            <div
              key={index}
              className={`aspect-square border-2 rounded-lg flex items-center justify-center ${
                index === 8
                  ? 'border-dashed border-blue-300 bg-blue-50'
                  : 'border-gray-300 bg-gray-50'
              }`}
            >
              {pattern && index !== 8 && <PatternDisplay pattern={pattern} size={64} />}
              {index === 8 && <div className="text-2xl text-blue-400 font-bold">?</div>}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-100 mb-4 text-center">
          Pilihan jawaban:
        </h3>
        <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
          {question.options.map((option, index) => (
            <div
              key={index}
              className="aspect-square border-2 rounded-lg flex items-center justify-center border-gray-300 bg-gray-50"
            >
              <PatternDisplay pattern={option} size={64} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuestionPreview;
