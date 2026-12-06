import { useState } from "react";
import {
  Sparkles,
  Brain,
  Target,
  BarChart3,
  ArrowRight,
  UserCheck,
  UserPlus,
  Globe,
  BookOpen,
  ShieldCheck,
  Loader2,
  Zap,
} from "lucide-react";
import { createStudent, getProgress } from "../api";
import { CURATED_TOPICS, LEVELS, LANGUAGES } from "../utils/learning";

export default function Login({
  onLogin,
  savedProfiles = [],
  backendOnline = true,
}) {
  const [mode, setMode] = useState("new"); // "new" | "returning"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Binary Search");
  const [level, setLevel] = useState("Beginner");
  const [language, setLanguage] = useState("English");

  const [returningId, setReturningId] = useState("1");
  const [returningName, setReturningName] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleNewStudent = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name to start learning.");
      return;
    }
    if (!topic.trim()) {
      setError("Please choose or enter a topic.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await createStudent({
        name: name.trim(),
        topic: topic.trim(),
        level,
        language,
      });

      const studentId = response.data.student_id;

      onLogin({
        student_id: studentId,
        name: name.trim(),
        email: email.trim(),
        topic: topic.trim(),
        level,
        language,
        weakConcept: "None",
        diagnosticScore: null,
        diagnosticWeakConcepts: [],
      });
    } catch {
      setError(
        "Unable to register student with the backend. Make sure FastAPI is running on port 8000."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReturningStudent = async (e) => {
    e.preventDefault();
    const numericId = Number(returningId);
    if (!numericId || numericId < 1) {
      setError("Please enter a valid numeric Student ID.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getProgress(numericId);
      const attempts = response.data?.attempts || [];
      const existingProfile = savedProfiles.find(
        (p) => Number(p.student_id) === numericId
      );

      onLogin({
        student_id: numericId,
        name:
          returningName.trim() ||
          existingProfile?.name ||
          `Student #${numericId}`,
        email: existingProfile?.email || "",
        topic:
          existingProfile?.topic ||
          attempts[0]?.topic ||
          "Binary Search",
        level: existingProfile?.level || "Beginner",
        language: existingProfile?.language || "English",
        weakConcept:
          existingProfile?.weakConcept ||
          (attempts[0]?.misconception &&
          attempts[0]?.misconception !== "None"
            ? attempts[0].misconception
            : "None"),
        diagnosticScore: existingProfile?.diagnosticScore ?? null,
        diagnosticWeakConcepts: existingProfile?.diagnosticWeakConcepts || [],
      });
    } catch {
      setError(
        "Could not fetch student profile from the backend. Verify FastAPI is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getProgress(1);
      const attempts = response.data?.attempts || [];
      const existing = savedProfiles.find((p) => Number(p.student_id) === 1);

      onLogin({
        student_id: 1,
        name: existing?.name || "Alex (Demo)",
        email: existing?.email || "alex@learnmate.ai",
        topic: existing?.topic || attempts[0]?.topic || "Binary Search",
        level: existing?.level || "Beginner",
        language: existing?.language || "English",
        weakConcept:
          existing?.weakConcept ||
          (attempts[0]?.misconception &&
          attempts[0]?.misconception !== "None"
            ? attempts[0].misconception
            : "None"),
        diagnosticScore: existing?.diagnosticScore ?? null,
        diagnosticWeakConcepts: existing?.diagnosticWeakConcepts || [],
      });
    } catch {
      setError("Backend unavailable on http://127.0.0.1:8000.");
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: Target,
      title: "Smart Diagnostic Assessment",
      desc: "Pinpoints prerequisite gaps before teaching so you never waste time.",
    },
    {
      icon: Sparkles,
      title: "Adaptive AI Explanations",
      desc: "Adapts to Beginner, Intermediate, or Advanced levels in English, Tamil, or Hindi.",
    },
    {
      icon: Brain,
      title: "Misconception Detection",
      desc: "Identifies why an answer missed and reteaches that exact concept.",
    },
    {
      icon: BarChart3,
      title: "Proof of Learning",
      desc: "Tracks real mastery using diagnostic + adaptive practice evidence.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-xl shadow-slate-200/70 border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Hero Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 text-white p-8 md:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-indigo-400/20 blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-violet-500 to-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-950/50">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">
                  LearnMate AI
                </h1>
                <p className="text-xs text-indigo-200 font-medium tracking-wide uppercase">
                  Teach. Adapt. Verify.
                </p>
              </div>
            </div>

            <h2 className="text-3xl md:text-4xl font-bold leading-tight mb-4">
              An AI tutor that proves you actually learned.
            </h2>
            <p className="text-indigo-100/85 text-sm md:text-base leading-relaxed mb-8">
              Not another generic chatbot. LearnMate diagnoses where you are
              stuck, adapts its teaching strategy, and verifies genuine
              conceptual mastery.
            </p>

            <div className="space-y-4">
              {features.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="flex items-start gap-3.5 bg-white/8 backdrop-blur-sm border border-white/10 rounded-2xl p-3.5"
                  >
                    <div className="w-9 h-9 rounded-xl bg-violet-500/25 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4.5 h-4.5 text-violet-200" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {feat.title}
                      </h3>
                      <p className="text-xs text-indigo-200/85 mt-0.5 leading-relaxed">
                        {feat.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 mt-8 pt-6 border-t border-white/15 flex items-center justify-between text-xs text-indigo-200">
            <span className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  backendOnline ? "bg-emerald-400" : "bg-rose-400"
                }`}
              />
              Backend API: {backendOnline ? "Connected" : "Offline"}
            </span>
            <span>Adaptive Learning Loop v1.0</span>
          </div>
        </div>

        {/* Right Auth / Onboarding Panel */}
        <div className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-center">
          <div className="max-w-lg mx-auto w-full">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {mode === "new" ? "Start Your Learning Session" : "Welcome Back"}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {mode === "new"
                    ? "Create a learner profile to personalize your tutor & track mastery."
                    : "Sign in with your Student ID or pick a saved profile."}
                </p>
              </div>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode("new");
                  setError("");
                }}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  mode === "new"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserPlus className="w-4 h-4" />
                New Learner
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("returning");
                  setError("");
                }}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  mode === "returning"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserCheck className="w-4 h-4" />
                Returning Student
              </button>
            </div>

            {mode === "new" ? (
              <form onSubmit={handleNewStudent} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Student Name *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Priya Sharma"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@university.edu"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                      Focus Topic *
                    </span>
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Enter any topic (e.g. Binary Search, Recursion)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {CURATED_TOPICS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTopic(t.title)}
                        className={`text-xs px-2.5 py-1 rounded-full font-medium transition cursor-pointer ${
                          topic === t.title
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                        }`}
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Initial Proficiency
                    </label>
                    <select
                      value={level}
                      onChange={(e) => setLevel(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                    >
                      {LEVELS.map((lv) => (
                        <option key={lv} value={lv}>
                          {lv}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      <span className="inline-flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-indigo-600" />
                        Tutor Language
                      </span>
                    </label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-semibold text-sm shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating Learner Profile...
                    </>
                  ) : (
                    <>
                      Launch Learning Workspace
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleReturningStudent} className="space-y-4">
                {savedProfiles.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                      Recent Profiles on This Device
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {savedProfiles.slice(0, 4).map((profile) => (
                        <button
                          key={profile.student_id}
                          type="button"
                          onClick={() => onLogin(profile)}
                          className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 text-left transition cursor-pointer group"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {profile.name}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              ID #{profile.student_id} · {profile.topic}
                            </p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Student ID *
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={returningId}
                      onChange={(e) => setReturningId(e.target.value)}
                      placeholder="e.g. 1"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Display Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={returningName}
                      onChange={(e) => setReturningName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-semibold text-sm shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading Progress...
                    </>
                  ) : (
                    <>
                      Sign In & Load Progress
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Quick Demo Divider */}
            <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Saved automatically in SQLite & local session</span>
              </div>
              <button
                type="button"
                onClick={handleQuickDemoLogin}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition cursor-pointer shrink-0"
              >
                <Zap className="w-3.5 h-3.5" />
                Quick Demo (ID #1)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
