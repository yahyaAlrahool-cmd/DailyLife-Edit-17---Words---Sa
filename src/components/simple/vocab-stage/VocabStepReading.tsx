import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Volume2 } from "lucide-react";
import type {
  ConnectedReadingArtifact,
  OxfordVocabularyEntry,
} from "@/lib/simple/vocab-stage/schemas";
import type { UiLang } from "@/content/simple/ui-strings";
import { audioManager } from "@/lib/simple/audio/audio-manager";
import { clampTextSizeLevel, textSizeLevelToPx } from "@/lib/simple/pick-words-layout";

interface VocabStepReadingProps {
  reading: ConnectedReadingArtifact;
  entries: readonly OxfordVocabularyEntry[];
  lang: UiLang;
  audioSpeed: 0.75 | 1 | 1.25;
  textSizeLevel: number;
  showArabicHelp: boolean;
  listened: boolean;
  onMarkListened: () => void;
}

export function VocabStepReading({
  reading,
  entries,
  lang,
  audioSpeed,
  textSizeLevel,
  showArabicHelp,
  onMarkListened,
}: VocabStepReadingProps) {
  const isAr = lang === "ar";
  const [paraPageIdx, setParaPageIdx] = useState(0);
  const [selectedWord, setSelectedWord] = useState<OxfordVocabularyEntry | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    return () => {
      audioManager.stop();
    };
  }, []);

  const formToEntry = useMemo(() => {
    const map = new Map<string, OxfordVocabularyEntry>();
    for (const e of entries) {
      for (const form of e.acceptedForms) {
        map.set(form.toLowerCase(), e);
      }
    }
    return map;
  }, [entries]);

  const safeParaIdx = Math.max(0, Math.min(reading.paragraphs.length - 1, paraPageIdx));
  const currentParagraph = reading.paragraphs[safeParaIdx] ?? reading.paragraphs[0]!;
  const fontSizePx = Math.max(18, Math.min(28, textSizeLevelToPx(clampTextSizeLevel(textSizeLevel))));

  const renderInteractiveParagraph = (text: string): ReactNode[] => {
    const tokens = text.split(/(\s+)/);
    return tokens.map((tok, i) => {
      if (!tok.trim()) return <span key={i}>{tok}</span>;
      const clean = tok.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/gi, "");
      const matched = formToEntry.get(clean);
      if (!matched) {
        return <span key={i}>{tok}</span>;
      }
      const isActive = selectedWord?.id === matched.id;
      return (
        <button
          key={i}
          type="button"
          onClick={() => {
            setSelectedWord(isActive ? null : matched);
            audioManager.speakText(matched.word, audioSpeed);
          }}
          className={`inline cursor-pointer border-b-2 border-dotted border-[#2fd37a] font-bold transition-colors ${
            isActive ? "rounded px-0.5 bg-[#0f2a1c] text-[#34d880]" : "text-[#f3f1f2] hover:text-[#34d880]"
          }`}
        >
          {tok}
        </button>
      );
    });
  };

  const handleTogglePlayPassage = () => {
    if (playing) {
      audioManager.stop();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    onMarkListened();
    audioManager.speakText(currentParagraph.text, {
      rate: audioSpeed,
      onEnded: () => setPlaying(false),
      onWarning: () => setPlaying(false),
    });
  };

  return (
    <div className="relative mx-auto flex w-full max-w-5xl flex-col justify-between gap-5 py-2">
      {/* Quiet meta + audio trigger */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#9a9496]">
          <span className="rounded-full border border-[#1f6b45] bg-[#0f2a1c] px-2.5 py-0.5 font-bold text-[#34d880]">
            {reading.coveredEntryIds.length}/{entries.length} Words Covered (100%)
          </span>
          {reading.paragraphs.length > 1 && (
            <span>
              {isAr
                ? `الفقرة ${safeParaIdx + 1} من ${reading.paragraphs.length}`
                : `Paragraph ${safeParaIdx + 1} of ${reading.paragraphs.length}`}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleTogglePlayPassage}
          className="dh-simple-btn dh-simple-btn-surface min-h-[38px] rounded-[12px] px-3.5 text-xs font-semibold"
        >
          <Volume2 className="size-3.5 text-[#2fd37a]" aria-hidden="true" />
          <span>{playing ? (isAr ? "إيقاف الصوت" : "Stop Audio") : isAr ? "استمع للنص" : "Listen"}</span>
        </button>
      </div>

      {/* Editorial passage text */}
      <div className="space-y-5">
        <p
          style={{ fontSize: `${fontSizePx}px` }}
          className="font-semibold leading-[1.65] text-[#f3f1f2]"
        >
          {renderInteractiveParagraph(currentParagraph.text)}
        </p>

        {showArabicHelp && (
          <p
            dir="rtl"
            className="dh-ar text-right text-lg leading-[1.9] text-[#9a9496] sm:text-xl"
          >
            {currentParagraph.arabic}
          </p>
        )}
      </div>

      {/* Paragraph pagination for longer selections */}
      {reading.paragraphs.length > 1 && (
        <div className="flex items-center justify-between gap-2 border-t border-[#262224] pt-3">
          <button
            type="button"
            disabled={safeParaIdx <= 0}
            onClick={() => {
              audioManager.stop();
              setPlaying(false);
              setParaPageIdx((p) => Math.max(0, p - 1));
            }}
            className="dh-simple-btn dh-simple-btn-surface min-h-[36px] px-3.5 text-xs"
          >
            {isAr ? "الفقرة السابقة" : "Previous Paragraph"}
          </button>

          <span className="dh-simple-tabular text-xs font-semibold text-[#9a9496]">
            {safeParaIdx + 1} / {reading.paragraphs.length}
          </span>

          <button
            type="button"
            disabled={safeParaIdx >= reading.paragraphs.length - 1}
            onClick={() => {
              audioManager.stop();
              setPlaying(false);
              setParaPageIdx((p) => Math.min(reading.paragraphs.length - 1, p + 1));
            }}
            className="dh-simple-btn dh-simple-btn-surface min-h-[36px] px-3.5 text-xs"
          >
            {isAr ? "الفقرة التالية" : "Next Paragraph"}
          </button>
        </div>
      )}

      {/* Floating bottom tooltip bar matching prototype .tip */}
      {selectedWord && (
        <div
          role="status"
          className="mx-auto flex w-fit max-w-full flex-wrap items-center gap-3 rounded-[14px] border border-[#1f6b45] bg-[#151315] px-4 py-2.5 text-sm font-semibold text-[#f3f1f2]"
        >
          <span>
            {selectedWord.word} — <span className="dh-ar text-[#34d880]">{selectedWord.arabicTranslation}</span>
          </span>
          <span className="text-xs text-[#9a9496]">
            {selectedWord.ipa} · {selectedWord.partOfSpeech}
          </span>
          <button
            type="button"
            onClick={() => audioManager.speakText(selectedWord.word, audioSpeed)}
            aria-label={`Listen to ${selectedWord.word}`}
            className="text-[#2fd37a] hover:text-[#34d880]"
          >
            <Volume2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
