import React, { useState } from 'react';
import { Check, X, Clock } from 'lucide-react';
import type { HasilTes, Level, ServerQuestion } from '../types/game';
import { answerQuestion, finishAttempt } from '../api';
import PatternDisplay from './PatternDisplay';

interface PuzzleGameProps {
  attemptId: number;
  level: Level;
  questions: ServerQuestion[];
  onFinish: (result: HasilTes) => void;
  onError: (message: string) => void;
  /** Soal pertama yang ditampilkan saat melanjutkan tes setelah refresh
   *  (indeks soal pertama yang belum dijawab). Default 0. */
  initialIndex?: number;
  /** Skor sejauh ini saat melanjutkan tes setelah refresh. Default 0. */
  initialScore?: number;
}

const PuzzleGame: React.FC<PuzzleGameProps> = ({
  attemptId,
  level,
  questions,
  onFinish,
  onError,
  initialIndex = 0,
  initialScore = 0,
}) => {
  const [puzzleIndex, setPuzzleIndex] = useState(initialIndex);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(initialScore);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [answerTime, setAnswerTime] = useState(0);
  const [finishing, setFinishing] = useState(false);

  const puzzle = questions[puzzleIndex];
  const totalPuzzles = questions.length;

  const handleAnswerSelect = async (answerIndex: number) => {
    if (showResult || !puzzle) return;

    const endTimeStamp = Date.now();
    const timeSpent = Math.round((endTimeStamp - startTime) / 1000);
    setAnswerTime(timeSpent);
    setSelectedAnswer(answerIndex);

    try {
      // Jawaban diperiksa di server — yang kembali hanya Benar/Salah.
      const { correct } = await answerQuestion(attemptId, puzzle.id, answerIndex, timeSpent);
      setIsCorrect(correct);
      if (correct) setScore((s) => s + 1);
    } catch {
      onError('Tidak dapat mengirim jawaban. Periksa koneksi lalu coba lagi.');
      setSelectedAnswer(null);
      return;
    }

    setShowResult(true);

    setTimeout(async () => {
      if (puzzleIndex + 1 >= totalPuzzles) {
        setFinishing(true);
        try {
          const result = await finishAttempt(attemptId);
          onFinish(result);
        } catch {
          setFinishing(false);
          onError('Tidak dapat menyelesaikan tes. Coba lagi.');
        }
        return;
      }
      setPuzzleIndex((i) => i + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setStartTime(Date.now());
    }, 2000);
  };

  if (!puzzle) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 justify-between mb-6 text-sm sm:text-base text-gray-600 dark:text-slate-300">
        <span className="font-medium">Level {level}</span>
        <span>
          Progres: {puzzleIndex + 1}/{totalPuzzles}
        </span>
        <span>Skor: {score}</span>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-slate-100 mb-6 text-center">
          Apa kelanjutan polanya?
        </h2>

        {/* Matrix Display — sel SENGAJA tetap terang di mode gelap:
            bentuk hitam/abu-abu dari PatternDisplay harus kontras
            dengan latar sel, jadi sel tidak ikut gelap. */}
        <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-8">
          {puzzle.matrix.flat().map((pattern, index) => (
            <div
              key={index}
              className={`aspect-square border-2 rounded-lg flex items-center justify-center ${
                index === 8
                  ? 'border-dashed border-blue-300 bg-blue-50'
                  : 'border-gray-300 bg-gray-50'
              }`}
            >
              {pattern && index !== 8 && <PatternDisplay pattern={pattern} size={80} />}
              {index === 8 && <div className="text-3xl text-blue-400 font-bold">?</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Answer Options — tombol opsi juga SENGAJA tetap terang di mode
          gelap, dengan alasan yang sama: bentuk di dalamnya harus terbaca. */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100 mb-6 text-center">
          Pilih jawaban yang benar:
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-md mx-auto">
          {puzzle.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswerSelect(index)}
              disabled={showResult}
              className={`aspect-square border-2 rounded-lg flex items-center justify-center transition-all duration-200 ${
                // ANTI-INTIP: hanya pilihan yang diklik yang diberi warna.
                // Opsi yang benar TIDAK PERNAH disorot — peserta hanya tahu
                // jawabannya Benar atau Salah, bukan jawaban yang benar.
                selectedAnswer === index
                  ? isCorrect
                    ? 'border-green-500 bg-green-50'
                    : 'border-red-500 bg-red-50'
                  : 'border-gray-300 bg-gray-50 hover:border-blue-300 hover:bg-blue-50'
              } ${showResult ? 'cursor-default' : 'cursor-pointer'}`}
            >
              <div className="relative">
                <PatternDisplay pattern={option} size={80} />

                {showResult && selectedAnswer === index && (
                  <div className="absolute -top-2 -right-2">
                    {isCorrect ? (
                      <Check className="w-6 h-6 text-green-600 bg-white rounded-full p-1" />
                    ) : (
                      <X className="w-6 h-6 text-red-600 bg-white rounded-full p-1" />
                    )}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {showResult && (
          <div className="mt-6 text-center space-y-3">
            <div
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${
                isCorrect
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
                  : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
              }`}
            >
              {isCorrect ? (
                <>
                  <Check className="w-5 h-5" />
                  <span className="font-medium">Benar!</span>
                </>
              ) : (
                <>
                  <X className="w-5 h-5" />
                  <span className="font-medium">Salah</span>
                </>
              )}
            </div>

            <div className="flex items-center justify-center gap-4 text-sm">
              <div className="flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-slate-200 rounded-full">
                <Clock className="w-4 h-4" />
                <span className="font-medium">{answerTime} dtk</span>
              </div>
            </div>
          </div>
        )}

        {finishing && (
          <p className="text-center text-gray-500 dark:text-slate-400 mt-6">Menghitung hasil Anda...</p>
        )}
      </div>
    </div>
  );
};

export default PuzzleGame;
