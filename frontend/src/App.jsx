import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Compass,
  Sparkles,
  CheckSquare,
  BarChart3,
  LogOut,
  Menu,
  X,
  Zap,
  Globe,
  User,
  Award,
} from "lucide-react";
import { checkHealth, getProgress } from "./api";
import { LEVELS, LANGUAGES, computeMasteryStats } from "./utils/learning";

import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Diagnostic from "./components/Diagnostic";
import Tutor from "./components/Tutor";
import Quiz from "./components/Quiz";
import Analytics from "./components/Analytics";

const STORAGE_ACTIVE_KEY = "learnmate_active_student";
const STORAGE_PROFILES_KEY = "learnmate_saved_profiles";

function loadJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [student, setStudent] = useState(() =>
    loadJsonStorage(STORAGE_ACTIVE_KEY, null)
  );
  const [savedProfiles, setSavedProfiles] = useState(() =>
    loadJsonStorage(STORAGE_PROFILES_KEY, [])
  );
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState(true);

  const [attempts, setAttempts] = useState([]);
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressError, setProgressError] = useState("");
  const [tutorDraftPrompt, setTutorDraftPrompt] = useState("");

  useEffect(() => {
    checkHealth()
      .then(() => setBackendOnline(true))
      .catch(() => setBackendOnline(false));
  }, []);

  const persistProfile = useCallback((nextStudent) => {
    if (!nextStudent) {
      localStorage.removeItem(STORAGE_ACTIVE_KEY);
      return;
    }
    localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(nextStudent));
    setSavedProfiles((prev) => {
      const filtered = prev.filter(
        (p) => Number(p.student_id) !== Number(nextStudent.student_id)
      );
      const updated = [nextStudent, ...filtered].slice(0, 6);
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const refreshProgress = useCallback(async (targetId) => {
    if (!targetId) return;
    try {
      setProgressLoading(true);
      setProgressError("");
      const res = await getProgress(targetId);
      setAttempts(res.data?.attempts || []);
      setBackendOnline(true);
    } catch {
      setProgressError("Unable to load student progress from backend.");
    } finally {
      setProgressLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = student?.student_id;
    const timer = setTimeout(() => {
      if (id) {
        refreshProgress(id);
      } else {
        setAttempts([]);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [student?.student_id, refreshProgress]);

  const handleLogin = (profile) => {
    setStudent(profile);
    persistProfile(profile);
    setActivePage("Dashboard");
  };

  const handleUpdateStudent = useCallback(
    (patch) => {
      setStudent((prev) => {
        if (!prev) return prev;
        const next = typeof patch === "function" ? patch(prev) : { ...prev, ...patch };
        persistProfile(next);
        return next;
      });
    },
    [persistProfile]
  );

  const handleLogout = () => {
    setStudent(null);
    persistProfile(null);
    setAttempts([]);
    setActivePage("Dashboard");
  };

  const handleOpenTutorWithPrompt = (promptText = "", weakConceptOverride = null) => {
    if (weakConceptOverride) {
      handleUpdateStudent({ weakConcept: weakConceptOverride });
    }
    if (promptText) {
      setTutorDraftPrompt(promptText);
    }
    setActivePage("AI Tutor");
  };

  if (!student) {
    return (
      <Login
        onLogin={handleLogin}
        savedProfiles={savedProfiles}
        backendOnline={backendOnline}
      />
    );
  }

  const masteryStats = computeMasteryStats(attempts, student.diagnosticScore);

  const menuItems = [
    { id: "Dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "Diagnostic", label: "Diagnostic", icon: Compass },
    { id: "AI Tutor", label: "AI Tutor", icon: Sparkles },
    { id: "Quiz", label: "Practice Quiz", icon: CheckSquare },
    { id: "Analytics", label: "Analytics & Mastery", icon: BarChart3 },
  ];

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return (
          <Dashboard
            student={student}
            attempts={attempts}
            masteryStats={masteryStats}
            loading={progressLoading}
            error={progressError}
            onNavigate={setActivePage}
            onUpdateStudent={handleUpdateStudent}
            onOpenTutor={handleOpenTutorWithPrompt}
          />
        );
      case "Diagnostic":
        return (
          <Diagnostic
            student={student}
            onUpdateStudent={handleUpdateStudent}
            onNavigate={setActivePage}
            onOpenTutor={handleOpenTutorWithPrompt}
            onAttemptSaved={() => refreshProgress(student.student_id)}
          />
        );
      case "AI Tutor":
        return (
          <Tutor
            student={student}
            onUpdateStudent={handleUpdateStudent}
            onNavigate={setActivePage}
            draftPrompt={tutorDraftPrompt}
            onConsumeDraftPrompt={() => setTutorDraftPrompt("")}
          />
        );
      case "Quiz":
        return (
          <Quiz
            student={student}
            onUpdateStudent={handleUpdateStudent}
            onNavigate={setActivePage}
            onOpenTutor={handleOpenTutorWithPrompt}
            onAttemptSaved={() => refreshProgress(student.student_id)}
          />
        );
      case "Analytics":
        return (
          <Analytics
            student={student}
            attempts={attempts}
            masteryStats={masteryStats}
            loading={progressLoading}
            error={progressError}
            onNavigate={setActivePage}
            onOpenTutor={handleOpenTutorWithPrompt}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-slate-900 text-base block leading-none">
              LearnMate AI
            </span>
            <span className="text-[11px] text-slate-500">
              Teach. Adapt. Verify.
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? "flex" : "hidden"
        } lg:flex flex-col w-full lg:w-68 bg-white border-b lg:border-b-0 lg:border-r border-slate-200/90 p-5 shrink-0 lg:sticky lg:top-0 lg:h-screen justify-between z-20`}
      >
        <div>
          {/* Brand */}
          <div className="hidden lg:flex items-center gap-3 px-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">
                LearnMate <span className="text-indigo-600">AI</span>
              </h1>
              <p className="text-[11px] font-medium text-slate-400">
                Personalized Learning
              </p>
            </div>
          </div>

          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2.5">
            Learning Workflow
          </p>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActivePage(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/25"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`w-4.5 h-4.5 ${
                      isActive ? "text-white" : "text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Cards (Matching reference UI aesthetic) */}
        <div className="mt-6 space-y-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Smart Mode</p>
                <p className="text-[11px] text-slate-500">
                  Adaptive AI Loop
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white text-indigo-700 border border-indigo-100">
                {student.level}
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white text-violet-700 border border-violet-100">
                {student.language}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Mastery Score
              </span>
              <Award
                className={`w-4 h-4 ${
                  masteryStats.mastered ? "text-emerald-600" : "text-indigo-500"
                }`}
              />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {masteryStats.masteryScore}%
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {masteryStats.mastered
                ? "Verified mastery achieved!"
                : `${masteryStats.totalAttempts} verified attempt${
                    masteryStats.totalAttempts === 1 ? "" : "s"
                  }`}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-xs font-semibold transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Switch Student / Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200/80 px-5 md:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-slate-900">{activePage}</h2>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
              Topic: <strong className="text-slate-900">{student.topic}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Level quick switcher */}
            <select
              value={student.level}
              onChange={(e) => handleUpdateStudent({ level: e.target.value })}
              aria-label="Proficiency level"
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              {LEVELS.map((lv) => (
                <option key={lv} value={lv}>
                  Level: {lv}
                </option>
              ))}
            </select>

            {/* Language quick switcher */}
            <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
              <Globe className="w-3.5 h-3.5 text-indigo-600" />
              <select
                value={student.language}
                onChange={(e) =>
                  handleUpdateStudent({ language: e.target.value })
                }
                aria-label="Preferred language"
                className="text-xs font-semibold bg-transparent focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            {/* Active student badge */}
            <div className="inline-flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-800 text-xs font-semibold">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[11px]">
                <User className="w-3.5 h-3.5" />
              </span>
              <span>{student.name}</span>
              <span className="text-indigo-400">#{student.student_id}</span>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-5 md:p-8 max-w-7xl w-full mx-auto">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
