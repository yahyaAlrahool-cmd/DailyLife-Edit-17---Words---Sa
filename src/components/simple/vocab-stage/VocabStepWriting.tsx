import { useState } from "react";
import { BookOpen, CheckCircle2, Eye, EyeOff, Send, Volume2 } from "lucide-react";
import type {
  ConnectedReadingArtifact,
  OxfordVocabularyEntry,
  WritingActivityMode,
  WritingExerciseItem,
  WritingItemSubmission,
} from "@/lib/simple/vocab-stage/schemas";
import type { UiLang } from "@/content/simple/ui-strings";
import { audioManager } from "@/lib/simple/audio/audio-manager";

interface VocabStepWritingProps {
  mode: WritingActivityMode;
  items: readonly WritingExerciseItem[];
  reading: ConnectedReadingArtifact;
  entries: readonly OxfordVocabularyEntry[];
  drafts: Record<string, string>;
  submissions: Record<string, WritingItemSubmission>;
  lang: UiLang;
  showArabicHelp: boolean;
  audioSpeed: 0.75 | 1 | 1.25;
  onChangeDraft: (itemId: string, text: string) => void;
  onEvaluateItem: (item: WritingExerciseItem, text: string) => void;
}

export function VocabStepWriting({
  mode,
  items,
  reading,
  entries,
  drafts,
  submissions,
  lang,
  showArabicHelp,
  audioSpeed,
  onChangeDraft,
  onEvaluateItem,
}: VocabStepWritingProps) {
  const isAr = lang === "ar";
  const [taskIdx, setTaskIdx] = useState(0);
  const [showPassageRef, setShowPassageRef] = useState(false);
  const [showModelAnswer, setShowModelAnswer] = useState(false);

  const safeIdx = Math.max(0, Math.min(items.length - 1, taskIdx));
  const current = items[safeIdx] ?? items[0]!;
  const draftText = drafts[current.id] ?? submissions[current.id]?.userText ?? "";
  const sub = submissions[current.id] ?? null;

  const isTextBased = mode === "text_based";
  const completedCount = items.filter((item) => Boolean(submissions[item.id])).length;

  return (
    <div className="mx-auto flex w-full max-w-5xl items-center gap-7 py-2">
      {/* Left cover card matching prototype .cv (hidden on mobile < 768px) */}
      <aside
        aria-hidden="true"
        className="relative hidden h-[360px] w-[230px] shrink-0 flex-col justify-end overflow-hidden rounded-[24px] border border-[#262224] bg-gradient-to-br from-[#1c3a2b] via-[#0f1a14] to-[#151315] p-5 md:flex"
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: "linear-gradient(transparent 45%, rgba(0, 0, 0, 0.85))",
          }}
        />
        <div className="relative z-10 space-y-1">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#2fd37a]">
            {isTextBased ? "A1 · READING" : "A1 · VOCABULARY"}
          </p>
          <h3 className="text-lg font-extrabold leading-tight text-[#f3f1f2]">
            {isTextBased ? reading.titleEn : "Write with your words"}
          </h3>
          <p className="text-xs text-[#d6d1d2]">
            {items.length} {items.length === 1 ? "task" : "tasks"} · {completedCount}/{items.length}{" "}
            checked
          </p>
        </div>
      </aside>

      {/* Right workspace */}
      <div className="min-w-0 flex-1 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#2fd37a]">
              {isTextBased
                ? isAr
                  ? "الكتابة أ · فهم وإعادة بناء النص"
                  : "Writing Activity A · Text-Based Writing"
                : isAr
                  ? "الكتابة ب · توظيف المفردات والمتلازمات"
                  : "Writing Activity B · Vocabulary & Phrase Writing"}
            </p>
            <h2 className="text-xl font-extrabold text-[#f3f1f2] sm:text-2xl">
              {isAr ? current.titleAr : current.titleEn}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isTextBased && (
              <button
                type="button"
                onClick={() => setShowPassageRef((v) => !v)}
                className="dh-simple-btn dh-simple-btn-surface min-h-[36px] px-3 text-xs"
              >
                <BookOpen className="size-3.5 text-[#2fd37a]" aria-hidden="true" />
                <span>{showPassageRef ? "Hide Passage" : "View Reading Passage"}</span>
              </button>
            )}

            {items.length > 1 && (
              <div className="flex gap-1.5">
                {items.map((item, idx) => {
                  const checked = Boolean(submissions[item.id]);
                  const active = idx === safeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setShowModelAnswer(false);
                        setTaskIdx(idx);
                      }}
                      className={`h-8 min-w-[30px] rounded-full px-2 text-xs font-bold ${
                        active
                          ? "bg-[#2fd37a] text-[#05150c]"
                          : checked
                            ? "border border-[#1f6b45] bg-[#0f2a1c] text-[#34d880]"
                            : "border border-[#262224] bg-[#151315] text-[#9a9496]"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Optional passage drawer in Writing A */}
        {isTextBased && showPassageRef && (
          <div className="rounded-[14px] border border-[#1f6b45] bg-[#151315] p-3.5 text-sm leading-relaxed text-[#f3f1f2]">
            {reading.paragraphs.map((p) => (
              <p key={p.id} className="mb-1.5 last:mb-0">
                {p.text}
              </p>
            ))}
          </div>
        )}

        {/* Prompt & instruction */}
        <div className="space-y-1.5">
          <p className="text-sm font-bold text-[#f3f1f2]">{current.promptEn}</p>
          {(isAr || showArabicHelp) && (
            <p className="dh-ar text-sm text-[#9a9496]" dir="rtl">
              {current.promptAr}
            </p>
          )}
          <p className="text-xs text-[#9a9496]">{current.instructionEn}</p>
        </div>

        {/* Activity B clickable target word & collocation chips */}
        {!isTextBased &&
          (current.targetWords.length > 0 || current.targetCollocations.length > 0) && (
            <div className="flex flex-wrap items-center gap-2">
              {current.targetCollocations.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => audioManager.speakText(col, audioSpeed)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#1f6b45] bg-[#0f2a1c] px-3 py-1 text-xs font-bold text-[#34d880]"
                >
                  <Volume2 className="size-3" aria-hidden="true" />
                  <span>{col}</span>
                </button>
              ))}
              {current.targetWords.map((w) => {
                const found = entries.find(
                  (e) =>
                    e.word.toLowerCase() === w.toLowerCase() ||
                    e.acceptedForms.some((f) => f.toLowerCase() === w.toLowerCase()),
                );
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => audioManager.speakText(w, audioSpeed)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#262224] bg-[#151315] px-3 py-1 text-xs font-bold text-[#f3f1f2] hover:border-[#2fd37a]"
                  >
                    <span>{w}</span>
                    {found && <span className="dh-ar text-[#9a9496]">({found.arabicTranslation})</span>}
                  </button>
                );
              })}
            </div>
          )}

        {/* Editor */}
        <div className="space-y-2.5">
          <textarea
            value={draftText}
            onChange={(e) => onChangeDraft(current.id, e.target.value)}
            rows={4}
            placeholder={
              isAr ? "اكتب إجابتك بالإنجليزية هنا..." : "Write 1–3 sentences in English..."
            }
            aria-label={current.titleEn}
            className="w-full resize-none rounded-[16px] border border-[#262224] bg-[#151315] p-4 text-base font-semibold leading-relaxed text-[#f3f1f2] placeholder:text-[#5c5557] focus:border-[#1f6b45] focus:outline-none sm:text-lg"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[#9a9496]">{isAr ? current.hintAr : current.hintEn}</span>
            <button
              type="button"
              disabled={!draftText.trim()}
              onClick={() => onEvaluateItem(current, draftText)}
              className="dh-simple-btn dh-simple-btn-primary min-h-[42px] px-5 text-xs font-bold"
            >
              <Send className="size-3.5" aria-hidden="true" />
              <span>{isAr ? "تحقق من كتابتي" : "Check Writing"}</span>
            </button>
          </div>
        </div>

        {/* Post-submission feedback only (model answer NEVER exposed prior to submission) */}
        {sub && (
          <div className="space-y-2.5 rounded-[16px] border border-[#262224] bg-[#151315] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#2fd37a]">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                <span>
                  Score: {sub.scorePct}% · {sub.passed ? "Strong" : "Needs Polish"}
                </span>
              </span>

              <button
                type="button"
                onClick={() => setShowModelAnswer((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#9a9496] hover:text-[#f3f1f2]"
              >
                {showModelAnswer ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                <span>{showModelAnswer ? "Hide Model" : "Model Answer"}</span>
              </button>
            </div>

            {sub.strengthsEn.length > 0 && (
              <div className="space-y-0.5 text-xs text-[#f3f1f2]">
                {sub.strengthsEn.map((s, idx) => (
                  <p key={idx} className="text-[#34d880]">
                    • {s}
                  </p>
                ))}
              </div>
            )}

            {sub.issuesEn.length > 0 && (
              <div className="space-y-1 rounded-[12px] border border-[#ffb454]/40 bg-[#ffb454]/10 p-3">
                {sub.issuesEn.map((iss, idx) => (
                  <p key={idx} className="text-xs text-[#f3f1f2]">
                    • {iss}
                  </p>
                ))}
                {(isAr || showArabicHelp) &&
                  sub.issuesAr.map((iss, idx) => (
                    <p key={`ar-${idx}`} className="dh-ar text-xs text-[#9a9496]" dir="rtl">
                      • {iss}
                    </p>
                  ))}
              </div>
            )}

            {(showModelAnswer || sub.issuesEn.length > 0) && (
              <div className="rounded-[12px] border border-[#262224] bg-[#0e0d0e] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-extrabold uppercase text-[#2fd37a]">
                    Suggested / Model Answer
                  </p>
                  <button
                    type="button"
                    onClick={() => audioManager.speakText(current.modelAnswerEn, audioSpeed)}
                    aria-label="Listen to model answer"
                    className="text-[#2fd37a]"
                  >
                    <Volume2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-1 text-xs font-semibold text-[#f3f1f2]">
                  {sub.correctedExampleEn}
                </p>
                {(isAr || showArabicHelp) && (
                  <p className="dh-ar mt-0.5 text-xs text-[#9a9496]" dir="rtl">
                    {current.modelAnswerAr}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
