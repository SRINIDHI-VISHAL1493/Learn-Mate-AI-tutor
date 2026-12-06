import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import {
  Award,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  CheckSquare,
} from "lucide-react";
import { isRealMisconception } from "../utils/learning";
import Progress from "./Progress";

export default function Analytics({
  student,
  attempts = [],
  masteryStats,
  loading,
  error,
  onNavigate,
  onOpenTutor,
}) {
  const [topicFilter, setTopicFilter] = useState("All");

  const uniqueTopics = useMemo(
    () => ["All", ...Array.from(new Set(attempts.map((a) => a.topic)))],
    [attempts]
  );

  const filteredAttempts = useMemo(() => {
    if (topicFilter === "All") return attempts;
    return attempts.filter((a) => a.topic === topicFilter);
  }, [attempts, topicFilter]);

  // Reverse copy for chronological left-to-right trend chart
  const trendData = useMemo(() => {
    return [...attempts]
      .reverse()
      .map((item, idx) => ({
        attempt: `#${idx + 1}`,
        score: Number(item.score) || 0,
        topic: item.topic,
      }));
  }, [attempts]);

  const topicBreakdown = useMemo(() => {
    const map = {};
    attempts.forEach((item) => {
      if (!map[item.topic]) {
        map[item.topic] = { topic: item.topic, total: 0, count: 0 };
      }
      map[item.topic].total += Number(item.score) || 0;
      map[item.topic].count += 1;
    });
    return Object.values(map).map((entry) => ({
      topic:
        entry.topic.length > 16
          ? `${entry.topic.slice(0, 15)}…`
          : entry.topic,
      fullTopic: entry.topic,
      average: Math.round(entry.total / entry.count),
      attempts: entry.count,
    }));
  }, [attempts]);

  const misconceptionHistory = useMemo(
    () => attempts.filter((a) => isRealMisconception(a.misconception)),
    [attempts]
  );

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500">
        Loading learning analytics...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Proof of Learning Hero Card (Phase 8.3) */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-7 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1.5">
              <Award className="w-4 h-4" />
              Proof of Learning
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {student.topic} — Mastery Verification
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Calculated strictly from stored diagnostic and practice evidence (
              <code>M = 0.4D + 0.6P</code>).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-slate-500 font-medium">Mastery Score</p>
              <p className="text-3xl font-extrabold text-indigo-600">
                {masteryStats.masteryScore}%
              </p>
            </div>
            <span
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                masteryStats.mastered
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                  : "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20"
              }`}
            >
              {masteryStats.mastered ? "Mastered" : "Developing Mastery"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-b border-slate-100">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-xs font-semibold text-slate-500">
              Diagnostic Score (D)
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {masteryStats.diagnosticPct !== null
                ? `${masteryStats.diagnosticPct}%`
                : "Not taken"}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-xs font-semibold text-slate-500">
              Practice Average (P)
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {masteryStats.totalAttempts > 0
                ? `${masteryStats.practiceScore}%`
                : "No attempts"}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-xs font-semibold text-slate-500">
              Verified Attempts
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {masteryStats.totalAttempts}{" "}
              <span className="text-xs font-medium text-slate-500">
                ({masteryStats.successfulAttempts} passed)
              </span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-5">
          {masteryStats.criteria.map((c) => (
            <div
              key={c.label}
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50/80 border border-slate-100"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2
                  className={`w-4.5 h-4.5 shrink-0 ${
                    c.met ? "text-emerald-600" : "text-slate-300"
                  }`}
                />
                <span className="text-xs font-semibold text-slate-800">
                  {c.label}
                </span>
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  c.met
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-200/70 text-slate-600"
                }`}
              >
                {c.detail}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4.5 h-4.5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">
                Score Improvement Over Time
              </h2>
            </div>
          </div>

          {trendData.length === 0 ? (
            <div className="h-60 flex flex-col items-center justify-center text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 p-6">
              <p className="text-xs font-semibold text-slate-600">
                Complete practice questions to plot your learning curve.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("Quiz")}
                className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
              >
                <CheckSquare className="w-3.5 h-3.5" />
                Go to Practice Quiz
              </button>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="attempt" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#scoreFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Average Score by Topic
          </h2>
          {topicBreakdown.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No topic data yet.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topicBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="topic" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar
                    dataKey="average"
                    fill="#7c3aed"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Misconception Log + Attempt History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs h-fit">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4.5 h-4.5 text-amber-600" />
            <h2 className="text-base font-bold text-slate-900">
              Detected Misconceptions
            </h2>
          </div>

          {misconceptionHistory.length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-4 border border-slate-100">
              No misconceptions logged yet. Any conceptual gaps discovered
              during practice will appear here for targeted review.
            </p>
          ) : (
            <div className="space-y-3">
              {misconceptionHistory.slice(0, 6).map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/70"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-amber-900">
                      {item.topic}
                    </span>
                    <span className="text-[11px] font-semibold text-amber-700">
                      Score: {item.score}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1">
                    {item.misconception}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenTutor(
                        `Help me clear up this misconception in ${item.topic}: "${item.misconception}". Explain simply and check my understanding.`,
                        item.misconception
                      )
                    }
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    Ask AI Tutor to clarify
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-bold text-slate-900">
              Attempt History
            </h2>
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700"
            >
              {uniqueTopics.map((t) => (
                <option key={t} value={t}>
                  {t === "All" ? "All Topics" : t}
                </option>
              ))}
            </select>
          </div>
          <Progress attempts={filteredAttempts} />
        </div>
      </div>
    </div>
  );
}

