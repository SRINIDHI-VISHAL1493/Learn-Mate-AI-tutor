import { useState } from "react";
import {
  Compass,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Loader2,
  Brain,
  CheckSquare,
} from "lucide-react";
import { generateQuestion, evaluateAnswer } from "../api";
import {
  DIAGNOSTIC_BANKS,
  LEVELS,
  isRealMisconception,
} from "../utils/learning";

export default function Diagnostic({
  student,
  onUpdateStudent,
  onNavigate,
  onOpenTutor,
  onAttemptSaved,
}) {
  const availableBankTopics = Object.keys(DIAGNOSTIC_BANKS);

  const [topic, setTopic] = useState(
    DIAGNOSTIC_BANKS[student.topic] ? student.topic : "Binary Search"
  );
  const [mode, setMode] = useState("bank"); // "bank" | "ai"

  // 5-question curated diagnostic state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [bankResult, setBankResult] = useState(null);

  // AI open-ended diagnostic state
  const [aiLevel, setAiLevel] = useState(student.level || "Beginner");
  const [aiQuestion, setAiQuestion] = useState(null);
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiResult, setAiResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const questions = DIAGNOSTIC_BANKS[topic] || DIAGNOSTIC_BANKS["Binary Search"];

  const resetBankDiagnostic = (nextTopic = topic) => {
    setTopic(nextTopic);
    setCurrentIdx(0);
    setSelectedAnswers({});
    setBankResult(null);
    setError("");
  };

  const handleSelectOption = (optionIdx) => {
    setSelectedAnswers((prev) => ({ ...prev, [currentIdx]: optionIdx }));
    setError("");
  };

  const handleSubmitBankDiagnostic = () => {
    if (Object.keys(selectedAnswers).length < questions.length) {
      setError("Please answer all 5 diagnostic questions before submitting.");
      return;
    }

    let correctCount = 0;
    const details = questions.map((q, idx) => {
      const chosen = selectedAnswers[idx];
      const isCorrect = chosen === q.answer;
      if (isCorrect) correctCount += 1;
      return {
        question: q.question,
        concept: q.concept,
        chosenText: q.options[chosen],
        correctText: q.options[q.answer],
        isCorrect,
      };
    });

    const score = Math.round((correctCount / questions.length) * 100);
    const derivedLevel =
      score < 40 ? "Beginner" : score < 70 ? "Intermediate" : "Advanced";

    const weakConcepts = Array.from(
      new Set(details.filter((d) => !d.isCorrect).map((d) => d.concept))
    );

    const primaryWeak = weakConcepts[0] || "None";

    onUpdateStudent({
      topic,
      level: derivedLevel,
      diagnosticScore: score,
      diagnosticWeakConcepts: weakConcepts,
      weakConcept: primaryWeak,
    });

    setBankResult({
      score,
      correctCount,
      total: questions.length,
      level: derivedLevel,
      weakConcepts,
      details,
    });
  };

  // AI Open-Ended Diagnostic handlers
  const startAiDiagnostic = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic.");
      return;
    }
    try {
      setLoading(true);
      setError("");
      setAiQuestion(null);
      setAiResult(null);
      setAiAnswer("");

      const res = await generateQuestion({
        topic: topic.trim(),
        level: aiLevel,
        weak_concept: student.weakConcept || "None",
      });
      setAiQuestion(res.data);
    } catch {
      setError("Unable to generate a diagnostic question. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  const submitAiDiagnostic = async () => {
    if (!aiAnswer.trim()) {
      setError("Please write your answer before submitting.");
      return;
    }
    try {
      setLoading(true);
      setError("");

      const res = await evaluateAnswer({
        student_id: Number(student.student_id),
        topic: topic.trim(),
        level: aiLevel,
        question: aiQuestion.question,
        correct_answer: aiQuestion.expected_answer,
        student_answer: aiAnswer.trim(),
      });

      const evaluation = res.data;
      setAiResult(evaluation);

      const newScore = Number(evaluation.score) || 0;
      const derivedLevel =
        newScore < 40 ? "Beginner" : newScore < 70 ? "Intermediate" : "Advanced";

      onUpdateStudent({
        topic: topic.trim(),
        level: derivedLevel,
        diagnosticScore: newScore,
        weakConcept: isRealMisconception(evaluation.misconception)
          ? evaluation.misconception
          : "None",
      });

      onAttemptSaved?.();
    } catch {
      setError("Unable to evaluate your answer. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = questions[currentIdx];
  const answeredCount = Object.keys(selectedAnswers).length;
  const progressPct = Math.round((answeredCount / questions.length) * 100);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
            <Compass className="w-4 h-4" />
            Smart Diagnostic Assessment
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Discover Your Starting Profile
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Calibrates your proficiency level (Beginner / Intermediate /
            Advanced) and detects prerequisite gaps before teaching.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="inline-flex p-1 bg-slate-100 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => {
              setMode("bank");
              setError("");
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === "bank"
                ? "bg-white text-indigo-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            5-Question Check
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("ai");
              setError("");
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === "ai"
                ? "bg-white text-indigo-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            AI Open-Ended
          </button>
        </div>
      </div>

      {mode === "bank" ? (
        <div className="space-y-5">
          {/* Topic Selector */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Select Diagnostic Topic
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                {availableBankTopics.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => resetBankDiagnostic(t)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                      topic === t
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {bankResult && (
              <button
                type="button"
                onClick={() => resetBankDiagnostic(topic)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retake Diagnostic
              </button>
            )}
          </div>

          {!bankResult ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-7 shadow-xs">
              {/* Progress Indicator */}
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
                <span>
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <span className="text-indigo-600">
                  Concept: {currentQuestion.concept}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-6">
                <div
                  className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(20, progressPct)}%` }}
                />
              </div>

              <h2 className="text-lg md:text-xl font-bold text-slate-900 mb-5">
                {currentQuestion.question}
              </h2>

              <div className="space-y-3">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = selectedAnswers[currentIdx] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left p-4 rounded-2xl border transition flex items-center gap-3.5 cursor-pointer ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20"
                          : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                          isSelected
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-sm font-medium text-slate-800">
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              {error && (
                <p className="mt-4 text-xs font-semibold text-rose-600">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-between gap-3 mt-7 pt-5 border-t border-slate-100">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>

                <div className="flex items-center gap-1.5">
                  {questions.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCurrentIdx(i)}
                      className={`w-2.5 h-2.5 rounded-full transition cursor-pointer ${
                        i === currentIdx
                          ? "bg-indigo-600 scale-110"
                          : selectedAnswers[i] !== undefined
                            ? "bg-indigo-300"
                            : "bg-slate-200"
                      }`}
                      aria-label={`Jump to question ${i + 1}`}
                    />
                  ))}
                </div>

                {currentIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                    }
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    Next Question
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmitBankDiagnostic}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    Submit Diagnostic
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Diagnostic Results Card */
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    Learner Profile Calibrated
                  </span>
                  <h2 className="text-2xl font-bold text-slate-900 mt-1">
                    {topic} Diagnostic: {bankResult.score}% (
                    {bankResult.correctCount}/{bankResult.total})
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Your workspace proficiency has been updated automatically.
                  </p>
                </div>

                <div className="px-4 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-100 text-center shrink-0">
                  <p className="text-[11px] font-semibold text-indigo-600 uppercase">
                    Initial Proficiency
                  </p>
                  <p className="text-lg font-extrabold text-indigo-900">
                    {bankResult.level}
                  </p>
                </div>
              </div>

              {bankResult.weakConcepts.length > 0 ? (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-sm mb-2">
                    <Brain className="w-4 h-4 text-amber-600" />
                    Weak Concepts Detected
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {bankResult.weakConcepts.map((wc) => (
                      <span
                        key={wc}
                        className="text-xs font-semibold px-3 py-1 rounded-full bg-white text-amber-800 border border-amber-200"
                      >
                        {wc}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  All prerequisite concepts answered correctly! You're ready for
                  advanced practice.
                </div>
              )}

              {/* Question-by-question breakdown */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Concept Breakdown
                </h3>
                {bankResult.details.map((d, i) => (
                  <div
                    key={i}
                    className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                      d.isCorrect
                        ? "bg-emerald-50/40 border-emerald-200/70"
                        : "bg-rose-50/40 border-rose-200/70"
                    }`}
                  >
                    {d.isCorrect ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div className="text-xs space-y-1">
                      <p className="font-bold text-slate-900">
                        {d.concept}:{" "}
                        <span className="font-medium text-slate-700">
                          {d.question}
                        </span>
                      </p>
                      {!d.isCorrect && (
                        <p className="text-slate-600">
                          Your answer:{" "}
                          <span className="text-rose-700 font-semibold">
                            {d.chosenText}
                          </span>{" "}
                          · Expected:{" "}
                          <span className="text-emerald-700 font-semibold">
                            {d.correctText}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Action buttons to continue learning workflow */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onOpenTutor(
                      bankResult.weakConcepts.length > 0
                        ? `I just completed the ${topic} diagnostic (${bankResult.score}%). My weak concepts are: ${bankResult.weakConcepts.join(", ")}. Please teach me these step by step at a ${bankResult.level} level.`
                        : `I scored ${bankResult.score}% on the ${topic} diagnostic. Challenge me with deeper ${bankResult.level} intuition!`,
                      bankResult.weakConcepts[0] || "None"
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {bankResult.weakConcepts.length > 0
                    ? "Ask AI Tutor to Teach Weak Concepts"
                    : "Explore Deeper with AI Tutor"}
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("Quiz")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer"
                >
                  <CheckSquare className="w-4 h-4 text-indigo-600" />
                  Start Adaptive Practice
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* AI Open-Ended Diagnostic (works for ANY custom topic via FastAPI + Gemini) */
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              AI-Generated Diagnostic (Any Topic)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Topic
                </label>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Enter any topic (e.g. Recursion, SQL Joins)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Target Level
                </label>
                <select
                  value={aiLevel}
                  onChange={(e) => setAiLevel(e.target.value)}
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

            <button
              type="button"
              onClick={startAiDiagnostic}
              disabled={loading || !topic.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {loading && !aiQuestion ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Question...
                </>
              ) : (
                <>
                  <Compass className="w-4 h-4" />
                  Generate Diagnostic Question
                </>
              )}
            </button>
          </div>

          {aiQuestion && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-indigo-700 uppercase tracking-wider">
                  Diagnostic Prompt
                </h3>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                  Difficulty: {aiQuestion.difficulty || aiLevel}
                </span>
              </div>
              <p className="text-base font-semibold text-slate-900 leading-relaxed">
                {aiQuestion.question}
              </p>

              <textarea
                rows={4}
                value={aiAnswer}
                onChange={(e) => setAiAnswer(e.target.value)}
                disabled={!!aiResult}
                placeholder="Explain your reasoning in your own words..."
                className="w-full p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              {!aiResult && (
                <button
                  type="button"
                  onClick={submitAiDiagnostic}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Evaluating Understanding...
                    </>
                  ) : (
                    "Submit Answer"
                  )}
                </button>
              )}
            </div>
          )}

          {aiResult && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">
                  Diagnostic Evaluation
                </h3>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    aiResult.correct
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  Score: {aiResult.score}% ·{" "}
                  {aiResult.correct ? "Understood" : "Needs Improvement"}
                </span>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                <strong className="text-slate-900">Feedback:</strong>{" "}
                {aiResult.feedback}
              </p>

              {isRealMisconception(aiResult.misconception) && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <p className="text-xs font-bold text-amber-900">
                    Identified Misconception
                  </p>
                  <p className="text-xs text-amber-800 mt-1">
                    {aiResult.misconception}
                  </p>
                </div>
              )}

              <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100">
                <p className="text-xs font-bold text-indigo-900">
                  Personalized Explanation
                </p>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                  {aiResult.remedial_explanation}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={startAiDiagnostic}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Try Another Question
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenTutor(
                      `Based on my answer to "${aiQuestion.question}", please help me understand ${
                        isRealMisconception(aiResult.misconception)
                          ? aiResult.misconception
                          : topic
                      } step by step.`,
                      isRealMisconception(aiResult.misconception)
                        ? aiResult.misconception
                        : "None"
                    )
                  }
                  className="px-4 py-2 rounded-xl border border-indigo-200 text-indigo-700 bg-indigo-50 text-xs font-semibold cursor-pointer"
                >
                  Discuss in AI Tutor
                </button>
              </div>
            </div>
          )}

          {error && (
            <p className="text-xs font-semibold text-rose-600">{error}</p>
          )}
        </div>
      )}
    </div>
  );
}
