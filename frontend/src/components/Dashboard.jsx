import {
  Award,
  BookOpen,
  Compass,
  Sparkles,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Clock,
  Layers,
} from "lucide-react";
import { CURATED_TOPICS, isRealMisconception } from "../utils/learning";
import Progress from "./Progress";

const TODAY_FORMATTED = new Date().toLocaleDateString("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

export default function Dashboard({
  student,
  attempts = [],
  masteryStats,
  loading,
  error,
  onNavigate,
  onUpdateStudent,
  onOpenTutor,
}) {
  const uniqueTopicsCount = new Set(attempts.map((a) => a.topic)).size;
  const activeWeakConcept = isRealMisconception(student.weakConcept)
    ? student.weakConcept
    : masteryStats.latestMisconception !== "None"
      ? masteryStats.latestMisconception
      : null;

  const statCards = [
    {
      label: "Mastery Score",
      value: `${masteryStats.masteryScore}%`,
      sub:
        masteryStats.diagnosticPct !== null
          ? `0.4×Diag (${masteryStats.diagnosticPct}%) + 0.6×Practice (${masteryStats.practiceScore}%)`
          : "Combined learning performance",
      icon: Award,
      iconBg: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      label: "Questions Attempted",
      value: masteryStats.totalAttempts,
      sub: `${masteryStats.successfulAttempts} passed (>= 70%)`,
      icon: TrendingUp,
      iconBg: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Topics Explored",
      value: uniqueTopicsCount,
      sub: `Active: ${student.topic}`,
      icon: Layers,
      iconBg: "bg-orange-50 text-orange-600 ring-1 ring-orange-200/70",
    },
    {
      label: "Misconceptions Found",
      value: masteryStats.misconceptionCount,
      sub: activeWeakConcept
        ? "Targeted reteaching ready"
        : "No active gaps flagged",
      icon: AlertCircle,
      iconBg: "bg-violet-50 text-violet-600 ring-1 ring-violet-200/70",
    },
  ];

  const handleStartTopic = (topicTitle, level, destination = "Diagnostic") => {
    onUpdateStudent({ topic: topicTitle, level: level || student.level });
    onNavigate(destination);
  };

  return (
    <div className="space-y-7">
      {/* Welcome Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-7 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Today · {TODAY_FORMATTED}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            Welcome back, {student.name}!
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Ready to continue your adaptive learning journey on{" "}
            <strong className="text-slate-800">{student.topic}</strong>?
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate("Diagnostic")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 text-sm font-semibold transition cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            Smart Diagnostic
          </button>
          <button
            type="button"
            onClick={() => onNavigate("AI Tutor")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-sm font-semibold shadow-sm shadow-indigo-500/20 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Continue with AI Tutor
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {error}
        </div>
      )}

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {card.label}
                </p>
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${card.iconBg}`}
                >
                  <Icon className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-900 mt-3">
                {loading ? "—" : card.value}
              </p>
              <p className="text-xs text-slate-500 mt-1.5 truncate">
                {card.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Targeted Reteaching Callout if weak concept detected */}
      {activeWeakConcept && (
        <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                Adaptive Focus Detected
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">
                Targeted Misconception: {activeWeakConcept}
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                LearnMate detected a conceptual gap here. Review a tailored
                explanation or retry with a fresh example to verify mastery.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenTutor(
                  `I struggled with "${activeWeakConcept}" in ${student.topic}. Can you explain it step by step with a simple example and check my understanding?`,
                  activeWeakConcept
                )
              }
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition cursor-pointer"
            >
              Reteach in AI Tutor
            </button>
            <button
              type="button"
              onClick={() => onNavigate("Quiz")}
              className="px-4 py-2 rounded-xl bg-white border border-amber-300 hover:bg-amber-100/50 text-amber-900 text-xs font-semibold transition cursor-pointer"
            >
              Retry Practice
            </button>
          </div>
        </div>
      )}

      {/* AI Recommendations for You (matching reference screenshot) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-600" />
            <h2 className="text-lg font-bold text-slate-900">
              AI Recommendations for You
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("Diagnostic")}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 cursor-pointer"
          >
            Run Diagnostic <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CURATED_TOPICS.slice(0, 3).map((item, idx) => {
            const levelTone =
              item.defaultLevel === "Beginner"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700";
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md hover:border-indigo-200 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                      {item.category}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-violet-50 text-violet-700">
                      {idx === 0 ? "Recommended" : "Adaptive Path"}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {item.duration}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold text-[11px] ${levelTone}`}
                    >
                      {item.defaultLevel}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleStartTopic(item.title, item.defaultLevel, "Diagnostic")
                  }
                  className="mt-5 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Start Learning
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Proof of Learning + Recent Activity Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Proof of Learning
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Evidence-based mastery criteria
              </p>
            </div>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                masteryStats.mastered
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-indigo-50 text-indigo-700"
              }`}
            >
              {masteryStats.mastered ? "Mastered" : "In Progress"}
            </span>
          </div>

          <div className="space-y-3">
            {masteryStats.criteria.map((c) => (
              <div
                key={c.label}
                className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      c.met ? "text-emerald-600" : "text-slate-300"
                    }`}
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      {c.label}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {c.detail}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate("Analytics")}
            className="mt-4 w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            View Full Learning Analytics
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="lg:col-span-7">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900">
              Recent Verified Attempts
            </h2>
            {attempts.length > 5 && (
              <button
                type="button"
                onClick={() => onNavigate("Analytics")}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
              >
                View all ({attempts.length})
              </button>
            )}
          </div>
          <Progress attempts={attempts} compact />
        </div>
      </div>
    </div>
  );
}
