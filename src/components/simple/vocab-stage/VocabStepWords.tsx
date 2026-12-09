import { useEffect, useState, type ReactNode } from "react";
import { Check, Volume2 } from "lucide-react";
import type { OxfordVocabularyEntry, WordStudyStatus } from "@/lib/simple/vocab-stage/schemas";
import type { UiLang } from "@/content/simple/ui-strings";
import { audioManager } from "@/lib/simple/audio/audio-manager";
import { scoreSpokenWordMatch } from "@/lib/simple/typing-matcher";
import { useSpeechRecognition } from "@/lib/simple/useSpeechRecognition";
import { InlineTextTypist } from "@/components/simple/stage/InlineTextTypist";

interface VocabStepWordsProps {
  entries: readonly OxfordVocabularyEntry[];
  currentWordIdx: number;
  studyById: Record<string, WordStudyStatus>;
  lang: UiLang;
  audioSpeed: 0.75 | 1 | 1.25;
  onSelectWordIdx: (idx: number) => void;
  onUpdateStudy: (entryId: string, patch: Partial<WordStudyStatus>) => void;
  onContinueToReading: () => void;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlightExampleTarget(sentence: string, acceptedForms: readonly string[]): ReactNode {
  const sorted = [...acceptedForms]
    .map((f) => f.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  if (sorted.length === 0) return sentence;
  const pattern = new RegExp(`\\b(${sorted.map(escapeRegExp).join("|")})\\b`, "gi");
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(sentence)) !== null) {
    if (match.index > lastIndex) {
      parts.push(sentence.slice(lastIndex, match.index));
    }
    parts.push(
      <em key={key++} className="not-italic text-[#2fd37a]">
        {match[0]}
      </em>,
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < sentence.length) {
    parts.push(sentence.slice(lastIndex));
  }
  return parts.length > 0 ? parts : sentence;
}

export function VocabStepWords({
  entries,
  currentWordIdx,
  studyById,
  lang,
  audioSpeed,
  onSelectWordIdx,
  onUpdateStudy,
}: VocabStepWordsProps) {
  const safeIdx = Math.max(0, Math.min(entries.length - 1, currentWordIdx));
  const entry = entries[safeIdx] ?? entries[0]!;
  const study = studyById[entry.id] ?? {
    listened: false,
    spokenChecked: false,
    typedCompleted: false,
    completed: false,
  };

  const isAr = lang === "ar";
  const [examplePage, setExamplePage] = useState<0 | 1>(0);
  const [typingNonce, setTypingNonce] = useState(0);
  const [spokenMatchPct, setSpokenMatchPct] = useState<number | null>(null);

  const primaryTypeTarget = entry.acceptedForms[0] ?? entry.word;

  const speech = useSpeechRecognition({
    lang: "en-US",
    continuous: false,
    interimResults: true,
    onFinalSegment: (_segment, finalText) => {
      if (!finalText.trim()) return;
      const bestScore = Math.max(
        ...entry.acceptedForms.map((f) => scoreSpokenWordMatch(f, finalText)),
      );
      setSpokenMatchPct(bestScore);
      onUpdateStudy(entry.id, {
        spokenChecked: true,
        spokenTranscript: finalText,
        completed: true,
      });
    },
  });

  useEffect(() => {
    setSpokenMatchPct(null);
    setExamplePage(0);
    return () => {
      speech.stop();
      audioManager.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry.id]);

  const handleListenWord = () => {
    audioManager.speakText(entry.word, audioSpeed);
    onUpdateStudy(entry.id, { listened: true });
  };

  const handleToggleSayIt = async () => {
    audioManager.stop();
    if (speech.listening) {
      speech.stop();
      return;
    }
    speech.setTranscript("");
    setSpokenMatchPct(null);
    await speech.start({ continuous: false });
  };

  // Show 2 examples per compact page so desktop 1440x810/900 and mobile never overflow
  const visibleExamples =
    examplePage === 0 ? entry.examples.slice(0, 2) : entry.examples.slice(2, 5);
  const exampleStartIdx = examplePage === 0 ? 0 : 2;

  return (
    <div className="relative mx-auto flex w-full max-w-5xl flex-col justify-between gap-4 py-1">
      {/* Subtle word index selector strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold tracking-wide text-[#9a9496]">
          {entry.partOfSpeech} ·{" "}
          {isAr
            ? `الكلمة ${safeIdx + 1} من ${entries.length}`
            : `word ${safeIdx + 1} of ${entries.length}`}{" "}
          · {entry.ipa}
        </p>

        {entries.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {entries.map((item, idx) => {
              const done = studyById[item.id]?.completed;
              const current = idx === safeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    audioManager.stop();
                    onSelectWordIdx(idx);
                  }}
                  aria-label={`Word ${idx + 1}: ${item.word}`}
                  className={`h-7 min-w-[28px] rounded-full px-2 text-[11px] font-bold transition-colors ${
                    current
                      ? "bg-[#2fd37a] text-[#05150c]"
                      : done
                        ? "border border-[#1f6b45] bg-[#0f2a1c] text-[#34d880]"
                        : "border border-[#262224] bg-[#151315] text-[#9a9496] hover:text-[#f3f1f2]"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main focal word + Say it + Listen row */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <InlineTextTypist
              key={`${entry.id}-${typingNonce}`}
              targetText={primaryTypeTarget}
              initialBuffer={study.typedCompleted ? primaryTypeTarget : ""}
              align="left"
              showTouchHint={false}
              ariaLabel={`Type ${primaryTypeTarget}`}
              textClassName="text-5xl sm:text-7xl lg:text-[84px] font-extrabold leading-none tracking-tight"
              onComplete={() => {
                onUpdateStudy(entry.id, {
                  typedCompleted: true,
                  completed: true,
                });
              }}
            />
            {study.typedCompleted && (
              <button
                type="button"
                onClick={() => {
                  onUpdateStudy(entry.id, { typedCompleted: false });
                  setTypingNonce((n) => n + 1);
                }}
                className="mt-1.5 text-xs font-semibold text-[#9a9496] hover:text-[#f3f1f2]"
              >
                {isAr ? "اكتبها مرة أخرى" : "Type again"}
              </button>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleToggleSayIt()}
              disabled={!speech.supported && !speech.listening}
              aria-label={isAr ? "انطق الكلمة" : "Say it"}
              className="group inline-flex items-center gap-3 rounded-full py-1 pr-2 text-sm font-bold text-[#f3f1f2] disabled:opacity-50"
            >
              <span className="relative grid size-[50px] place-items-center rounded-full bg-[#1a3d2d]">
                {speech.listening && (
                  <>
                    <span className="dh-sayit-ripple" aria-hidden="true" />
                    <span className="dh-sayit-ripple dh-sayit-ripple-2" aria-hidden="true" />
                  </>
                )}
                <span className="size-[36px] rounded-full bg-[#34d880] transition-transform group-hover:scale-105" />
              </span>
              <span>
                {speech.listening
                  ? isAr
                    ? "جاري الاستماع..."
                    : "Listening..."
                  : isAr
                    ? "انطقها"
                    : "Say it"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleListenWord}
              className="dh-simple-btn dh-simple-btn-surface h-[44px] rounded-[12px] px-4 text-sm font-semibold"
            >
              <Volume2 className="size-4 text-[#f3f1f2]" aria-hidden="true" />
              <span>{isAr ? "استمع" : "Listen"}</span>
            </button>
          </div>
        </div>

        {/* Spoken feedback status if triggered */}
        {(speech.displayTranscript || speech.errorMessage) && (
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {speech.displayTranscript && (
              <span className="rounded-full border border-[#1f6b45] bg-[#0f2a1c] px-3 py-1 font-semibold text-[#34d880]">
                Heard: “{speech.displayTranscript}”
                {spokenMatchPct !== null ? ` (${spokenMatchPct}% match)` : ""}
              </span>
            )}
            {speech.errorMessage && <span className="text-[#ffb454]">{speech.errorMessage}</span>}
          </div>
        )}

        {/* Arabic meaning */}
        <p className="dh-ar w-fit text-2xl font-bold text-[#cfcaca]" dir="rtl">
          {entry.arabicTranslation}
        </p>

        {/* Highlighted example sentences with clean 2+3 pager */}
        <div className="space-y-3 pt-1">
          {visibleExamples.map((ex, i) => (
            <div key={exampleStartIdx + i} className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold leading-snug text-[#f3f1f2] sm:text-xl">
                  {highlightExampleTarget(ex.en, entry.acceptedForms)}
                </p>
                <p className="dh-ar mt-0.5 text-sm text-[#9a9496]" dir="rtl">
                  {ex.ar}
                </p>
              </div>
              <button
                type="button"
                onClick={() => audioManager.speakText(ex.en, audioSpeed)}
                aria-label={`Listen to example ${exampleStartIdx + i + 1}`}
                className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border border-[#262224] bg-[#151315] text-[#9a9496] hover:border-[#2fd37a] hover:text-[#2fd37a]"
              >
                <Volume2 className="size-4" aria-hidden="true" />
              </button>
            </div>
          ))}

          {entry.examples.length > 2 && (
            <button
              type="button"
              onClick={() => setExamplePage((p) => (p === 0 ? 1 : 0))}
              className="text-xs font-bold text-[#2fd37a] hover:underline"
            >
              {examplePage === 0
                ? isAr
                  ? `عرض باقي الأمثلة (${entry.examples.length - 2})`
                  : `More examples (3–${entry.examples.length})`
                : isAr
                  ? "العودة لأول مثالين"
                  : "First 2 examples (1–2)"}
            </button>
          )}
        </div>

        {/* Collocations strip & Saved to My Words badge */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-5">
            {entry.collocations.slice(0, 3).map((col, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => audioManager.speakText(col.phrase, audioSpeed)}
                title={`${col.phrase} — ${col.arabic}`}
                className="border-l-2 border-[#2fd37a] pl-2.5 text-left text-sm font-semibold text-[#cfcaca] transition-colors hover:text-[#2fd37a]"
              >
                {col.phrase}
              </button>
            ))}
          </div>

          <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#1f6b45] bg-[#0f2a1c] px-3.5 text-xs font-bold text-[#34d880]">
            <Check className="size-3.5" aria-hidden="true" />
            <span>{isAr ? "محفوظة في كلماتي" : "Saved to My Words"}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
