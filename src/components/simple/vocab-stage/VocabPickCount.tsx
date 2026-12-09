import { useState } from "react";
import { StageRoot } from "@/components/simple/stage/StageRoot";
import { StageHeader } from "@/components/simple/stage/StageHeader";
import { StageBody } from "@/components/simple/stage/StageBody";
import { StageFooter } from "@/components/simple/stage/StageFooter";
import type { MotionSetting } from "@/lib/simple/schemas";
import type { UiLang } from "@/content/simple/ui-strings";

interface VocabPickCountProps {
  maxCount: number;
  initialCount: number;
  isRevision: boolean;
  lang: UiLang;
  motion: MotionSetting;
  onStart: (count: number) => void;
  onBack: () => void;
}

export function VocabPickCount({
  maxCount,
  initialCount,
  isRevision,
  lang,
  motion,
  onStart,
  onBack,
}: VocabPickCountProps) {
  const isAr = lang === "ar";
  const safeMax = Math.max(1, maxCount);
  const clampedInitial = Math.max(1, Math.min(safeMax, Math.round(initialCount) || 1));

  const [rawValue, setRawValue] = useState(String(clampedInitial));

  const trimmed = rawValue.trim();
  const parsed = Number(trimmed);
  const isValidInteger =
    trimmed.length > 0 &&
    /^\d+$/.test(trimmed) &&
    Number.isInteger(parsed) &&
    parsed >= 1 &&
    parsed <= safeMax;

  const validationMessage = !isValidInteger
    ? isAr
      ? `أدخل رقماً صحيحاً بين 1 و ${safeMax}.`
      : `Enter a whole number between 1 and ${safeMax}.`
    : null;

  const stepValue = (delta: number) => {
    const base = isValidInteger ? parsed : clampedInitial;
    const next = Math.max(1, Math.min(safeMax, base + delta));
    setRawValue(String(next));
  };

  const handleConfirm = () => {
    if (!isValidInteger) return;
    onStart(parsed);
  };

  return (
    <StageRoot motion={motion} stepKey="pick-count">
      <StageHeader
        progressFraction={0.05}
        stepBadge={isAr ? "الخطوة 1 من 6" : "Step 1 of 6"}
        stepTitle={isAr ? "الكلمات" : "Words"}
        uiLang={lang}
        onExit={onBack}
        exitLabel={isAr ? "خروج" : "Exit"}
      />

      <StageBody centerShort>
        <div className="dh-fade-up mx-auto flex w-full max-w-2xl flex-col items-center justify-center text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#f4f1f0] sm:text-3xl">
            How many words would you like to learn today?
          </h1>
          <p className="dh-ar mt-2 text-sm text-[#9a9496]" dir="rtl">
            كم كلمة تريد أن تتعلم اليوم؟
          </p>

          <div className="mt-7 flex items-center justify-center gap-5 sm:gap-7">
            <button
              type="button"
              aria-label={isAr ? "إنقاص العدد" : "Decrease word count"}
              onClick={() => stepValue(-1)}
              disabled={isValidInteger && parsed <= 1}
              className="dh-simple-btn dh-simple-btn-surface h-12 w-12 rounded-[12px] p-0 text-2xl font-bold"
            >
              −
            </button>

            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={safeMax}
              step={1}
              aria-label={isAr ? "عدد الكلمات لليوم" : "Number of words to learn today"}
              value={rawValue}
              onChange={(e) => setRawValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && isValidInteger) {
                  e.preventDefault();
                  handleConfirm();
                }
              }}
              className="dh-simple-tabular w-36 border-0 border-b-2 border-[#2fd37a] bg-transparent pb-1 text-center text-6xl font-extrabold leading-none text-[#f4f1f0] focus:outline-none sm:w-48 sm:text-[84px] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />

            <button
              type="button"
              aria-label={isAr ? "زيادة العدد" : "Increase word count"}
              onClick={() => stepValue(1)}
              disabled={isValidInteger && parsed >= safeMax}
              className="dh-simple-btn dh-simple-btn-surface h-12 w-12 rounded-[12px] p-0 text-2xl font-bold"
            >
              +
            </button>
          </div>

          {validationMessage && (
            <p role="alert" className="mt-3 text-xs font-semibold text-[#ff5d5d]">
              {validationMessage}
            </p>
          )}

          <p className="mt-4 text-xs text-[#9a9496] sm:text-sm">
            {isRevision
              ? isAr
                ? `اختر أي رقم حتى ${safeMax} للمراجعة من بداية القائمة.`
                : `Any number up to ${safeMax}. Revision starts cleanly from the word list.`
              : isAr
                ? `أي رقم حتى ${safeMax}. تتبع الكلمات ترتيب القائمة مع تخطي ما تعرفه.`
                : `Any number up to ${safeMax}. Words follow the list order, skipping the ones you know.`}
          </p>
        </div>
      </StageBody>

      <StageFooter
        uiLang={lang}
        footerState={{
          backLabel: isAr ? "السابق" : "Back",
          onBack,
          centerStat: isRevision
            ? isAr
              ? `${safeMax} كلمة للمراجعة`
              : `${safeMax} words available`
            : isAr
              ? `${safeMax} كلمة متبقية`
              : `${safeMax} words remaining`,
          primaryLabel: isAr ? "ابدأ" : "Start",
          primaryDisabled: !isValidInteger,
          onPrimary: handleConfirm,
          hideArrowHint: true,
        }}
      />
    </StageRoot>
  );
}
