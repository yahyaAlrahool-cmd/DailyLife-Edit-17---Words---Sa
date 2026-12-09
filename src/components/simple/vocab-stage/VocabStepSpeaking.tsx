import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Check, Mic, MicOff, RotateCcw, Square, Volume2 } from "lucide-react";
import {
  checkMicAvailability,
  createReadingRecorder,
  saveSuccessfulReadingAttempt,
  type ReadingAttempt,
  type ReadingRecorder,
} from "@/lib/simple/reading-recorder";
import { analyzeSpeakingAttempt } from "@/lib/simple/vocab-stage/engine";
import type {
  ConnectedReadingArtifact,
  OxfordVocabularyEntry,
  SpeakingStageAttempt,
} from "@/lib/simple/vocab-stage/schemas";
import type { UiLang } from "@/content/simple/ui-strings";
import { audioManager } from "@/lib/simple/audio/audio-manager";

interface VocabStepSpeakingProps {
  reading: ConnectedReadingArtifact;
  entries: readonly OxfordVocabularyEntry[];
  attempts: readonly SpeakingStageAttempt[];
  lang: UiLang;
  audioSpeed: 0.75 | 1 | 1.25;
  onSaveAttempt: (attempt: SpeakingStageAttempt) => void;
  onDecision: (attemptId: string, decision: "kept" | "redo_requested") => void;
  onPracticeWord: (entryId: string) => void;
  onAdvanceToReport?: () => void;
}

function formatMmSs(ms: number): string {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function VocabStepSpeaking({
  reading,
  entries,
  attempts,
  lang,
  audioSpeed,
  onSaveAttempt,
  onDecision,
  onPracticeWord,
  onAdvanceToReport,
}: VocabStepSpeakingProps) {
  const isAr = lang === "ar";
  const [phase, setPhase] = useState<"record" | "analysis">("record");
  const [paraIdx, setParaIdx] = useState(0);
  const [recording, setRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [micUnavailable, setMicUnavailable] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [analysisTab, setAnalysisTab] = useState<"dimensions" | "words">("dimensions");

  const mountedRef = useRef(true);
  const recorderRef = useRef<ReadingRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fullText = useMemo(
    () => reading.paragraphs.map((p) => p.text).join(" "),
    [reading.paragraphs],
  );

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void checkMicAvailability().then((status) => {
      if (!mountedRef.current) return;
      if (!status.available) {
        setMicUnavailable(true);
        setMicNote(
          status.permission === "denied"
            ? "Microphone permission was denied. Speaking status stays Uncertain unless microphone access is allowed."
            : "No active microphone detected. You can listen to the passage or record an Uncertain speaking check.",
        );
      }
    });

    return () => {
      mountedRef.current = false;
      clearTimer();
      if (recorderRef.current) {
        recorderRef.current.dispose();
        recorderRef.current = null;
      }
      audioManager.stop();
    };
  }, [clearTimer]);

  useEffect(() => {
    return () => {
      if (audioPreviewUrl) {
        URL.revokeObjectURL(audioPreviewUrl);
      }
    };
  }, [audioPreviewUrl]);

  const finishAttempt = useCallback(
    async (raw: ReadingAttempt | null, unavailableFlag: boolean) => {
      const fallbackAttempt: ReadingAttempt = raw ?? {
        storyId: reading.cacheKey,
        startedAt: new Date().toISOString(),
        durationMs: 0,
        audioBlob: null,
        transcript: "",
        wordEvents: [],
        hadError: unavailableFlag,
      };

      const analyzed = analyzeSpeakingAttempt({
        attempt: fallbackAttempt,
        reading,
        targetEntries: entries,
        micUnavailable: unavailableFlag,
      });

      if (fallbackAttempt.audioBlob && fallbackAttempt.audioBlob.size > 0) {
        const nextUrl = URL.createObjectURL(fallbackAttempt.audioBlob);
        setAudioPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return nextUrl;
        });
        await saveSuccessfulReadingAttempt({
          attempt: fallbackAttempt,
          wordCount: reading.wordCount,
          wpm: analyzed.wpm,
          recognizedRatio: analyzed.recognizedRatio,
        });
      }

      if (!mountedRef.current) return;
      onSaveAttempt(analyzed);
    },
    [entries, onSaveAttempt, reading],
  );

  const handleStartRecording = async () => {
    audioManager.stop();
    if (recording) return;

    const recorder = createReadingRecorder({
      storyId: reading.cacheKey,
      onMicUnavailable: () => {
        if (!mountedRef.current) return;
        setMicUnavailable(true);
        setMicNote(
          "Microphone unavailable or blocked. Speaking status remains Uncertain without fake scoring.",
        );
      },
      onAutoStop: (attempt) => {
        clearTimer();
        setRecording(false);
        if (recorderRef.current === recorder) {
          recorderRef.current = null;
        }
        recorder.dispose();
        void finishAttempt(attempt, false);
      },
    });
    recorderRef.current = recorder;

    const ok = await recorder.start();
    if (!mountedRef.current) {
      recorder.dispose();
      return;
    }
    if (!ok) {
      recorder.dispose();
      recorderRef.current = null;
      setMicUnavailable(true);
      return;
    }

    setRecording(true);
    setElapsedMs(0);
    clearTimer();
    timerRef.current = setInterval(() => {
      if (!mountedRef.current || !recorderRef.current) return;
      setElapsedMs(recorderRef.current.getElapsedMs());
    }, 200);
  };

  const handleStopRecording = async () => {
    const rec = recorderRef.current;
    if (!rec) return;
    clearTimer();
    setRecording(false);
    const attempt = await rec.stop();
    rec.dispose();
    if (recorderRef.current === rec) {
      recorderRef.current = null;
    }
    await finishAttempt(attempt, false);
  };

  const latestAttempt = attempts[attempts.length - 1] ?? null;
  const hasStoppedRecording =
    Boolean(latestAttempt) && latestAttempt?.attemptDecision !== "redo_requested";
  const safeParaIdx = Math.max(0, Math.min(reading.paragraphs.length - 1, paraIdx));
  const currentPara = reading.paragraphs[safeParaIdx] ?? reading.paragraphs[0]!;

  if (phase === "analysis" && latestAttempt) {
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 py-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded-full border border-[#1f6b45] bg-[#0f2a1c] px-3 py-1 text-xs font-extrabold text-[#34d880]">
              {isAr ? "تحليل القراءة الصوتية (8 أبعاد)" : "Speaking Analysis · 8 Dimensions"}
            </span>
            <h2 className="mt-1.5 text-xl font-extrabold text-[#f3f1f2] sm:text-2xl">
              {latestAttempt.overallScorePct !== null
                ? `Overall Fluency Estimate: ${latestAttempt.overallScorePct}% (${latestAttempt.wpm} WPM)`
                : "Speaking Status: Uncertain (Microphone / Transcript Unavailable)"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {audioPreviewUrl && (
              <audio controls src={audioPreviewUrl} className="h-9 max-w-[220px]" />
            )}
            <button
              type="button"
              onClick={() => {
                onDecision(latestAttempt.attemptId, "redo_requested");
                setPhase("record");
              }}
              className="dh-simple-btn dh-simple-btn-surface min-h-[38px] px-3.5 text-xs"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>{isAr ? "إعادة التسجيل" : "Redo Reading"}</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase("record")}
              className="dh-simple-btn dh-simple-btn-primary min-h-[38px] px-4 text-xs"
            >
              <span>{isAr ? "العودة للقراءة" : "Back to Passage"}</span>
            </button>
          </div>
        </div>

        <div className="rounded-[16px] border border-[#ffb454]/40 bg-[#171411] p-4 space-y-1.5">
          <p className="text-sm font-semibold text-[#f3f1f2]">{latestAttempt.summaryEn}</p>
          <p className="dh-ar text-xs text-[#9a9496]" dir="rtl">
            {latestAttempt.summaryAr}
          </p>
          {latestAttempt.uncertaintyReasons.length > 0 && (
            <div className="flex items-start gap-2 pt-1 text-xs text-[#ffb454]">
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span>{latestAttempt.uncertaintyReasons[0]}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            data-active={analysisTab === "dimensions"}
            onClick={() => setAnalysisTab("dimensions")}
            className="dh-simple-pill min-h-[36px] px-4 text-xs"
          >
            8 Speaking Dimensions
          </button>
          <button
            type="button"
            data-active={analysisTab === "words"}
            onClick={() => setAnalysisTab("words")}
            className="dh-simple-pill min-h-[36px] px-4 text-xs"
          >
            Word Breakdown ({latestAttempt.wordFeedback.length})
          </button>
        </div>

        {analysisTab === "dimensions" ? (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {latestAttempt.dimensions.map((dim) => {
              const badgeColor =
                dim.status === "strong"
                  ? "text-[#2fd37a] border-[#1f6b45] bg-[#0f2a1c]"
                  : dim.status === "good"
                    ? "text-[#f3f1f2] border-[#262224] bg-[#151315]"
                    : dim.status === "uncertain"
                      ? "text-[#ffb454] border-[#ffb454]/50 bg-[#ffb454]/10"
                      : "text-[#ff5d5d] border-[#ff5d5d]/50 bg-[#ff5d5d]/10";
              return (
                <div
                  key={dim.dimension}
                  className="flex flex-col justify-between gap-2 rounded-[14px] border border-[#262224] bg-[#151315] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#f3f1f2]">
                      {isAr ? dim.labelAr : dim.labelEn}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${badgeColor}`}
                    >
                      {dim.scorePct !== null ? `${dim.scorePct}%` : "Uncertain"}
                    </span>
                  </div>
                  <p className="text-[11px] leading-snug text-[#9a9496]">
                    {isAr ? dim.noteAr : dim.noteEn}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3 rounded-[16px] border border-[#262224] bg-[#151315] p-4">
            <p className="text-xs text-[#9a9496]">
              Green = Clear · Amber = Likely STT quirk or Uncertain · Red = Practice again (tap to
              jump back and hear).
            </p>
            <div className="flex flex-wrap gap-2">
              {latestAttempt.wordFeedback.map((wf, idx) => {
                const cls =
                  wf.status === "clear"
                    ? "border-[#1f6b45] bg-[#0f2a1c] text-[#34d880]"
                    : wf.status === "likely_stt_mismatch" || wf.status === "uncertain"
                      ? "border-[#ffb454]/50 bg-[#ffb454]/10 text-[#ffb454]"
                      : "border-[#ff5d5d]/50 bg-[#ff5d5d]/10 text-[#ff5d5d]";
                return (
                  <button
                    key={`${wf.word}-${idx}`}
                    type="button"
                    title={wf.noteEn}
                    onClick={() => {
                      if (wf.entryId) onPracticeWord(wf.entryId);
                    }}
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${cls}`}
                  >
                    {wf.word}
                    {wf.status === "likely_stt_mismatch"
                      ? " (STT)"
                      : wf.status === "uncertain"
                        ? " (?)"
                        : ""}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative mx-auto flex w-full max-w-5xl flex-col justify-between gap-4 py-1">
      {/* Top quiet utility bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-[#9a9496]">
          <span>{reading.titleEn}</span>
          {reading.paragraphs.length > 1 && (
            <span>
              · Paragraph {safeParaIdx + 1} of {reading.paragraphs.length}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => audioManager.speakText(fullText, audioSpeed)}
            className="dh-simple-btn dh-simple-btn-surface min-h-[36px] px-3 text-xs"
          >
            <Volume2 className="size-3.5 text-[#2fd37a]" aria-hidden="true" />
            <span>{isAr ? "استمع للنموذج" : "Listen to Model"}</span>
          </button>

          {latestAttempt && (
            <button
              type="button"
              onClick={() => setPhase("analysis")}
              className="dh-simple-btn dh-simple-btn-surface min-h-[36px] px-3 text-xs text-[#34d880]"
            >
              {isAr ? "عرض التحليل" : "View Analysis"}
            </button>
          )}
        </div>
      </div>

      {/* Editorial passage text with soft bottom scrim overlay matching prototype */}
      <div className="relative space-y-4 pb-6">
        <p className="text-xl font-semibold leading-[1.65] text-[#f3f1f2] sm:text-2xl">
          {currentPara.text}
        </p>

        {reading.paragraphs.length > 1 && (
          <div className="flex items-center justify-between border-t border-[#262224] pt-2.5 text-xs">
            <button
              type="button"
              disabled={safeParaIdx <= 0}
              onClick={() => setParaIdx((p) => Math.max(0, p - 1))}
              className="font-bold text-[#9a9496] hover:text-[#f3f1f2] disabled:opacity-40"
            >
              ‹ Prev Paragraph
            </button>
            <span className="dh-simple-tabular text-[#9a9496]">
              {safeParaIdx + 1} / {reading.paragraphs.length}
            </span>
            <button
              type="button"
              disabled={safeParaIdx >= reading.paragraphs.length - 1}
              onClick={() => setParaIdx((p) => Math.min(reading.paragraphs.length - 1, p + 1))}
              className="font-bold text-[#9a9496] hover:text-[#f3f1f2] disabled:opacity-40"
            >
              Next Paragraph ›
            </button>
          </div>
        )}
      </div>

      {/* Centered pulsing mic area */}
      <div className="flex flex-col items-center justify-center gap-4 pt-1">
        {micUnavailable ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex size-[104px] items-center justify-center rounded-full border border-[#ffb454]/40 bg-[#171411] text-[#ffb454]">
              <MicOff className="size-10" aria-hidden="true" />
            </div>
            <p className="max-w-md text-xs text-[#ffb454]">
              {micNote ?? "Microphone unavailable. Acoustic scoring stays Uncertain."}
            </p>
            <button
              type="button"
              onClick={() => void finishAttempt(null, true)}
              className="dh-simple-btn dh-simple-btn-surface min-h-[42px] px-4 text-xs font-bold text-[#ffb454]"
            >
              {isAr ? "تسجيل حالة غير مؤكد" : "Record Uncertain Status"}
            </button>
          </div>
        ) : hasStoppedRecording && !recording ? (
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-6">
              <button
                type="button"
                aria-label={isAr ? "اعتماد التسجيل والمتابعة" : "Keep recording"}
                onClick={() => {
                  if (latestAttempt) {
                    onDecision(latestAttempt.attemptId, "kept");
                  }
                  onAdvanceToReport?.();
                }}
                className="relative grid size-[108px] place-items-center rounded-full bg-[#1a3d2d] sm:size-[120px]"
              >
                <span className="grid size-[82px] place-items-center rounded-full bg-[#34d880] text-[#06231a] sm:size-[92px]">
                  <Check className="size-10 stroke-[3]" aria-hidden="true" />
                </span>
              </button>

              <button
                type="button"
                aria-label={isAr ? "إعادة التسجيل" : "Redo recording"}
                onClick={() => {
                  if (latestAttempt) {
                    onDecision(latestAttempt.attemptId, "redo_requested");
                  }
                  setElapsedMs(0);
                }}
                className="relative grid size-[108px] place-items-center rounded-full bg-[#1a3d2d] sm:size-[120px]"
              >
                <span className="grid size-[82px] place-items-center rounded-full border border-[#2a6b48] bg-[#151315] text-[#34d880] sm:size-[92px]">
                  <RotateCcw className="size-9 stroke-[2.5]" aria-hidden="true" />
                </span>
              </button>
            </div>

            {latestAttempt && (
              <div className="flex items-center gap-3 rounded-full border border-[#1f6b45] bg-[#0f2a1c] px-4 py-2 text-sm font-bold text-[#34d880]">
                <span className="size-2.5 rounded-full bg-[#2fd37a]" aria-hidden="true" />
                <span className="dh-simple-tabular">
                  {formatMmSs(latestAttempt.durationMs || elapsedMs)}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <button
              type="button"
              aria-label={recording ? "Stop & analyze recording" : "Start recording"}
              onClick={() => {
                if (recording) {
                  void handleStopRecording();
                } else {
                  void handleStartRecording();
                }
              }}
              className="relative grid size-[130px] place-items-center rounded-full bg-[#1a3d2d] transition-transform hover:scale-[1.02] sm:size-[164px]"
            >
              {recording && (
                <>
                  <span className="dh-read-pulse-ring" aria-hidden="true" />
                  <span className="dh-read-pulse-ring dh-read-pulse-ring-2" aria-hidden="true" />
                </>
              )}
              <span className="relative grid size-[96px] place-items-center rounded-full bg-[#34d880] text-[#06231a] sm:size-[126px]">
                {recording ? (
                  <Square className="size-10 fill-current" aria-hidden="true" />
                ) : (
                  <Mic className="size-12 stroke-[2.2]" aria-hidden="true" />
                )}
              </span>
            </button>

            {recording && (
              <div className="flex h-[42px] min-w-[122px] items-center justify-center gap-2.5 rounded-full border border-[#262224] bg-[#151315] px-4 text-lg font-bold text-[#f3f1f2]">
                <span
                  className="size-2.5 rounded-full bg-[#ff5d5d] shadow-[0_0_0_4px_rgba(255,93,93,0.18)]"
                  aria-hidden="true"
                />
                <span className="dh-simple-tabular">{formatMmSs(elapsedMs)}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
