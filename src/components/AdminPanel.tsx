// Panel admin — hanya bisa diakses dengan login username + password.
//
// Fitur: CRUD soal (tambah/edit/hapus/toggle buka-tutup, regenerate,
// pratinjau dengan kunci jawaban), manajemen hasil (cari/filter/hapus/
// ekspor CSV), dan pengaturan (token peserta — lihat + rotasi, ganti
// password, ubah username).
//
// RESPONSIF (mobile-first): tab bisa di-scroll horizontal, tabel berada
// dalam wadah overflow-x-auto agar bisa digeser di HP, tombol cukup besar
// untuk disentuh, grid statistik 2 kolom di HP dan 4 kolom di layar lebar.
import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Download,
  Eye,
  KeyRound,
  ListChecks,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminAttempt, AdminQuestion, Level } from '../types/game';
import {
  adminLogin,
  adminLogout,
  changeAdminPassword,
  changeAdminUsername,
  createAdminQuestion,
  deleteAdminAttempt,
  deleteAdminQuestion,
  exportAttemptsCsv,
  fetchAdminAttempts,
  fetchAdminQuestions,
  fetchAdminStats,
  fetchParticipantToken,
  fetchTemplates,
  getAdminSession,
  getAdminUsername,
  regenerateAdminQuestion,
  rotateParticipantToken,
  updateAdminQuestion,
} from '../api';
import QuestionPreview from './QuestionPreview';

type Tab = 'soal' | 'hasil' | 'pengaturan';

const LEVEL_OPTIONS: { value: Level; label: string }[] = [
  { value: 1, label: 'Level 1 — Pemula' },
  { value: 2, label: 'Level 2 — Menengah' },
  { value: 3, label: 'Level 3 — Lanjutan' },
  { value: 4, label: 'Level 4 — Neraka' },
  { value: 5, label: 'Level 5 — Khayangan' },
  { value: 6, label: 'Level 6 — AI' },
  { value: 7, label: 'Level 7 — Singularitas' },
];

const STATUS_PESERTA = ['Murid', 'Mahasiswa', 'Guru', 'Dosen', 'Umum'];

const inputClass =
  'w-full border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2.5 text-sm text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-slate-700';

const tabClass = (active: boolean) =>
  `flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
    active ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-600'
  }`;

const AdminPanel: React.FC = () => {
  const [loggedIn, setLoggedIn] = useState<boolean>(() => getAdminSession() !== null);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginNotice, setLoginNotice] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

// Tab admin terakhir disimpan di sessionStorage — refresh di panel admin
// kembali ke tab yang sama (Soal/Hasil/Pengaturan). Logout mengembalikannya
// ke tab Soal lewat handleLogout.
const TAB_KEY = 'tes-iq-admin-tab';
const [tab, setTab] = useState<Tab>(() => {
  try {
    const t = sessionStorage.getItem(TAB_KEY);
    return t === 'hasil' || t === 'pengaturan' ? t : 'soal';
  } catch {
    return 'soal';
  }
});
useEffect(() => {
  try {
    sessionStorage.setItem(TAB_KEY, tab);
  } catch {
    // Abaikan.
  }
}, [tab]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [stats, setStats] = useState<{
    totalQuestions: number;
    openQuestions: number;
    totalAttempts: number;
    finishedAttempts: number;
  } | null>(null);

  // --- Soal ---
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [templates, setTemplates] = useState<Record<string, string[]>>({});
  const [qLevel, setQLevel] = useState('');
  const [qOpen, setQOpen] = useState('');
  const [addLevel, setAddLevel] = useState<Level>(1);
  const [addTemplate, setAddTemplate] = useState(0);
  const [adding, setAdding] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<AdminQuestion | null>(null);
  const [editTarget, setEditTarget] = useState<AdminQuestion | null>(null);
  const [editLevel, setEditLevel] = useState<Level>(1);
  const [editTemplate, setEditTemplate] = useState(0);

  // --- Hasil ---
  const [attempts, setAttempts] = useState<AdminAttempt[]>([]);
  const [search, setSearch] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [fLevel, setFLevel] = useState('');

  // --- Token peserta ---
  const [currentToken, setCurrentToken] = useState('');
  const [rotating, setRotating] = useState(false);

  // --- Akun admin (ganti password / ubah username) ---
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [usernamePassword, setUsernamePassword] = useState('');
  const [changingUsername, setChangingUsername] = useState(false);

  const showError = (message: string) => {
    setError(message);
    setNotice('');
  };

  const showNotice = (message: string) => {
    setNotice(message);
    setError('');
  };

  const loadStats = useCallback(async () => {
    try {
      const s = await fetchAdminStats();
      setStats(s);
    } catch {
      // Statistik tidak kritis — abaikan bila gagal.
    }
  }, []);

  const loadQuestions = useCallback(async () => {
    try {
      const list = await fetchAdminQuestions({
        level: qLevel ? parseInt(qLevel, 10) : undefined,
        isOpen: qOpen === '' ? undefined : qOpen === '1',
      });
      setQuestions(list);
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Gagal memuat soal.');
    }
  }, [qLevel, qOpen]);

  const loadAttempts = useCallback(async () => {
    try {
      const list = await fetchAdminAttempts({
        search: search.trim() || undefined,
        status: fStatus || undefined,
        level: fLevel ? parseInt(fLevel, 10) : undefined,
      });
      setAttempts(list);
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Gagal memuat hasil.');
    }
  }, [search, fStatus, fLevel]);

  const loadToken = useCallback(async () => {
    try {
      setCurrentToken(await fetchParticipantToken());
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Gagal memuat token.');
    }
  }, []);

  const loadTemplates = useCallback(async () => {
    try {
      setTemplates(await fetchTemplates());
    } catch {
      // Nama template hanya pelengkap — abaikan bila gagal.
    }
  }, []);

  useEffect(() => {
    if (!loggedIn) return;
    loadStats();
    loadQuestions();
    loadAttempts();
    loadToken();
    loadTemplates();
  }, [loggedIn, loadStats, loadQuestions, loadAttempts, loadToken, loadTemplates]);

  // Pencarian hasil dengan debounce singkat.
  useEffect(() => {
    if (!loggedIn) return;
    const t = setTimeout(() => loadAttempts(), 400);
    return () => clearTimeout(t);
  }, [search, loggedIn, loadAttempts]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const username = loginUsername.trim();
    if (!username || !loginPassword) {
      setLoginError('Username dan password wajib diisi.');
      return;
    }
    setLoggingIn(true);
    setLoginError('');
    setLoginNotice('');
    try {
      await adminLogin(username, loginPassword);
      setLoggedIn(true);
      setLoginUsername('');
      setLoginPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login gagal.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    adminLogout();
    setLoggedIn(false);
    setTab('soal');
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    setError('');
    try {
      const q = await createAdminQuestion(addLevel, addTemplate);
      setQuestions((prev) => [q, ...prev]);
      showNotice(`Soal baru ditambahkan (Level ${q.level} — ${q.templateName}).`);
      loadStats();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menambah soal.');
    } finally {
      setAdding(false);
    }
  };

  const handleToggleOpen = async (q: AdminQuestion) => {
    try {
      const updated = await updateAdminQuestion(q.id, { isOpen: !q.isOpen });
      setQuestions((prev) => prev.map((item) => (item.id === q.id ? updated : item)));
      showNotice(`Soal #${q.id} kini ${updated.isOpen ? 'TERBUKA' : 'DITUTUP'}.`);
      loadStats();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal mengubah status soal.');
    }
  };

  const handleRegenerate = async (q: AdminQuestion) => {
    try {
      const updated = await regenerateAdminQuestion(q.id);
      setQuestions((prev) => prev.map((item) => (item.id === q.id ? updated : item)));
      if (previewTarget?.id === q.id) setPreviewTarget(updated);
      showNotice(`Soal #${q.id} dibuat ulang dengan bentuk baru.`);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal membuat ulang soal.');
    }
  };

  const handleDeleteQuestion = async (q: AdminQuestion) => {
    if (!window.confirm(`Hapus soal #${q.id} (Level ${q.level} — ${q.templateName})?`)) return;
    try {
      await deleteAdminQuestion(q.id);
      setQuestions((prev) => prev.filter((item) => item.id !== q.id));
      if (previewTarget?.id === q.id) setPreviewTarget(null);
      showNotice(`Soal #${q.id} dihapus.`);
      loadStats();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menghapus soal.');
    }
  };

  const startEdit = (q: AdminQuestion) => {
    setEditTarget(q);
    setEditLevel(q.level);
    const idx = parseInt(q.template.slice(-1), 10) - 1;
    setEditTemplate(Number.isNaN(idx) ? 0 : idx);
  };

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    try {
      const updated = await updateAdminQuestion(editTarget.id, {
        level: editLevel,
        templateIndex: editTemplate,
      });
      setQuestions((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setEditTarget(null);
      showNotice(`Soal #${updated.id} diperbarui (Level ${updated.level} — ${updated.templateName}).`);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menyimpan perubahan.');
    }
  };

  const handleDeleteAttempt = async (a: AdminAttempt) => {
    if (!window.confirm(`Hapus hasil tes milik "${a.nama}"?`)) return;
    try {
      await deleteAdminAttempt(a.id);
      setAttempts((prev) => prev.filter((item) => item.id !== a.id));
      showNotice(`Hasil tes milik "${a.nama}" dihapus.`);
      loadStats();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menghapus hasil.');
    }
  };

  const handleExport = async () => {
    try {
      await exportAttemptsCsv();
      showNotice('File CSV hasil tes sedang diunduh.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Ekspor CSV gagal.');
    }
  };

  const handleRotate = async () => {
    if (
      !window.confirm(
        'Rotasi token peserta? Token lama langsung tidak berlaku untuk peserta. Sesi admin Anda tetap berlaku.',
      )
    ) {
      return;
    }
    setRotating(true);
    try {
      const token = await rotateParticipantToken();
      setCurrentToken(token);
      showNotice(`Token peserta baru: ${token}. Token lama sudah tidak berlaku.`);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Rotasi token gagal.');
    } finally {
      setRotating(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const username = getAdminUsername();
    if (!username) {
      showError('Sesi admin tidak ditemukan. Silakan login lagi.');
      return;
    }
    if (newPassword.length < 8) {
      showError('Password baru minimal 8 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showError('Konfirmasi password baru tidak cocok.');
      return;
    }
    setChangingPassword(true);
    try {
      await changeAdminPassword(username, oldPassword, newPassword);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      handleLogout();
      setLoginNotice('Password berhasil diganti. Silakan login lagi dengan password baru.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Ganti password gagal.');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleChangeUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    const username = getAdminUsername();
    if (!username) {
      showError('Sesi admin tidak ditemukan. Silakan login lagi.');
      return;
    }
    setChangingUsername(true);
    try {
      const updated = await changeAdminUsername(username, usernamePassword, newUsername.trim());
      setNewUsername('');
      setUsernamePassword('');
      showNotice(`Username berhasil diubah menjadi "${updated}".`);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Ubah username gagal.');
    } finally {
      setChangingUsername(false);
    }
  };

  const templateOptions = (level: Level): string[] => templates[String(level)] ?? [];

  // --- Layar login ---
  if (!loggedIn) {
    return (
      <div className="max-w-sm mx-auto px-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 sm:p-8">
          <div className="text-center mb-6">
            <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-7 h-7 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-100">Masuk Admin</h2>
            <p className="text-gray-600 dark:text-slate-400 mt-2 text-sm">
              Masukkan username dan password admin untuk membuka panel admin.
            </p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1"
              >
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Username admin"
                autoComplete="username"
                className="w-full border border-gray-300 dark:border-slate-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400"
              />
            </div>
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Password admin"
                autoComplete="current-password"
                className="w-full border border-gray-300 dark:border-slate-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400"
              />
            </div>
            {loginNotice && (
              <p className="text-sm text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg px-4 py-3">
                {loginNotice}
              </p>
            )}
            {loginError && (
              <p className="text-sm text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg px-4 py-3">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-60"
            >
              {loggingIn ? 'Memeriksa...' : 'Masuk'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- Panel admin ---
  return (
    <div className="max-w-6xl mx-auto px-4 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-100 flex items-center gap-2">
          <ShieldCheck className="w-7 h-7 text-blue-600 dark:text-blue-400" />
          Panel Admin
        </h2>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 py-2 px-4 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors text-sm font-medium"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg px-4 py-3 mb-4">
          {error}
        </p>
      )}
      {notice && (
        <p className="text-sm text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg px-4 py-3 mb-4">
          {notice}
        </p>
      )}

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.totalQuestions}</div>
            <div className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Total Soal</div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.openQuestions}</div>
            <div className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Soal Terbuka</div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 text-center">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.totalAttempts}</div>
            <div className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Total Peserta</div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{stats.finishedAttempts}</div>
            <div className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Tes Selesai</div>
          </div>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0">
        <button onClick={() => setTab('soal')} className={tabClass(tab === 'soal')}>
          <ListChecks className="w-4 h-4" />
          Soal
        </button>
        <button onClick={() => setTab('hasil')} className={tabClass(tab === 'hasil')}>
          <BarChart3 className="w-4 h-4" />
          Hasil
        </button>
        <button onClick={() => setTab('pengaturan')} className={tabClass(tab === 'pengaturan')}>
          <Settings className="w-4 h-4" />
          Pengaturan
        </button>
      </div>

      {/* ============================ TAB SOAL ============================ */}
      {tab === 'soal' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddQuestion}
            className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 sm:p-6"
          >
            <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Tambah Soal Baru
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Level</label>
                <select
                  value={addLevel}
                  onChange={(e) => {
                    setAddLevel(parseInt(e.target.value, 10) as Level);
                    setAddTemplate(0);
                  }}
                  className={inputClass}
                >
                  {LEVEL_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Template</label>
                <select
                  value={addTemplate}
                  onChange={(e) => setAddTemplate(parseInt(e.target.value, 10))}
                  className={inputClass}
                >
                  {templateOptions(addLevel).map((name, i) => (
                    <option key={i} value={i}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={adding}
                  className="w-full bg-blue-600 text-white py-2.5 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-60"
                >
                  {adding ? 'Menambahkan...' : 'Tambah Soal'}
                </button>
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-3">
              Soal dibuat dari template yang dipilih — bentuknya diacak, jadi setiap soal
              tampil berbeda walau templatenya sama.
            </p>
          </form>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100">Daftar Soal ({questions.length})</h3>
              <div className="flex flex-wrap gap-2">
                <select
                  value={qLevel}
                  onChange={(e) => setQLevel(e.target.value)}
                  className="border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-100"
                >
                  <option value="">Semua Level</option>
                  {LEVEL_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <select
                  value={qOpen}
                  onChange={(e) => setQOpen(e.target.value)}
                  className="border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-100"
                >
                  <option value="">Semua Status</option>
                  <option value="1">Terbuka</option>
                  <option value="0">Ditutup</option>
                </select>
              </div>
            </div>

            {editTarget && (
              <form
                onSubmit={handleEditSave}
                className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4"
              >
                <h4 className="font-semibold text-gray-800 dark:text-slate-100 mb-3">
                  Edit Soal #{editTarget.id}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Level</label>
                    <select
                      value={editLevel}
                      onChange={(e) => {
                        setEditLevel(parseInt(e.target.value, 10) as Level);
                        setEditTemplate(0);
                      }}
                      className={inputClass}
                    >
                      {LEVEL_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Template</label>
                    <select
                      value={editTemplate}
                      onChange={(e) => setEditTemplate(parseInt(e.target.value, 10))}
                      className={inputClass}
                    >
                      {templateOptions(editLevel).map((name, i) => (
                        <option key={i} value={i}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end gap-2">
                    <button
                      type="submit"
                      className="flex-1 bg-blue-600 text-white py-2.5 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditTarget(null)}
                      className="flex-1 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-200 py-2.5 px-4 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors font-medium"
                    >
                      Batal
                    </button>
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-3">
                  Menyimpan akan membuat instance baru dari template yang dipilih (bentuk
                  diacak ulang).
                </p>
              </form>
            )}

            {questions.length === 0 ? (
              <p className="text-gray-500 dark:text-slate-400 text-sm py-6 text-center">
                Belum ada soal yang cocok dengan filter ini.
              </p>
            ) : (
              <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
                <table className="w-full min-w-[720px] text-sm">
                  <thead>
                    <tr className="text-left text-gray-600 dark:text-slate-400 border-b dark:border-slate-700">
                      <th className="py-2 pr-3 font-medium">ID</th>
                      <th className="py-2 pr-3 font-medium">Level</th>
                      <th className="py-2 pr-3 font-medium">Template</th>
                      <th className="py-2 pr-3 font-medium">Status</th>
                      <th className="py-2 pr-3 font-medium">Dibuat</th>
                      <th className="py-2 font-medium text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {questions.map((q) => (
                      <tr key={q.id} className="border-b dark:border-slate-700 last:border-0">
                        <td className="py-2.5 pr-3 font-mono">#{q.id}</td>
                        <td className="py-2.5 pr-3">{q.level}</td>
                        <td className="py-2.5 pr-3">
                          <span className="font-medium text-gray-800 dark:text-slate-100">{q.templateName}</span>
                          <span className="block text-xs text-gray-500 dark:text-slate-400 font-mono">
                            {q.template}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                              q.isOpen
                                ? 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300'
                                : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300'
                            }`}
                          >
                            {q.isOpen ? 'Terbuka' : 'Ditutup'}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-gray-500 dark:text-slate-400 whitespace-nowrap">
                          {new Date(q.createdAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap">
                          <div className="inline-flex gap-1">
                            <button
                              onClick={() => setPreviewTarget(q)}
                              title="Pratinjau soal"
                              className="p-2 rounded-lg bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-700 dark:text-slate-300"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => startEdit(q)}
                              title="Edit soal"
                              className="p-2 rounded-lg bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-700 dark:text-slate-300"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleRegenerate(q)}
                              title="Buat ulang dari template yang sama"
                              className="p-2 rounded-lg bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-700 dark:text-slate-300"
                            >
                              <RefreshCw className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleToggleOpen(q)}
                              title={q.isOpen ? 'Tutup soal' : 'Buka soal'}
                              className={`px-2.5 py-2 rounded-lg text-xs font-medium ${
                                q.isOpen
                                  ? 'bg-yellow-100 dark:bg-yellow-900/50 hover:bg-yellow-200 dark:hover:bg-yellow-800/50 text-yellow-800 dark:text-yellow-300'
                                  : 'bg-green-100 dark:bg-green-900/50 hover:bg-green-200 dark:hover:bg-green-800/50 text-green-800 dark:text-green-300'
                              }`}
                            >
                              {q.isOpen ? 'Tutup' : 'Buka'}
                            </button>
                            <button
                              onClick={() => handleDeleteQuestion(q)}
                              title="Hapus soal"
                              className="p-2 rounded-lg bg-red-100 dark:bg-red-900/50 hover:bg-red-200 dark:hover:bg-red-800/50 text-red-700 dark:text-red-300"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-3">
              Soal yang ditutup tidak akan pernah diberikan kepada peserta.
            </p>
          </div>
        </div>
      )}

      {/* ============================ TAB HASIL ============================ */}
      {tab === 'hasil' && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100">
              Hasil Tes ({attempts.length})
            </h3>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 bg-green-600 text-white py-2.5 px-4 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              Ekspor CSV
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div className="relative sm:col-span-1">
              <Search className="w-4 h-4 text-gray-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, instansi, wilayah..."
                className={`${inputClass} pl-9`}
              />
            </div>
            <select
              value={fStatus}
              onChange={(e) => setFStatus(e.target.value)}
              className={inputClass}
            >
              <option value="">Semua Status</option>
              {STATUS_PESERTA.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={fLevel}
              onChange={(e) => setFLevel(e.target.value)}
              className={inputClass}
            >
              <option value="">Semua Level</option>
              {LEVEL_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {attempts.length === 0 ? (
            <p className="text-gray-500 dark:text-slate-400 text-sm py-6 text-center">
              Belum ada hasil tes yang cocok.
            </p>
          ) : (
            <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[860px] text-sm">
                <thead>
                  <tr className="text-left text-gray-600 dark:text-slate-400 border-b dark:border-slate-700">
                    <th className="py-2 pr-3 font-medium">Nama</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 pr-3 font-medium">Instansi / Wilayah</th>
                    <th className="py-2 pr-3 font-medium">Level</th>
                    <th className="py-2 pr-3 font-medium">Skor</th>
                    <th className="py-2 pr-3 font-medium">IQ</th>
                    <th className="py-2 pr-3 font-medium">Klasifikasi</th>
                    <th className="py-2 pr-3 font-medium">Tanggal</th>
                    <th className="py-2 font-medium text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((a) => (
                    <tr key={a.id} className="border-b dark:border-slate-700 last:border-0">
                      <td className="py-2.5 pr-3 font-medium text-gray-800 dark:text-slate-100">{a.nama}</td>
                      <td className="py-2.5 pr-3">{a.status}</td>
                      <td className="py-2.5 pr-3">
                        <span className="block">{a.instansi}</span>
                        <span className="block text-xs text-gray-500 dark:text-slate-400">
                          {a.kecamatan}, {a.kabupaten}, {a.provinsi}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3">{a.level}</td>
                      <td className="py-2.5 pr-3">
                        {a.score !== null ? `${a.score}/${a.totalQuestions}` : '—'}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-blue-600 dark:text-blue-400">
                        {a.iq !== null ? a.iq : '—'}
                      </td>
                      <td className="py-2.5 pr-3">{a.klasifikasi ?? 'Belum selesai'}</td>
                      <td className="py-2.5 pr-3 text-gray-500 dark:text-slate-400 whitespace-nowrap">
                        {new Date(a.startedAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          onClick={() => handleDeleteAttempt(a)}
                          title="Hapus hasil"
                          className="p-2 rounded-lg bg-red-100 dark:bg-red-900/50 hover:bg-red-200 dark:hover:bg-red-800/50 text-red-700 dark:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ========================= TAB PENGATURAN ========================= */}
      {tab === 'pengaturan' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 sm:p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Token Peserta
            </h3>
            <p className="text-sm text-gray-600 dark:text-slate-400 mb-4">
              Token ini diinput peserta di halaman masuk sebelum mengisi data diri. Token
              selalu terlihat di sini — bagikan token ini kepada peserta yang boleh
              mengerjakan tes.
            </p>
            <div className="bg-gray-50 dark:bg-slate-700/50 border border-gray-200 dark:border-slate-600 rounded-xl p-4 sm:p-6 text-center mb-4">
              <div className="text-xs text-gray-500 dark:text-slate-400 mb-1">Token peserta saat ini</div>
              <div className="text-3xl sm:text-4xl font-mono font-bold tracking-[0.3em] text-gray-800 dark:text-slate-100 break-all">
                {currentToken || '...'}
              </div>
            </div>
            <button
              onClick={handleRotate}
              disabled={rotating || !currentToken}
              className="w-full sm:w-auto bg-yellow-500 text-white py-2.5 px-5 rounded-lg hover:bg-yellow-600 transition-colors font-medium disabled:opacity-60"
            >
              {rotating ? 'Memutar...' : 'Rotasi Token'}
            </button>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-3">
              Rotasi membuat token baru — token lama langsung tidak berlaku untuk peserta.
              Sesi admin Anda tetap berlaku dan tidak terpengaruh.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 sm:p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <Lock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Ganti Password
            </h3>
            <form onSubmit={handleChangePassword} className="space-y-3 max-w-md">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                  Password Lama
                </label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  autoComplete="current-password"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                  Password Baru (minimal 8 karakter)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                  Konfirmasi Password Baru
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={changingPassword}
                className="w-full sm:w-auto bg-blue-600 text-white py-2.5 px-5 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-60"
              >
                {changingPassword ? 'Menyimpan...' : 'Ganti Password'}
              </button>
            </form>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-3">
              Setelah ganti password, semua sesi admin diputus dan Anda harus login lagi
              dengan password baru.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 sm:p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <Pencil className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Ubah Username
            </h3>
            <form onSubmit={handleChangeUsername} className="space-y-3 max-w-md">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                  Username Baru (3–64 karakter, tanpa spasi)
                </label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  autoComplete="off"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                  Password Saat Ini
                </label>
                <input
                  type="password"
                  value={usernamePassword}
                  onChange={(e) => setUsernamePassword(e.target.value)}
                  autoComplete="current-password"
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={changingUsername}
                className="w-full sm:w-auto bg-blue-600 text-white py-2.5 px-5 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-60"
              >
                {changingUsername ? 'Menyimpan...' : 'Ubah Username'}
              </button>
            </form>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-3">
              Username saat ini:{' '}
              <span className="font-mono font-medium">{getAdminUsername() ?? '—'}</span>.
              Sesi Anda tetap berlaku setelah username diubah.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 sm:p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100 mb-2">Tentang Sesi</h3>
            <p className="text-sm text-gray-600 dark:text-slate-400">
              Sesi admin berlaku 24 jam dan tersimpan di tab browser ini saja. Menutup tab
              akan mengakhiri sesi — Anda perlu login lagi dengan username dan password
              admin.
            </p>
          </div>
        </div>
      )}

      {/* Modal pratinjau soal */}
      {previewTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start sm:items-center justify-center overflow-y-auto p-4">
          <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl my-4 sm:my-8 p-4 sm:p-6 relative">
            <button
              onClick={() => setPreviewTarget(null)}
              title="Tutup pratinjau"
              className="absolute top-3 right-3 p-2 rounded-lg bg-white dark:bg-slate-700 shadow hover:bg-gray-100 dark:hover:bg-slate-600 text-gray-700 dark:text-slate-200 z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100 mb-4 pr-10">
              Pratinjau Soal #{previewTarget.id}
            </h3>
            <QuestionPreview question={previewTarget} />
            <p className="text-xs text-gray-500 dark:text-slate-400 text-center mt-4">
              Pratinjau ini hanya terlihat oleh admin — peserta tidak pernah melihat kunci
              jawaban.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
