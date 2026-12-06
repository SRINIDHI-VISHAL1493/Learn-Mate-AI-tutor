import { useState } from "react";
import {
  CheckSquare,
  Sparkles,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  Target,
} from "lucide-react";
import { generateQuestion, evaluateAnswer } from "../api";
import {
  LEVELS,
  getScoreTone,
  isRealMisconception,
} from "../utils/learning";

export default function Quiz({
  student,
  onUpdateStudent,
  onOpenTutor,
  onAttemptSaved,
}) {
  const [topic, setTopic] = useState(student.topic || "Binary Search");
  const [level, setLevel] = useState(student.level || "Beginner");
  const [weakConcept, setWeakConcept] = useState(student.weakConcept || "None");

  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState("");
  const [submittedAnswer, setSubmittedAnswer] = useState("");
  const [result, setResult] = useState(null);

  const [attempts, setAttempts] = useState(0);
  const [totalScore, setTotalScore] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateNewQuestion = async (focusConcept = weakConcept) => {
    if (!topic.trim()) {
      setError("Please enter a topic.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setQuestion(null);
      setAnswer("");
      setSubmittedAnswer("");
      setResult(null);

      onUpdateStudent({ topic: topic.trim(), level });

      const response = await generateQuestion({
        topic: topic.trim(),
        level,
        weak_concept: focusConcept || "None",
      });

      setQuestion(response.data);
    } catch {
      setError("Unable to generate a question. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!answer.trim()) {
      setError("Please enter your answer.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const currentAnswer = answer.trim();
      setSubmittedAnswer(currentAnswer);

      const response = await evaluateAnswer({
        student_id: Number(student.student_id),
        topic: topic.trim(),
        level,
        question: question.question,
        correct_answer: question.expected_answer,
        student_answer: currentAnswer,
      });

      const evaluation = response.data;
      setResult(evaluation);
      setAttempts((prev) => prev + 1);
      setTotalScore((prev) => prev + Number(evaluation.score || 0));

      if (isRealMisconception(evaluation.misconception)) {
        setWeakConcept(evaluation.misconception);
        onUpdateStudent({ weakConcept: evaluation.misconception });
      } else if (evaluation.next_action === "advance") {
        setWeakConcept("None");
        onUpdateStudent({ weakConcept: "None" });
      }

      onAttemptSaved?.();
    } catch {
      setError("Unable to evaluate your answer. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const averageScore = attempts ? Math.round(totalScore / attempts) : 0;
  const hasActiveWeak = isRealMisconception(weakConcept);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header + Session Stats */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
            <CheckSquare className="w-4 h-4" />
            Adaptive Practice & Misconception Loop
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Practice Quiz</h1>
          <p className="text-xs text-slate-500 mt-1">
            Answers are evaluated for conceptual understanding—not memorized
            wording.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <p className="text-[11px] font-semibold text-slate-500 uppercase">
              Session Attempts
            </p>
            <p className="text-lg font-bold text-slate-900">{attempts}</p>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-100 text-center">
            <p className="text-[11px] font-semibold text-indigo-600 uppercase">
              Session Avg
            </p>
            <p className="text-lg font-bold text-indigo-900">{averageScore}%</p>
          </div>
        </div>
      </div>

      {/* Quiz Settings Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Topic
            </label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Binary Search"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Proficiency Level
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {LEVELS.map((lv) => (
                <option key={lv} value={lv}>
                  {lv}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasActiveWeak && (
          <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-900">
              <Target className="w-4 h-4 text-amber-600" />
              Adaptive Target: {weakConcept}
            </span>
            <button
              type="button"
              onClick={() => {
                setWeakConcept("None");
                onUpdateStudent({ weakConcept: "None" });
              }}
              className="text-amber-700 hover:text-amber-950 font-semibold cursor-pointer"
            >
              Clear focus
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => generateNewQuestion(weakConcept)}
          disabled={loading || !topic.trim() || (!!question && !result)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-semibold shadow-sm disabled:opacity-50 cursor-pointer"
        >
          {loading && !question ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating Adaptive Question...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Generate Question
            </>
          )}
        </button>
      </div>

      {/* Active Question */}
      {question && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Understanding Check
            </h2>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
              Difficulty: {question.difficulty || level}
            </span>
          </div>

          <p className="text-base font-semibold text-slate-900 leading-relaxed">
            {question.question}
          </p>

          <textarea
            rows={4}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Write your explanation here..."
            disabled={!!result}
            className="w-full p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-75"
          />

          {!result && (
            <button
              type="button"
              onClick={submitAnswer}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Evaluating Concept...
                </>
              ) : (
                "Submit Answer"
              )}
            </button>
          )}
        </div>
      )}

      {/* Adaptive Evaluation Feedback (Phase 7.3 & 7.4) */}
      {result && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-7 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              {result.correct ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-amber-600" />
              )}
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {result.correct
                    ? "Concept Demonstrated!"
                    : "Needs Improvement"}
                </h2>
                <p className="text-xs text-slate-500">
                  Recommended next step:{" "}
                  <strong className="uppercase text-indigo-700">
                    {result.next_action}
                  </strong>
                </p>
              </div>
            </div>

            <span
              className={`text-sm font-bold px-3.5 py-1.5 rounded-full ${
                getScoreTone(result.score).badge
              }`}
            >
              Score: {result.score}%
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Your Answer
              </p>
              <p className="text-xs text-slate-800 mt-1.5 leading-relaxed">
                “{submittedAnswer}”
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                What the Evaluator Observed
              </p>
              <p className="text-xs text-slate-800 mt-1.5 leading-relaxed">
                {result.feedback}
              </p>
            </div>
          </div>

          {isRealMisconception(result.misconception) && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-amber-900">
                  What You Missed (Misconception Detected)
                </p>
                <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                  {result.misconception}
                </p>
              </div>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
            <p className="text-xs font-bold text-indigo-900">
              Your Personalized Explanation
            </p>
            <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
              {result.remedial_explanation}
            </p>
          </div>

          {/* Retry / Reteach Loop Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {result.next_action === "reteach" ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    generateNewQuestion(
                      isRealMisconception(result.misconception)
                        ? result.misconception
                        : weakConcept
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  Retry Concept with New Question
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenTutor(
                      `I missed this question on ${topic}: "${question.question}". My answer was "${submittedAnswer}". The misconception identified was "${result.misconception}". Please reteach this simply and give me an analogy.`,
                      isRealMisconception(result.misconception)
                        ? result.misconception
                        : weakConcept
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Ask AI Tutor to Reteach This
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => generateNewQuestion("None")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
              >
                Next Adaptive Question
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
    </div>
  );
}
