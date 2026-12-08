import { useEffect, useState } from 'react';
import { Brain, RotateCcw, Trophy, Github, ShieldCheck } from 'lucide-react';
import LevelSelection from './components/LevelSelection';
import PuzzleGame from './components/PuzzleGame';
import ParticipantForm from './components/ParticipantForm';
import TokenGate from './components/TokenGate';
import AdminPanel from './components/AdminPanel';
import ThemeToggle from './components/ThemeToggle';
import Footer from './components/Footer';
import type { DataPeserta, HasilTes, Level, ServerQuestion } from './types/game';
import {
  clearActiveAttemptId,
  clearSavedResult,
  createAttempt,
  fetchAttemptState,
  finishAttempt,
  getActiveAttemptId,
  getAdminSession,
  getSavedResult,
  saveActiveAttemptId,
  saveResult,
} from './api';
import { applyTheme, getInitialTheme, type Theme } from './theme';

type View = 'token' | 'form' | 'levels' | 'test' | 'result' | 'admin';

// Halaman yang sedang dibuka disimpan di sessionStorage — bila admin sedang
// di panel lalu refresh, ia tetap di panel (selama sesi admin masih ada).
// Menutup tab tetap logout seperti sebelumnya (sessionStorage hilang).
const VIEW_KEY = 'tes-iq-view';

function initialView(): View {
  try {
    if (getAdminSession() && sessionStorage.getItem(VIEW_KEY) === 'admin') {
      return 'admin';
    }
  } catch {
    // Penyimpanan tidak tersedia — mulai dari halaman token seperti biasa.
  }
  return 'token';
}

function App() {
  const [view, setView] = useState<View>(initialView);
  const [participantToken, setParticipantToken] = useState<string | null>(null);
  const [peserta, setPeserta] = useState<DataPeserta | null>(null);
  const [currentLevel, setCurrentLevel] = useState<Level | null>(null);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [questions, setQuestions] = useState<ServerQuestion[]>([]);
  const [result, setResult] = useState<HasilTes | null>(null);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [resumeIndex, setResumeIndex] = useState(0);
  const [resumeScore, setResumeScore] = useState(0);

  // --- Mode gelap/terang ---
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);
  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  // --- Ingat halaman admin saat ini ---
  useEffect(() => {
    try {
      if (view === 'admin') sessionStorage.setItem(VIEW_KEY, 'admin');
      else sessionStorage.removeItem(VIEW_KEY);
    } catch {
      // Abaikan.
    }
  }, [view]);

  // --- Pulihkan attempt peserta setelah refresh ---
  // Berjalan sekali saat aplikasi dimuat, HANYA bila halaman awal bukan
  // admin. Bila ada attempt yang belum selesai, langsung kembali ke soal
  // pertama yang belum dijawab — tanpa input token dan data diri lagi.
  // Bila attempt sudah selesai, tampilkan halaman hasil. Bila attempt
  // tidak ditemukan (mis. sudah dihapus admin), kembali ke halaman token.
  useEffect(() => {
    if (initialView() !== 'token') return;
    const savedId = getActiveAttemptId();
    if (!savedId) {
      // Tidak ada attempt yang sedang berjalan — pulihkan halaman hasil
      // bila tes baru saja selesai sebelum browser di-refresh.
      const savedResult = getSavedResult();
      if (savedResult) {
        setCurrentLevel(savedResult.level);
        setResult(savedResult.result);
        setView('result');
      }
      return;
    }
    setRestoring(true);
    fetchAttemptState(savedId)
      .then((state) => {
        if (state.status === 'finished' && state.result) {
          clearActiveAttemptId();
          setAttemptId(savedId);
          setCurrentLevel(state.level);
          setQuestions(state.questions);
          setResult(state.result);
          setView('result');
          return;
        }
        const answeredIds = new Set(state.answers.map((a) => a.questionId));
        const firstUnanswered = state.questions.findIndex((q) => !answeredIds.has(q.id));
        if (firstUnanswered === -1) {
          // Semua soal sudah dijawab tapi tes belum selesai (mis. finish
          // sempat gagal) — selesaikan sekarang dan tampilkan hasilnya.
          finishAttempt(savedId)
            .then((res) => {
              clearActiveAttemptId();
              setAttemptId(savedId);
              setCurrentLevel(state.level);
              setQuestions(state.questions);
              setResult(res);
              setView('result');
            })
            .catch(() => {
              clearActiveAttemptId();
            });
          return;
        }
        setAttemptId(savedId);
        setCurrentLevel(state.level);
        setQuestions(state.questions);
        setResumeIndex(firstUnanswered);
        setResumeScore(state.answers.filter((a) => a.correct).length);
        setView('test');
      })
      .catch(() => {
        clearActiveAttemptId();
      })
      .finally(() => setRestoring(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTokenVerified = (token: string) => {
    setParticipantToken(token);
    setError('');
    setView('form');
  };

  const handleFormSubmit = (data: DataPeserta) => {
    setPeserta(data);
    setError('');
    setView('levels');
  };

  const startLevel = async (level: Level) => {
    if (!peserta || !participantToken) {
      setView('token');
      return;
    }
    setStarting(true);
    setError('');
    try {
      const attempt = await createAttempt(peserta, level, participantToken);
      setAttemptId(attempt.attemptId);
      setQuestions(attempt.questions);
      setCurrentLevel(level);
      setResult(null);
      setResumeIndex(0);
      setResumeScore(0);
      saveActiveAttemptId(attempt.attemptId);
      clearSavedResult();
      setView('test');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tidak dapat memulai tes.');
    } finally {
      setStarting(false);
    }
  };

  const handleFinish = (hasil: HasilTes) => {
    clearActiveAttemptId();
    if (currentLevel) saveResult(currentLevel, hasil);
    setResult(hasil);
    setView('result');
  };

  const backToLevels = () => {
    clearActiveAttemptId();
    clearSavedResult();
    setError('');
    setView('levels');
  };

  const newTest = () => {
    clearActiveAttemptId();
    clearSavedResult();
    setParticipantToken(null);
    setPeserta(null);
    setCurrentLevel(null);
    setAttemptId(null);
    setQuestions([]);
    setResult(null);
    setResumeIndex(0);
    setResumeScore(0);
    setError('');
    setView('token');
  };

  const getScoreMessage = () => {
    if (!result) return '';
    const percentage = (result.score / result.totalQuestions) * 100;

    if ((currentLevel ?? 1) >= 4) {
      // Pesan untuk level dengan kesulitan ekstrem
      if (percentage >= 80) return 'Luar biasa! Anda memiliki kecerdasan analitis yang istimewa.';
      if (percentage >= 60) return 'Mengagumkan! Kemampuan Anda mengenali pola sangat luar biasa.';
      if (percentage >= 40) return 'Menantang! Soal-soal ini menguji batas kemampuan berpikir manusia.';
      return 'Soal-soal ini dirancang untuk pikiran yang paling berbakat. Terus tantang batas kemampuan Anda!';
    }
    // Pesan untuk level standar
    if (percentage >= 80) return 'Bagus sekali! Pengenalan pola Anda luar biasa.';
    if (percentage >= 60) return 'Kerja bagus! Kemampuan analitis Anda berkembang dengan baik.';
    if (percentage >= 40) return 'Tidak buruk! Terus berlatih untuk meningkatkan kemampuan mengenali pola.';
    return 'Terus mencoba! Kemampuan mengenali pola akan membaik dengan latihan.';
  };

  // --- Memulihkan tes setelah refresh ---
  if (restoring) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex flex-col items-center justify-center p-4 gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="text-sm text-gray-600 dark:text-slate-300">Melanjutkan tes Anda...</p>
      </div>
    );
  }

  // --- Halaman hasil ---
  if (view === 'result' && result) {
    return (
      <div className="relative min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex flex-col">
        <div className="absolute top-4 right-4">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 sm:p-8 max-w-md w-full text-center">
          <div className="mb-6">
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-100 mb-2">Level Selesai!</h2>
            <p className="text-gray-600 dark:text-slate-300">Level {currentLevel}</p>
          </div>

          <div className="mb-6">
            <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">
              {result.score}/{result.totalQuestions}
            </div>
            <p className="text-gray-700 dark:text-slate-200 mb-4">{getScoreMessage()}</p>
            <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-3 mb-4">
              <div
                className="bg-blue-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${(result.score / result.totalQuestions) * 100}%` }}
              ></div>
            </div>

            {/* IQ Display */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/40 dark:to-indigo-900/40 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Brain className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <span className="text-2xl font-bold text-blue-800 dark:text-blue-200">IQ: {result.iq}</span>
              </div>
              <div className="text-sm text-blue-700 dark:text-blue-300 text-center">
                {result.klasifikasi} • Persentil ke-{result.persentil}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={backToLevels}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Pilih Level Lain
            </button>
            <button
              onClick={newTest}
              className="w-full bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-200 py-3 px-4 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors font-medium flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Tes Baru
            </button>
            <a
              href="https://github.com/Gunanto/tes-iq"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-gray-800 dark:bg-slate-600 text-white py-3 px-4 rounded-lg hover:bg-gray-900 dark:hover:bg-slate-500 transition-colors font-medium flex items-center justify-center gap-2"
            >
              <Github className="w-4 h-4" />
              Lihat di GitHub
            </a>
          </div>
        </div>
        </div>
        <Footer />
      </div>
    );
  }

  // --- Panel admin ---
  if (view === 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 py-6 sm:py-10 flex flex-col">
        <div className="flex-1">
        <div className="max-w-6xl mx-auto px-4 mb-4 flex items-center justify-between">
          <button
            onClick={() => setView('token')}
            className="text-sm text-gray-600 dark:text-slate-300 hover:text-gray-800 dark:hover:text-white transition-colors"
          >
            ← Kembali ke Tes
          </button>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
        <AdminPanel />
        </div>
        <Footer />
      </div>
    );
  }

  // --- Halaman utama (form / pilih level / tes) ---
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex flex-col">
      <div className="container mx-auto px-4 py-8 sm:py-12 flex-1">
        <div className="text-center mb-8 sm:mb-12">
          <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
            <Brain className="w-10 h-10 sm:w-12 sm:h-12 text-blue-600 dark:text-blue-400" />
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-slate-100">
              Matriks Progresif Raven
            </h1>
          </div>
          <p className="text-base sm:text-xl text-gray-600 dark:text-slate-300 max-w-2xl mx-auto mb-4">
            Uji kemampuan Anda mengenali pola dan berpikir logis lewat soal-soal kecerdasan
            klasik ini.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
            <button
              onClick={() => setView('admin')}
              className="inline-flex items-center gap-1.5 text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              Masuk Admin
            </button>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </div>

        {error && (
          <div className="max-w-xl mx-auto mb-6">
            <p className="text-sm text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg px-4 py-3">
              {error}
            </p>
          </div>
        )}

        {starting && (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}

        {!starting && view === 'token' && <TokenGate onVerified={handleTokenVerified} />}

        {!starting && view === 'form' && <ParticipantForm onSubmit={handleFormSubmit} />}

        {!starting && view === 'levels' && (
          <>
            {peserta && (
              <p className="text-center text-gray-600 dark:text-slate-300 mb-6 text-sm sm:text-base">
                Halo, <span className="font-semibold text-gray-800 dark:text-slate-100">{peserta.nama}</span> —{' '}
                silakan pilih level tes Anda.
              </p>
            )}
            <LevelSelection onSelectLevel={startLevel} />
          </>
        )}

        {!starting && view === 'test' && attemptId !== null && currentLevel !== null && (
          <PuzzleGame
            key={attemptId}
            attemptId={attemptId}
            level={currentLevel}
            questions={questions}
            onFinish={handleFinish}
            onError={setError}
            initialIndex={resumeIndex}
            initialScore={resumeScore}
          />
        )}
      </div>
      <Footer />
    </div>
  );
}

export default App;
