import { useCallback, useEffect, useMemo, useState } from "react";
import { getOxfordA1EntriesByIds } from "@/content/simple/vocab/oxford-a1-first-50";
import {
  buildTextBasedWritingExercises,
  buildVocabularyWritingExercises,
} from "@/content/simple/vocab/oxford-a1-readings";
import {
  buildVocabStageReport,
  evaluateWritingSubmission,
  getOrBuildReadingArtifact,
} from "@/lib/simple/vocab-stage/engine";
import type {
  OxfordVocabularyEntry,
  SpeakingStageAttempt,
  VocabStageReport,
  VocabStageRunState,
  VocabStageStep,
  VocabStageStoreSlice,
  WordStudyStatus,
  WritingExerciseItem,
} from "@/lib/simple/vocab-stage/schemas";
import type { UiLang } from "@/content/simple/ui-strings";
import { audioManager } from "@/lib/simple/audio/audio-manager";
import { clampTextSizeLevel } from "@/lib/simple/pick-words-layout";
import { StageRoot } from "@/components/simple/stage/StageRoot";
import { StageHeader } from "@/components/simple/stage/StageHeader";
import { StageBody } from "@/components/simple/stage/StageBody";
import { StageFooter } from "@/components/simple/stage/StageFooter";
import { VocabStepWords } from "@/components/simple/vocab-stage/VocabStepWords";
import { VocabStepReading } from "@/components/simple/vocab-stage/VocabStepReading";
import { VocabStepWriting } from "@/components/simple/vocab-stage/VocabStepWriting";
import { VocabStepSpeaking } from "@/components/simple/vocab-stage/VocabStepSpeaking";
import { VocabStepReport } from "@/components/simple/vocab-stage/VocabStepReport";
import type { MotionSetting } from "@/lib/simple/schemas";

const STEP_ORDER: readonly VocabStageStep[] = [
  "words",
  "reading",
  "writing_a",
  "writing_b",
  "speaking",
  "report",
];

interface VocabStageWorkspaceProps {
  vocabStage: VocabStageStoreSlice;
  run: VocabStageRunState;
  lang: UiLang;
  motion: MotionSetting;
  audioSpeed: 0.75 | 1 | 1.25;
  onChangeLang: (lang: UiLang) => void;
  onSaveSlice: (updater: (prev: VocabStageStoreSlice) => VocabStageStoreSlice) => void;
  onSyncStudiedWord?: (entry: OxfordVocabularyEntry) => void;
  onStartNextGroup: () => void;
  onFinishReport?: () => void;
  onExit: () => void;
}

export function VocabStageWorkspace({
  vocabStage,
  run,
  lang,
  motion,
  audioSpeed,
  onSaveSlice,
  onSyncStudiedWord,
  onFinishReport,
  onExit,
}: VocabStageWorkspaceProps) {
  const [showArabicHelp, setShowArabicHelp] = useState(false);

  useEffect(() => {
    return () => {
      audioManager.stop();
    };
  }, []);

  const entries = useMemo(() => getOxfordA1EntriesByIds(run.entryIds), [run.entryIds]);
  const { reading } = useMemo(
    () => getOrBuildReadingArtifact(vocabStage, entries),
    [vocabStage, entries],
  );
  const writingAItems = useMemo(
    () => buildTextBasedWritingExercises(reading, entries),
    [reading, entries],
  );
  const writingBItems = useMemo(
    () => buildVocabularyWritingExercises(entries, reading.cacheKey),
    [entries, reading.cacheKey],
  );

  const patchRun = useCallback(
    (patch: Partial<VocabStageRunState> | ((r: VocabStageRunState) => VocabStageRunState)) => {
      onSaveSlice((prev) => {
        const cur = prev.activeRun ?? run;
        const nextRunBase = typeof patch === "function" ? patch(cur) : { ...cur, ...patch };
        return {
          ...prev,
          activeRun: {
            ...nextRunBase,
            updatedAt: new Date().toISOString(),
          },
        };
      });
    },
    [onSaveSlice, run],
  );

  // Sync currently studied word into My Words so "Saved to My Words" reflects real persisted storage
  const currentStudiedEntry =
    run.currentStep === "words" ? entries[Math.max(0, Math.min(entries.length - 1, run.currentWordIdx))] : undefined;
  useEffect(() => {
    if (currentStudiedEntry && onSyncStudiedWord) {
      onSyncStudiedWord(currentStudiedEntry);
    }
  }, [currentStudiedEntry, onSyncStudiedWord]);

  const handleUpdateWordStudy = useCallback(
    (entryId: string, studyPatch: Partial<WordStudyStatus>) => {
      patchRun((cur) => {
        const existing = cur.wordStudyById[entryId] ?? {
          listened: false,
          spokenChecked: false,
          typedCompleted: false,
          completed: false,
        };
        const merged = { ...existing, ...studyPatch };
        if (merged.typedCompleted || merged.spokenChecked) {
          merged.completed = true;
        }
        return {
          ...cur,
          wordStudyById: {
            ...cur.wordStudyById,
            [entryId]: merged,
          },
        };
      });
    },
    [patchRun],
  );

  const handleEvaluateWriting = useCallback(
    (mode: "text_based" | "vocabulary_based", item: WritingExerciseItem, text: string) => {
      const sub = evaluateWritingSubmission(item, text, entries);
      patchRun((cur) => {
        if (mode === "text_based") {
          const nextSubs = { ...cur.writingASubmissions, [item.id]: sub };
          return {
            ...cur,
            writingADrafts: { ...cur.writingADrafts, [item.id]: text },
            writingASubmissions: nextSubs,
            writingACompleted: Object.keys(nextSubs).length >= writingAItems.length,
          };
        }
        const nextSubs = { ...cur.writingBSubmissions, [item.id]: sub };
        return {
          ...cur,
          writingBDrafts: { ...cur.writingBDrafts, [item.id]: text },
          writingBSubmissions: nextSubs,
          writingBCompleted: Object.keys(nextSubs).length >= writingBItems.length,
        };
      });
    },
    [entries, patchRun, writingAItems.length, writingBItems.length],
  );

  const handleSaveSpeakingAttempt = useCallback(
    (attempt: SpeakingStageAttempt) => {
      patchRun((cur) => ({
        ...cur,
        speakingAttempts: [...cur.speakingAttempts, attempt],
        speakingCompleted: true,
      }));
    },
    [patchRun],
  );

  const handleSpeakingDecision = useCallback(
    (attemptId: string, decision: "kept" | "redo_requested") => {
      patchRun((cur) => ({
        ...cur,
        speakingAttempts: cur.speakingAttempts.map((a) =>
          a.attemptId === attemptId ? { ...a, attemptDecision: decision } : a,
        ),
        speakingCompleted: decision === "kept" ? true : cur.speakingCompleted,
      }));
    },
    [patchRun],
  );

  const finalizeReportAndAdvance = useCallback(() => {
    const report: VocabStageReport = buildVocabStageReport(run, reading);
    onSaveSlice((prev) => {
      const completedSet = new Set(prev.completedEntryIds);
      const levelSet = new Set(prev.completedByLevel?.[run.cefr] ?? []);
      for (const id of run.entryIds) {
        completedSet.add(id);
        levelSet.add(id);
      }

      let nextCursor = prev.nextCursorOrder;
      if (run.mode === "sequential") {
        const nextUncompleted = entries[entries.length - 1]
          ? Math.min(51, entries[entries.length - 1]!.order + 1)
          : prev.nextCursorOrder;
        nextCursor = Math.max(prev.nextCursorOrder, nextUncompleted);
      }

      const filteredReports = prev.reports.filter((r) => r.reportId !== report.reportId);

      return {
        ...prev,
        nextCursorOrder: nextCursor,
        completedEntryIds: [...completedSet],
        completedByLevel: {
          ...prev.completedByLevel,
          [run.cefr]: [...levelSet],
        },
        reports: [report, ...filteredReports].slice(0, 30),
        activeRun: {
          ...run,
          currentStep: "report",
          completedAt: report.completedAt,
          updatedAt: report.completedAt,
        },
      };
    });
  }, [entries, onSaveSlice, reading, run]);

  const handleFinishDone = useCallback(() => {
    audioManager.stop();
    onSaveSlice((prev) => {
      const completedSet = new Set(prev.completedEntryIds);
      const levelSet = new Set(prev.completedByLevel?.[run.cefr] ?? []);
      for (const id of run.entryIds) {
        completedSet.add(id);
        levelSet.add(id);
      }
      return {
        ...prev,
        completedEntryIds: [...completedSet],
        completedByLevel: {
          ...prev.completedByLevel,
          [run.cefr]: [...levelSet],
        },
        activeRun: null,
      };
    });
    if (onFinishReport) {
      onFinishReport();
    } else {
      onExit();
    }
  }, [onExit, onFinishReport, onSaveSlice, run.cefr, run.entryIds]);

  const stepIndex = Math.max(0, STEP_ORDER.indexOf(run.currentStep));
  const progressFraction =
    run.currentStep === "words"
      ? 0.08 + ((run.currentWordIdx + 1) / Math.max(1, entries.length)) * 0.14
      : (stepIndex + 1) / STEP_ORDER.length;

  const stepMeta: Record<VocabStageStep, { badgeEn: string; badgeAr: string; titleEn: string; titleAr: string }> = {
    words: { badgeEn: "Step 1 of 6", badgeAr: "الخطوة 1 من 6", titleEn: "Words", titleAr: "الكلمات" },
    reading: { badgeEn: "Step 2 of 6", badgeAr: "الخطوة 2 من 6", titleEn: "Read", titleAr: "القراءة" },
    writing_a: { badgeEn: "Step 3 of 6", badgeAr: "الخطوة 3 من 6", titleEn: "Write", titleAr: "الكتابة" },
    writing_b: { badgeEn: "Step 4 of 6", badgeAr: "الخطوة 4 من 6", titleEn: "Write", titleAr: "الكتابة" },
    speaking: {
      badgeEn: "Step 5 of 6",
      badgeAr: "الخطوة 5 من 6",
      titleEn: "Read aloud",
      titleAr: "اقرأ بصوت عالٍ",
    },
    report: { badgeEn: "Step 6 of 6", badgeAr: "الخطوة 6 من 6", titleEn: "Report", titleAr: "التقرير" },
  };
  const activeMeta = stepMeta[run.currentStep];

  const handleBackFooter = () => {
    audioManager.stop();
    if (run.currentStep === "words") {
      if (run.currentWordIdx > 0) {
        patchRun({ currentWordIdx: run.currentWordIdx - 1 });
      } else {
        onExit();
      }
      return;
    }
    const prevStep = STEP_ORDER[Math.max(0, stepIndex - 1)] ?? "words";
    patchRun({ currentStep: prevStep });
  };

  const handlePrimaryFooter = () => {
    audioManager.stop();
    if (run.currentStep === "words") {
      if (run.currentWordIdx < entries.length - 1) {
        patchRun({ currentWordIdx: run.currentWordIdx + 1 });
      } else {
        patchRun({ currentStep: "reading" });
      }
      return;
    }
    if (run.currentStep === "reading") {
      patchRun({ readingCompleted: true, currentStep: "writing_a" });
      return;
    }
    if (run.currentStep === "writing_a") {
      patchRun({ writingACompleted: true, currentStep: "writing_b" });
      return;
    }
    if (run.currentStep === "writing_b") {
      patchRun({ writingBCompleted: true, currentStep: "speaking" });
      return;
    }
    if (run.currentStep === "speaking") {
      finalizeReportAndAdvance();
      return;
    }
    handleFinishDone();
  };

  const primaryLabel =
    run.currentStep === "words"
      ? run.currentWordIdx < entries.length - 1
        ? lang === "ar"
          ? "التالي"
          : "Next"
        : lang === "ar"
          ? "إنهاء"
          : "Finish"
      : run.currentStep === "reading" || run.currentStep === "writing_a" || run.currentStep === "writing_b"
        ? lang === "ar"
          ? "التالي"
          : "Next"
        : run.currentStep === "speaking"
          ? run.speakingAttempts.length > 0
            ? lang === "ar"
              ? "التقرير"
              : "Report"
            : lang === "ar"
              ? "تخطي"
              : "Skip"
          : lang === "ar"
            ? "تم"
            : "Done";

  const centerStat =
    run.currentStep === "words"
      ? `Word ${run.currentWordIdx + 1} of ${entries.length}`
      : run.currentStep === "reading"
        ? `Connected reading · ${entries.length} words`
        : run.currentStep === "writing_a"
          ? `Writing A · Passage (${writingAItems.length} tasks)`
          : run.currentStep === "writing_b"
            ? `Writing B · Vocabulary (${entries.length} words)`
            : run.currentStep === "speaking"
              ? "Read the passage aloud"
              : "Session report";

  const existingReport =
    vocabStage.reports.find((r) => r.runId === run.runId) ?? buildVocabStageReport(run, reading);
  const latestSpeakingAttempt =
    run.speakingAttempts.find((a) => a.attemptDecision === "kept") ??
    run.speakingAttempts[run.speakingAttempts.length - 1] ??
    null;

  const headerControls =
    run.currentStep === "reading" ? (
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setShowArabicHelp((v) => !v)}
          aria-pressed={showArabicHelp}
          aria-label="Toggle Arabic translation"
          className={`dh-simple-btn min-h-[40px] rounded-[12px] px-3 text-xs font-extrabold ${
            showArabicHelp
              ? "border-[#1f6b45] bg-[#0f2a1c] text-[#34d880]"
              : "dh-simple-btn-surface text-[#9a9496]"
          }`}
        >
          AR
        </button>
        <button
          type="button"
          onClick={() => {
            const nextLevel =
              run.readingTextSizeLevel >= 7 ? 3 : clampTextSizeLevel(run.readingTextSizeLevel + 1);
            patchRun({ readingTextSizeLevel: nextLevel });
          }}
          aria-label="Cycle reading text size"
          className="dh-simple-btn dh-simple-btn-surface min-h-[40px] rounded-[12px] px-3 text-xs font-extrabold text-[#34d880]"
        >
          Aa
        </button>
      </div>
    ) : run.currentStep === "writing_a" ? (
      <button
        type="button"
        onClick={() => setShowArabicHelp((v) => !v)}
        aria-pressed={showArabicHelp}
        aria-label="Toggle Arabic help"
        className={`dh-simple-btn min-h-[40px] rounded-[12px] px-3 text-xs font-extrabold ${
          showArabicHelp
            ? "border-[#1f6b45] bg-[#0f2a1c] text-[#34d880]"
            : "dh-simple-btn-surface text-[#9a9496]"
        }`}
      >
        AR
      </button>
    ) : undefined;

  return (
    <StageRoot motion={motion} stepKey={run.currentStep}>
      <StageHeader
        progressFraction={progressFraction}
        stepBadge={lang === "ar" ? activeMeta.badgeAr : activeMeta.badgeEn}
        stepTitle={lang === "ar" ? activeMeta.titleAr : activeMeta.titleEn}
        uiLang={lang}
        leadingRightControl={headerControls}
        onExit={() => {
          audioManager.stop();
          onExit();
        }}
        exitLabel={lang === "ar" ? "خروج" : "Exit"}
      />

      <StageBody>
        {run.currentStep === "words" && (
          <VocabStepWords
            entries={entries}
            currentWordIdx={run.currentWordIdx}
            studyById={run.wordStudyById}
            lang={lang}
            audioSpeed={audioSpeed}
            onSelectWordIdx={(idx) => patchRun({ currentWordIdx: idx })}
            onUpdateStudy={handleUpdateWordStudy}
            onContinueToReading={() => patchRun({ currentStep: "reading" })}
          />
        )}

        {run.currentStep === "reading" && (
          <VocabStepReading
            reading={reading}
            entries={entries}
            lang={lang}
            audioSpeed={audioSpeed}
            textSizeLevel={run.readingTextSizeLevel}
            showArabicHelp={showArabicHelp}
            listened={run.readingListened}
            onMarkListened={() => patchRun({ readingListened: true })}
          />
        )}

        {run.currentStep === "writing_a" && (
          <VocabStepWriting
            mode="text_based"
            items={writingAItems}
            reading={reading}
            entries={entries}
            drafts={run.writingADrafts}
            submissions={run.writingASubmissions}
            lang={lang}
            showArabicHelp={showArabicHelp}
            audioSpeed={audioSpeed}
            onChangeDraft={(itemId, text) =>
              patchRun((cur) => ({
                ...cur,
                writingADrafts: { ...cur.writingADrafts, [itemId]: text },
              }))
            }
            onEvaluateItem={(item, text) => handleEvaluateWriting("text_based", item, text)}
          />
        )}

        {run.currentStep === "writing_b" && (
          <VocabStepWriting
            mode="vocabulary_based"
            items={writingBItems}
            reading={reading}
            entries={entries}
            drafts={run.writingBDrafts}
            submissions={run.writingBSubmissions}
            lang={lang}
            showArabicHelp={showArabicHelp}
            audioSpeed={audioSpeed}
            onChangeDraft={(itemId, text) =>
              patchRun((cur) => ({
                ...cur,
                writingBDrafts: { ...cur.writingBDrafts, [itemId]: text },
              }))
            }
            onEvaluateItem={(item, text) => handleEvaluateWriting("vocabulary_based", item, text)}
          />
        )}

        {run.currentStep === "speaking" && (
          <VocabStepSpeaking
            reading={reading}
            entries={entries}
            attempts={run.speakingAttempts}
            lang={lang}
            audioSpeed={audioSpeed}
            onSaveAttempt={handleSaveSpeakingAttempt}
            onDecision={handleSpeakingDecision}
            onPracticeWord={(entryId) => {
              const idx = entries.findIndex((e) => e.id === entryId);
              if (idx >= 0) {
                patchRun({ currentStep: "words", currentWordIdx: idx });
              }
            }}
            onAdvanceToReport={finalizeReportAndAdvance}
          />
        )}

        {run.currentStep === "report" && (
          <VocabStepReport
            report={existingReport}
            lang={lang}
            audioSpeed={audioSpeed}
            readingWpm={latestSpeakingAttempt && !latestSpeakingAttempt.micUnavailable ? latestSpeakingAttempt.wpm : null}
            onPracticeReviewWord={(entryId) => {
              const idx = entries.findIndex((e) => e.id === entryId);
              if (idx >= 0) {
                patchRun({ currentStep: "words", currentWordIdx: idx });
              }
            }}
          />
        )}
      </StageBody>

      <StageFooter
        uiLang={lang}
        footerState={{
          backLabel: lang === "ar" ? "السابق" : "Back",
          onBack: handleBackFooter,
          primaryLabel,
          onPrimary: handlePrimaryFooter,
          centerStat,
          hideArrowHint: true,
        }}
      />
    </StageRoot>
  );
}
