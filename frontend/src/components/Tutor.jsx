import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Send,
  Loader2,
  CheckSquare,
  User,
  Bot,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { askTutor } from "../api";
import { LEVELS, LANGUAGES, isRealMisconception } from "../utils/learning";

function FormattedTutorMessage({ text }) {
  const lines = String(text || "").split("\n");
  const sectionPrefixes = [
    "Explanation:",
    "Example:",
    "Key takeaway:",
    "Check your understanding:",
  ];

  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
      {lines.map((line, i) => {
        const matched = sectionPrefixes.find((prefix) =>
          line.trim().startsWith(prefix)
        );
        if (matched) {
          const rest = line.trim().slice(matched.length).trim();
          return (
            <div key={i} className="pt-1.5">
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md mr-1.5">
                {matched.replace(":", "")}
              </span>
              {rest && <span>{rest}</span>}
            </div>
          );
        }
        return <p key={i}>{line}</p>;
      })}
    </div>
  );
}

export default function Tutor({
  student,
  onUpdateStudent,
  onNavigate,
  draftPrompt,
  onConsumeDraftPrompt,
}) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (overrideText) => {
    const textToSend = (overrideText ?? question).trim();
    if (!textToSend || loading) return;

    setMessages((prev) => [...prev, { role: "student", text: textToSend }]);
    if (!overrideText) setQuestion("");
    setLoading(true);

    try {
      const result = await askTutor({
        topic: student.topic || "Binary Search",
        level: student.level || "Beginner",
        language: student.language || "English",
        weak_concept: student.weakConcept || "None",
        question: textToSend,
      });

      setMessages((prev) => [
        ...prev,
        { role: "tutor", text: result.data.response },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "tutor",
          text: "Unable to connect to the AI tutor right now. Please ensure the FastAPI backend is running on port 8000.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!draftPrompt) return;
    const prompt = draftPrompt;
    const timer = setTimeout(() => {
      onConsumeDraftPrompt?.();
      sendMessage(prompt);
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftPrompt]);

  const hasWeak = isRealMisconception(student.weakConcept);

  const starterPrompts = [
    `Explain ${student.topic} from the beginning using a real-world analogy.`,
    hasWeak
      ? `Why do students struggle with "${student.weakConcept}" in ${student.topic}?`
      : `Give me a small step-by-step numerical example for ${student.topic}.`,
    `Ask me one conceptual question to test if I truly understand ${student.topic}.`,
  ];

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-5 h-[calc(100vh-140px)] min-h-[560px]">
      {/* Context Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">
              LearnMate AI Tutor
            </h1>
            <p className="text-xs text-slate-500">
              Adapts explanations to your level, language, and detected gaps
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
            <input
              type="text"
              value={student.topic}
              onChange={(e) => onUpdateStudent({ topic: e.target.value })}
              className="w-32 bg-transparent font-semibold text-slate-800 focus:outline-none"
              aria-label="Tutor topic"
            />
          </div>

          <select
            value={student.level}
            onChange={(e) => onUpdateStudent({ level: e.target.value })}
            className="text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700"
          >
            {LEVELS.map((lv) => (
              <option key={lv} value={lv}>
                {lv}
              </option>
            ))}
          </select>

          <select
            value={student.language}
            onChange={(e) => onUpdateStudent({ language: e.target.value })}
            className="text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          {hasWeak && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Focus: {student.weakConcept}
              <button
                type="button"
                onClick={() => onUpdateStudent({ weakConcept: "None" })}
                className="hover:text-amber-950 cursor-pointer"
                aria-label="Clear weak concept"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 bg-white rounded-3xl border border-slate-200/80 p-5 md:p-6 shadow-xs overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-8">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Sparkles className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              How can I help you master {student.topic}?
            </h2>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Ask a question in your own words. I will explain at your{" "}
              <strong>{student.level}</strong> level in{" "}
              <strong>{student.language}</strong> and check your understanding.
            </p>

            <div className="w-full space-y-2 mt-6">
              {starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 text-xs font-medium text-slate-700 transition cursor-pointer"
                >
                  “{prompt}”
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${
                msg.role === "student" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "tutor" && (
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-4 ${
                  msg.role === "student"
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
                    : "bg-slate-50 border border-slate-200/80 text-slate-800"
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-1.5">
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider ${
                      msg.role === "student"
                        ? "text-indigo-100"
                        : "text-indigo-600"
                    }`}
                  >
                    {msg.role === "student" ? student.name : "LearnMate AI"}
                  </span>
                </div>

                {msg.role === "student" ? (
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">
                    {msg.text}
                  </p>
                ) : (
                  <>
                    <FormattedTutorMessage text={msg.text} />
                    <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onNavigate("Quiz")}
                        className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                      >
                        <CheckSquare className="w-3.5 h-3.5" />
                        Verify understanding in Practice Quiz
                      </button>
                    </div>
                  </>
                )}
              </div>

              {msg.role === "student" && (
                <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
            <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-500">
              Adapting explanation for {student.level} level ({student.language}
              )...
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-xs flex items-center gap-2.5">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") sendMessage();
          }}
          disabled={loading}
          placeholder={`Ask about ${student.topic} in ${student.language}...`}
          className="flex-1 px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/70 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
        />
        <button
          type="button"
          onClick={() => sendMessage()}
          disabled={loading || !question.trim()}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </div>
    </div>
  );
}
