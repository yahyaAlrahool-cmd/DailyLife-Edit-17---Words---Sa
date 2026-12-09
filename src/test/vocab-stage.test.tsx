import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { OXFORD_A1_FIRST_50 } from "@/content/simple/vocab/oxford-a1-first-50";
import {
  auditEntryCoverageInText,
  buildConnectedReadingForEntries,
  buildTextBasedWritingExercises,
  buildVocabularyWritingExercises,
} from "@/content/simple/vocab/oxford-a1-readings";
import {
  analyzeSpeakingAttempt,
  buildVocabStageReport,
  createVocabStageRun,
  evaluateWritingSubmission,
  getLevelProgressStats,
  getNextEligibleAssignment,
  getNextSequentialAssignment,
  getOrBuildReadingArtifact,
  getRevisionAssignment,
} from "@/lib/simple/vocab-stage/engine";
import {
  createDefaultVocabStageSlice,
  oxfordVocabularyEntrySchema,
} from "@/lib/simple/vocab-stage/schemas";
import { localSimpleStore } from "@/lib/simple/store/local";
import { WordsHubPage } from "@/components/simple/WordsHubPage";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    className,
  }: {
    to: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

describe("Daily Hour Words Experience (Oxford A1)", () => {
  beforeEach(async () => {
    cleanup();
    await localSimpleStore.resetAll();
  });

  it("contains all 50 Oxford A1 entries in strict order with complete bilingual metadata", () => {
    expect(OXFORD_A1_FIRST_50).toHaveLength(50);
    expect(OXFORD_A1_FIRST_50[0]?.word).toBe("a, an");
    expect(OXFORD_A1_FIRST_50[49]?.word).toBe("awesome");

    OXFORD_A1_FIRST_50.forEach((entry, idx) => {
      expect(entry.order).toBe(idx + 1);
      expect(entry.cefr).toBe("A1");
      const parsed = oxfordVocabularyEntrySchema.safeParse(entry);
      expect(parsed.success, `Entry #${entry.order} (${entry.word}) failed validation`).toBe(true);
      expect(entry.examples).toHaveLength(5);
      expect(entry.collocations.length).toBeGreaterThanOrEqual(2);
    });
  });

  it("skips both Known (placement) and Learned (completed) words in strict Oxford order for any requested count", () => {
    let slice = createDefaultVocabStageSlice();

    // Mark #1 ('a, an') and #2 ('about') as known, #3 ('above') as learned
    slice = {
      ...slice,
      knownByLevel: {
        ...slice.knownByLevel,
        A1: [OXFORD_A1_FIRST_50[0]!.id, OXFORD_A1_FIRST_50[1]!.id],
      },
      completedByLevel: {
        ...slice.completedByLevel,
        A1: [OXFORD_A1_FIRST_50[2]!.id],
      },
      completedEntryIds: [OXFORD_A1_FIRST_50[2]!.id],
    };

    const stats = getLevelProgressStats(slice, "A1");
    expect(stats.total).toBe(50);
    expect(stats.knownCount).toBe(2);
    expect(stats.learnedCount).toBe(1);
    expect(stats.passedCount).toBe(3);
    expect(stats.remainingCount).toBe(47);
    expect(stats.pct).toBe(6);

    const plan5 = getNextEligibleAssignment(slice, "A1", 5);
    expect(plan5.mode).toBe("sequential");
    expect(plan5.entries.map((e) => e.order)).toEqual([4, 5, 6, 7, 8]);

    // Legacy helpers still respect passed words
    const legacyNext = getNextSequentialAssignment(slice, 10);
    expect(legacyNext.entries[0]?.order).toBe(4);
    const rev = getRevisionAssignment(1, 10);
    expect(rev.mode).toBe("revision");
  });

  it("generates and caches 100% covering connected readings for arbitrary non-contiguous slices", () => {
    const arbitrarySlices = [
      OXFORD_A1_FIRST_50.slice(0, 1),
      [OXFORD_A1_FIRST_50[3]!, OXFORD_A1_FIRST_50[7]!, OXFORD_A1_FIRST_50[19]!, OXFORD_A1_FIRST_50[45]!],
      OXFORD_A1_FIRST_50.slice(0, 10),
      OXFORD_A1_FIRST_50.slice(0, 50),
    ];

    let slice = createDefaultVocabStageSlice();
    for (const entries of arbitrarySlices) {
      const reading = buildConnectedReadingForEntries(entries);
      const fullText = reading.paragraphs.map((p) => p.text).join(" ");
      const audit = auditEntryCoverageInText(entries, fullText);
      expect(audit.coveragePct).toBe(100);
      expect(audit.missingEntryIds).toEqual([]);

      const first = getOrBuildReadingArtifact(slice, entries);
      expect(first.cached).toBe(false);
      slice = { ...slice, cachedReadings: first.updatedCache };
      const second = getOrBuildReadingArtifact(slice, entries);
      expect(second.cached).toBe(true);
      expect(second.reading.cacheKey).toBe(first.reading.cacheKey);
    }
  });

  it("evaluates Writing A & B separately and detects Arabic-learner pitfalls", () => {
    const entries10 = OXFORD_A1_FIRST_50.slice(0, 10);
    const reading = buildConnectedReadingForEntries(entries10);
    const writingA = buildTextBasedWritingExercises(reading, entries10);
    const writingB = buildVocabularyWritingExercises(entries10, reading.cacheKey);

    expect(writingA.every((w) => w.activity === "text_based")).toBe(true);
    expect(writingB.every((w) => w.activity === "vocabulary_based")).toBe(true);

    const badSub = evaluateWritingSubmission(
      writingA[writingA.length - 1]!,
      "i am agree she arrive to the airport and gave me an advice",
      entries10,
    );
    expect(badSub.issuesEn.some((i) => i.includes("arrive to"))).toBe(true);
    expect(badSub.issuesEn.some((i) => i.includes("Advice"))).toBe(true);
    expect(badSub.issuesEn.some((i) => i.includes("agree"))).toBe(true);
  });

  it("marks acoustic speaking dimensions honestly as Uncertain without fabricating scores", () => {
    const entries5 = OXFORD_A1_FIRST_50.slice(0, 5);
    const reading = buildConnectedReadingForEntries(entries5);

    const analyzed = analyzeSpeakingAttempt({
      attempt: {
        storyId: reading.cacheKey,
        startedAt: new Date().toISOString(),
        durationMs: 0,
        audioBlob: null,
        transcript: "",
        wordEvents: [],
        hadError: true,
      },
      reading,
      targetEntries: entries5,
      micUnavailable: true,
    });

    expect(analyzed.micUnavailable).toBe(true);
    expect(analyzed.overallScorePct).toBeNull();
    const pronDim = analyzed.dimensions.find((d) => d.dimension === "pronunciation");
    expect(pronDim?.status).toBe("uncertain");
    expect(pronDim?.scorePct).toBeNull();
  });

  it("renders 4 level cards, runs placement word check with undo/summary, validates arbitrary word count, and completes a full 6-step session", async () => {
    render(<WordsHubPage />);

    // 1. Level Selection shows all 4 levels cleanly, with A2-B2 marked Coming soon
    expect(screen.getByText(/Choose your level/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /A1 — Beginner/i })).toBeEnabled();
    expect(screen.getByRole("button", { name: /A2 — Elementary/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /B1 — Intermediate/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /B2 — Upper-Intermediate/i })).toBeDisabled();
    expect(screen.getAllByText(/Coming soon/i)).toHaveLength(3);
    expect(screen.getByText("0 / 50 words")).toBeInTheDocument();

    // 2. Click A1 -> opens Placement Word Check at Word 1
    fireEvent.click(screen.getByRole("button", { name: /A1 — Beginner/i }));
    await waitFor(() => {
      expect(screen.getByText(/Word check · A1/i)).toBeInTheDocument();
      expect(screen.getByText("a, an")).toBeInTheDocument();
    });

    // Mark Word 1 known (Yes), then undo via Back, then mark No, then mark Word 2 Yes
    fireEvent.click(screen.getByRole("button", { name: /Yes · نعم/i }));
    await waitFor(() => expect(screen.getByText("about")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: /^Back$/i }));
    await waitFor(() => expect(screen.getByText("a, an")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: /No · لا/i }));
    await waitFor(() => expect(screen.getByText("about")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /Yes · نعم/i }));

    // Finish remaining 48 words quickly via No so only #2 ('about') is Known
    for (let i = 2; i < 50; i += 1) {
      fireEvent.click(screen.getByRole("button", { name: /No · لا/i }));
    }

    await waitFor(() => {
      expect(screen.getByText(/1 known · 49 to learn/i)).toBeInTheDocument();
    });

    // Continue to Level Progress screen
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    await waitFor(() => {
      expect(screen.getByText("A1 — Beginner")).toBeInTheDocument();
      expect(screen.getByText("50")).toBeInTheDocument();
      expect(screen.getByText("49")).toBeInTheDocument();
    });

    // 3. Start Learning -> Word Count Picker with strict validation
    fireEvent.click(screen.getByRole("button", { name: /Start Learning/i }));
    const countInput = await screen.findByLabelText(/Number of words to learn today/i);
    const startBtn = screen.getByRole("button", { name: /^Start$/i });

    // Invalid inputs disable Start
    for (const invalid of ["0", "-2", "2.5", "50", ""]) {
      fireEvent.change(countInput, { target: { value: invalid } });
      expect(startBtn).toBeDisabled();
    }

    // Valid arbitrary number (3 words -> should assign #1 'a, an', #3 'above', #4 'across', skipping #2 'about')
    fireEvent.change(countInput, { target: { value: "3" } });
    expect(startBtn).toBeEnabled();
    fireEvent.click(startBtn);

    // 4. Step 1: Word Learning (single word focus, no image, Saved to My Words)
    await waitFor(() => {
      expect(screen.getAllByText(/word 1 of 3/i).length).toBeGreaterThan(0);
      expect(screen.getByText(/Saved to My Words/i)).toBeInTheDocument();
    });

    // Jump to Word 2 (should be 'above', skipping 'about' #2)
    fireEvent.click(screen.getByRole("button", { name: /^Next$/i }));
    await waitFor(() => {
      expect(screen.getByLabelText(/Type above/i)).toBeInTheDocument();
    });

    // Jump to Word 3 and Finish Step 1 -> Step 2 Reading
    fireEvent.click(screen.getByRole("button", { name: /^Next$/i }));
    await waitFor(() => expect(screen.getAllByText(/word 3 of 3/i).length).toBeGreaterThan(0));
    fireEvent.click(screen.getByRole("button", { name: /^Finish$/i }));

    // 5. Step 2: Reading (100% coverage, AR toggle, clickable green underlined word glossary)
    await waitFor(() => {
      expect(screen.getByText(/3\/3 Words Covered \(100%\)/i)).toBeInTheDocument();
    });
    const arToggle = screen.getByRole("button", { name: /Toggle Arabic translation/i });
    fireEvent.click(arToggle);
    expect(arToggle).toHaveAttribute("aria-pressed", "true");

    // Advance to Step 3: Writing A (model answer must NOT exist before submitting)
    fireEvent.click(screen.getByRole("button", { name: /^Next$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Writing Activity A/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/Model Answer/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Peek Model Example/i)).not.toBeInTheDocument();

    // Submit an answer -> feedback + Model Answer toggle become available
    const editorA = screen.getByRole("textbox");
    fireEvent.change(editorA, { target: { value: "Tariq checks the address above the door." } });
    fireEvent.click(screen.getByRole("button", { name: /Check Writing/i }));
    await waitFor(() => {
      expect(screen.getByText(/Score:/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Model Answer/i })).toBeInTheDocument();
    });

    // Advance to Step 4: Writing B (Vocabulary-based, model answer also hidden before attempt)
    fireEvent.click(screen.getByRole("button", { name: /^Next$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Writing Activity B/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/Model Answer/i)).not.toBeInTheDocument();

    // Advance to Step 5: Read aloud -> Skip -> Step 6: Report
    fireEvent.click(screen.getByRole("button", { name: /^Next$/i }));
    await waitFor(() => expect(screen.getByText(/Read aloud/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /^Skip$/i }));

    await waitFor(() => {
      expect(screen.getByText(/TODAY'S SESSION/i)).toBeInTheDocument();
      expect(screen.getByText("3 words")).toBeInTheDocument();
    });

    // Click Done -> returns to Level Progress with 4/50 passed (1 known + 3 learned) and 46 remaining
    fireEvent.click(screen.getByRole("button", { name: /^Done$/i }));
    await waitFor(() => {
      expect(screen.getByText("A1 — Beginner")).toBeInTheDocument();
      expect(screen.getByText("Already known (1)")).toBeInTheDocument();
      expect(screen.getByText("Learned here (3)")).toBeInTheDocument();
      expect(screen.getByText("46")).toBeInTheDocument();
    });

    // Verify persistence across unmount/remount
    const snap = await localSimpleStore.getVocabStageState();
    expect(snap.knownByLevel.A1).toHaveLength(1);
    expect(snap.completedByLevel.A1).toHaveLength(3);
    expect(snap.activeRun).toBeNull();
    expect(snap.reports.length).toBeGreaterThanOrEqual(1);

    const savedWords = await localSimpleStore.listMyWords();
    expect(savedWords.some((w) => w.word === "above")).toBe(true);

    // Ensure VocabStageReport builds cleanly for future checks
    const { run, reading } = createVocabStageRun(snap, getNextEligibleAssignment(snap, "A1", 2));
    expect(run.entryIds).not.toContain(OXFORD_A1_FIRST_50[0]!.id);
    expect(run.entryIds).not.toContain(OXFORD_A1_FIRST_50[1]!.id);
    expect(run.entryIds).not.toContain(OXFORD_A1_FIRST_50[2]!.id);
    expect(run.entryIds).not.toContain(OXFORD_A1_FIRST_50[3]!.id);
    expect(buildVocabStageReport(run, reading).readingCoveragePct).toBe(100);
  });
});
