import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { getScoreTone, isRealMisconception } from "../utils/learning";

export default function Progress({ attempts = [], compact = false }) {
  const visibleAttempts = compact ? attempts.slice(0, 5) : attempts;

  return (
    <div className="space-y-4">
      {visibleAttempts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No learning attempts recorded yet
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Complete a Diagnostic or Practice Quiz question to see verified
            understanding metrics here.
          </p>
        </div>
      ) : (
        visibleAttempts.map((item, index) => {
          const score = Math.min(100, Math.max(0, Number(item.score) || 0));
          const tone = getScoreTone(score);
          const hasMisconception = isRealMisconception(item.misconception);

          return (
            <div
              key={`${item.timestamp}-${index}`}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-sm transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      score >= 70
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    {score >= 70 ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {item.topic}
                    </h4>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      {item.timestamp}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${tone.badge}`}
                  >
                    {score}% · {tone.label}
                  </span>
                </div>
              </div>

              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${tone.bar}`}
                  style={{ width: `${score}%` }}
                />
              </div>

              {hasMisconception && (
                <div className="mt-3.5 p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-amber-900">
                      Identified Misconception
                    </p>
                    <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                      {item.misconception}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
